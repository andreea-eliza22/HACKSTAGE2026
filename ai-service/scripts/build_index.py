"""Indexează arhiva: găsește fețele din poze și din clipuri (un cadru pe secundă).

    python scripts/build_index.py            doar ce e nou față de indexul existent
    python scripts/build_index.py --full     totul, de la zero

Citește ../archive/metadata.json și scrie data/face_index.npz și data/FACE_INDEX_URL.txt (același
index ca text, de lipit în setările serverului).
"""

from __future__ import annotations

import argparse
import base64
import json
import sys
import tempfile
import time
import urllib.request
from collections.abc import Iterator
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.faces import INDEX_FILE, ROOT, FaceEngine, FaceIndex, decode, fit  # noqa: E402

ARCHIVE = ROOT.parent / "archive"
# Fețele mai mici de atât nu au destule detalii ca să recunoști pe cineva.
MIN_FACE_PX = 28
VIDEO_SIDE = 960


def fetch(url: str) -> bytes:
    """Un link http(s) sau o cale relativă la archive/, pentru teste locale."""
    if url.startswith(("http://", "https://")):
        with urllib.request.urlopen(url, timeout=120) as response:
            return response.read()
    return (ARCHIVE / url).read_bytes()


def frames(data: bytes) -> Iterator[tuple[float, np.ndarray]]:
    """Câte un cadru pentru fiecare secundă de clip."""
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "clip"
        path.write_bytes(data)
        video = cv2.VideoCapture(str(path))
        try:
            fps = video.get(cv2.CAP_PROP_FPS) or 30
            number, next_sec = 0, 0.0
            while video.grab():
                if number / fps >= next_sec:
                    ok, frame = video.retrieve()
                    if ok:
                        yield next_sec, fit(frame, VIDEO_SIDE)[0]
                    next_sec += 1
                number += 1
        finally:
            video.release()


def index_media(engine: FaceEngine, media: dict) -> tuple[list[np.ndarray], list[dict]]:
    data = fetch(media["url"])
    if media["kind"] == "video":
        images = [(sec, {"media": media["id"], "sec": sec}, image) for sec, image in frames(data)]
    else:
        image = decode(data)
        images = [(0, {"media": media["id"]}, image)] if image is not None else []
    if not images:
        raise ValueError("fișierul nu poate fi citit")

    vectors, refs = [], []
    for _, ref, image in images:
        for face in engine.detect(image):
            if face[2] >= MIN_FACE_PX:
                vectors.append(engine.embed(image, face))
                refs.append(ref)
    return vectors, refs


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--metadata", type=Path, default=ARCHIVE / "metadata.json")
    parser.add_argument("--full", action="store_true", help="ignoră indexul existent")
    args = parser.parse_args()

    metadata = {m["id"]: m for m in json.loads(args.metadata.read_text(encoding="utf-8"))}
    old = FaceIndex.empty() if args.full or not INDEX_FILE.exists() else FaceIndex.load()
    # Păstrăm ce e deja indexat și nu s-a schimbat; ce a dispărut din listă iese și din index.
    done = {i for i, m in metadata.items() if old.media.get(i, {}).get("url") == m["url"]}
    kept = [n for n, ref in enumerate(old.refs) if ref["media"] in done]
    vectors = list(old.vectors[kept])
    refs = [old.refs[n] for n in kept]

    engine = FaceEngine()
    failed = []
    started = time.perf_counter()
    for media_id, media in metadata.items():
        if media_id in done:
            continue
        try:
            new_vectors, new_refs = index_media(engine, media)
        except (OSError, ValueError, KeyError) as e:
            print(f"  ! {media_id}: {e}")
            failed.append(media_id)
            continue
        vectors += new_vectors
        refs += new_refs
        print(f"  {media_id}: {len(new_refs)} fețe")

    index = FaceIndex(
        np.array(vectors, np.float32).reshape(-1, 128),
        refs,
        {i: m for i, m in metadata.items() if i not in failed},
    )
    index.save()
    text = base64.b64encode(INDEX_FILE.read_bytes()).decode()
    INDEX_FILE.with_name("FACE_INDEX_URL.txt").write_text(
        f"data:application/octet-stream;base64,{text}", encoding="ascii"
    )
    print(
        f"{len(refs)} fețe din {index.count('photo')} poze și {index.count('video')} clipuri, "
        f"în {time.perf_counter() - started:.0f} s. Neindexate: {len(failed)}"
    )
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
