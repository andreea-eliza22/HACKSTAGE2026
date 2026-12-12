"""Rutele serviciului. Selfie-ul și pozele trăiesc doar în memorie: nu se salvează și nu se loghează."""

from __future__ import annotations

import logging
import os
import urllib.request
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from . import claude, texts
from .classify import classify
from .faces import INDEX_FILE, FaceEngine, FaceIndex, SelfieError, decode, fit

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("crowdr")

# Calibrat pe arhivă (99 de fețe): doi oameni diferiți din aceeași poză au cel mult 0.37, iar la
# 0.45 nicio căutare nu mai amestecă sigur doi oameni. Se verifică cu scripts/try_selfie.py.
MATCH_THRESHOLD = float(os.environ.get("MATCH_THRESHOLD", "0.45"))
# Între cele două praguri, site-ul întreabă „Ești tu?”. Sub 0.38 apar deja și oameni diferiți.
MAYBE_THRESHOLD = float(os.environ.get("MAYBE_THRESHOLD", "0.38"))
MAX_FILES = 20
MAX_BYTES = 8 * 1024 * 1024
MAX_SIDE = 1280  # site-ul trimite oricum poze mici; așa nu umplem memoria nici dacă nu o face
ALLOWED_ORIGINS = os.environ.get(
    "ALLOWED_ORIGIN_REGEX", r"https://[\w-]+\.vercel\.app|http://localhost:\d+"
)


def load_index() -> FaceIndex:
    """
    Indexul conține amprentele fețelor, deci nu stă în Git și nici în imaginea Docker.
    Pe server vine din FACE_INDEX_URL: indexul ca text (data: URL) sau un link privat.
    """
    if url := os.environ.get("FACE_INDEX_URL"):
        INDEX_FILE.parent.mkdir(parents=True, exist_ok=True)
        try:
            with urllib.request.urlopen(url, timeout=60) as response:
                INDEX_FILE.write_bytes(response.read())
        except OSError as e:  # link expirat, rețea; /texts și /classify trebuie să meargă oricum
            log.error("Nu am putut descărca indexul: %s", e)
    if not INDEX_FILE.exists():
        log.warning("Nu există index: /match nu va găsi pe nimeni. Vezi scripts/build_index.py")
        return FaceIndex.empty()
    return FaceIndex.load()


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.engine = FaceEngine()
    app.state.index = load_index()
    log.info("%d fețe indexate, Claude: %s", len(app.state.index.refs), claude.enabled())
    yield


app = FastAPI(title="CROWDR AI", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


def read_image(file: UploadFile):
    data = file.file.read(MAX_BYTES + 1)
    image = decode(data) if len(data) <= MAX_BYTES else None
    if image is None:
        raise HTTPException(422, {"code": "bad_image"})
    return fit(image, MAX_SIDE)[0]


# Rutele sunt `def`, nu `async def`: FastAPI le rulează pe fire separate, deci o căutare
# grea nu blochează restul cererilor.


@app.get("/health")
def health(request: Request) -> dict:
    index: FaceIndex = request.app.state.index
    return {
        "ok": True,
        "indexed_faces": len(index.refs),
        "photos": index.count("photo"),
        "videos": index.count("video"),
        "ai": claude.enabled(),
    }


@app.post("/match")
def match(request: Request, file: UploadFile) -> dict:
    try:
        vector = request.app.state.engine.embed_selfie(read_image(file))
    except SelfieError as e:
        raise HTTPException(422, {"code": e.code}) from e
    matches = request.app.state.index.search(vector, MAYBE_THRESHOLD)
    return {"matches": [{**m, "sure": m["score"] >= MATCH_THRESHOLD} for m in matches]}


@app.post("/classify")
def classify_photos(request: Request, files: list[UploadFile]) -> dict:
    if len(files) > MAX_FILES:
        raise HTTPException(413, {"code": "too_many_files"})
    images = {file.filename or str(i): read_image(file) for i, file in enumerate(files)}
    return {"items": classify(request.app.state.engine, images)}


@app.post("/texts")
def write_texts(stats: texts.Stats) -> dict:
    return texts.write(stats)
