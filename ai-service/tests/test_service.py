"""Regulile care ne-ar strica demo-ul dacă s-ar rupe. Nu au nevoie de modele, rețea sau cheie API."""

import sys
from pathlib import Path

import cv2
import numpy as np
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import classify, main, texts  # noqa: E402
from app.faces import FaceEngine, FaceIndex, SelfieError, merge_moments  # noqa: E402

STATS = {
    "festivalName": "HACKSTAGE",
    "daysAttended": 1,
    "zones": [
        {"zoneId": "main", "name": "Main Stage", "kind": "stage", "minutes": 160},
        {"zoneId": "food", "name": "Food Court", "kind": "food", "minutes": 47},
    ],
    "setsAttended": [
        {"artist": "Pizza Break", "stage": "food", "minutes": 47, "basis": "measured"}
    ],
    "favoriteArtist": {
        "artist": "Pizza Break",
        "stage": "food",
        "minutes": 47,
        "basis": "measured",
        "song": "Felia 9",
    },
    "topGenre": "tech house",
    "coveragePct": 100,
    "groupPhotos": 1,
    "archiveMatches": 9,
    "simulated": True,
}


def face(width: float, score: float = 0.9) -> np.ndarray:
    return np.array([0, 0, width, width, *[0] * 10, score], np.float32)


# --- textele nu inventează cifre


@pytest.mark.parametrize(
    "text",
    [
        "160 de minute la Main Stage",
        "2 ore și 40 de minute",
        "Aproape 2,7 ore în picioare",
        "Pune Felia 9 și ești iar acolo",
        "Fără nicio cifră",
        "Tu și încă unul la coadă",
    ],
)
def test_real_numbers_pass(text):
    assert texts.is_honest(text, texts.allowed_numbers(texts.Stats(**STATS)))


@pytest.mark.parametrize(
    "text", ["Ai mâncat 5 felii", "Ai dansat 161 de minute", "Trei ore la coadă", "Douăzeci de beri"]
)
def test_invented_numbers_fail(text):
    assert not texts.is_honest(text, texts.allowed_numbers(texts.Stats(**STATS)))


def answer(**changes) -> texts.Answer:
    captions = dict.fromkeys(texts.Captions.model_fields, "Text bun.")
    return texts.Answer(
        **{
            "persona_reason": "Ai stat 47 de minute.",
            "captions": captions | changes.pop("captions", {}),
        }
        | changes
    )


def test_bad_caption_is_dropped_and_the_rest_kept():
    result = texts.validate(
        answer(captions={"foodCourt": "99 de pizza", "intro": "x" * 200}), texts.Stats(**STATS)
    )
    assert set(result["captions"]) == set(texts.Captions.model_fields) - {"foodCourt", "intro"}
    assert result["persona"] == {"artist": "Pizza Break", "reason": "Ai stat 47 de minute."}


def test_no_persona_without_a_concert():
    stats = texts.Stats(**(STATS | {"setsAttended": [], "favoriteArtist": None}))
    assert texts.validate(answer(), stats)["persona"] is None


def test_slide_ids_match_the_site():
    contract = Path(__file__).parents[2] / "web/src/types/wrapped.ts"
    block = contract.read_text(encoding="utf-8").split("SLIDE_IDS = [")[1].split("]")[0]
    assert [s.strip(' "\n') for s in block.split(",") if s.strip()] == list(
        texts.Captions.model_fields
    )


# --- potrivirea


def test_moments_merge_and_stay_inside_the_clip():
    found = [(0.0, 0.5), (1.0, 0.7), (2.0, 0.6), (9.0, 0.4)]
    assert merge_moments(found, 9.5) == [(0.0, 3.0, 0.7), (8.0, 9.5, 0.4)]


def test_search_returns_media_matches():
    me, other = np.eye(128, dtype=np.float32)[:2]
    index = FaceIndex(
        np.array([me, other, me, other]),
        [{"media": "p1"}, {"media": "p1"}, {"media": "c1", "sec": 4.0}, {"media": "p2"}],
        {
            "p1": {"id": "p1", "kind": "photo", "url": "https://x/p1.jpg", "stage": "main"},
            "p2": {"id": "p2", "kind": "photo", "url": "https://x/p2.jpg"},
            "c1": {"id": "c1", "kind": "video", "url": "https://x/c1.mp4", "durationSec": 10},
        },
    )
    matches = {m["id"]: m for m in index.search(me, 0.363)}
    assert set(matches) == {"p1", "c1@3"}
    assert matches["p1"] == {
        "id": "p1",
        "kind": "photo",
        "src": "https://x/p1.jpg",
        "source": "archive",
        "stage": "main",
        "score": 1.0,
    }
    assert (matches["c1@3"]["startSec"], matches["c1@3"]["endSec"]) == (3.0, 5.0)


class FakeEngine(FaceEngine):
    def __init__(self, faces):
        self.faces = faces

    def detect(self, image, min_score=0.8):
        return [f for f in self.faces if f[14] >= min_score]

    def embed(self, image, face):
        return np.eye(128, dtype=np.float32)[0]


def test_small_faces_behind_do_not_block_a_selfie():
    image = np.zeros((10, 10, 3), np.uint8)
    FakeEngine([face(300), face(60)]).embed_selfie(image)
    with pytest.raises(SelfieError, match="multiple_faces"):
        FakeEngine([face(300), face(280)]).embed_selfie(image)
    with pytest.raises(SelfieError, match="no_face"):
        FakeEngine([]).embed_selfie(image)


# --- confidențialitate: pozele cu oameni nu pleacă la Claude


@pytest.mark.parametrize(
    ("faces", "category", "sent"),
    [
        ([], "food", True),
        ([face(50, 0.6)], "other", False),  # poate e o față: nu riscăm
        ([face(50)], "selfie", False),
        ([face(50), face(50)], "friends", False),
    ],
)
def test_only_faceless_photos_reach_claude(monkeypatch, faces, category, sent):
    seen = []
    monkeypatch.setattr(classify, "themes", lambda images: seen.extend(images) or ["food"])
    [item] = classify.classify(FakeEngine(faces), {"a": np.zeros((10, 10, 3), np.uint8)})
    assert item["category"] == category
    assert bool(seen) == sent


# --- rutele


@pytest.fixture
def client(monkeypatch):
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    monkeypatch.setattr(main, "FaceEngine", lambda: FakeEngine([]))
    monkeypatch.setattr(main, "load_index", FaceIndex.empty)
    with TestClient(main.app) as c:
        yield c


def test_errors_carry_the_codes_the_site_expects(client):
    bad = client.post("/match", files={"file": b"nu e poza"})
    assert (bad.status_code, bad.json()["detail"]["code"]) == (422, "bad_image")


def test_uncertain_matches_are_marked(client):
    client.app.state.engine = FakeEngine([face(50)])
    vectors = np.zeros((3, 128), np.float32)
    vectors[:, 0] = [0.9, 0.4, 0.2]
    media = {name: {"id": name, "kind": "photo", "url": name} for name in "abc"}
    client.app.state.index = FaceIndex(vectors, [{"media": name} for name in "abc"], media)
    jpeg = cv2.imencode(".jpg", np.zeros((10, 10, 3), np.uint8))[1].tobytes()
    matches = client.post("/match", files={"file": jpeg}).json()["matches"]
    assert [(m["id"], m["sure"]) for m in matches] == [("a", True), ("b", False)]


def test_classify_answers_for_every_photo(client):
    client.app.state.engine = FakeEngine([face(50), face(50), face(50)])
    jpeg = cv2.imencode(".jpg", np.zeros((10, 10, 3), np.uint8))[1].tobytes()
    response = client.post("/classify", files=[("files", (name, jpeg)) for name in ("a", "b")])
    assert response.json() == {
        "items": [
            {"name": name, "category": "friends", "quality": 0.0, "faces": 3} for name in ("a", "b")
        ]
    }


def test_texts_without_a_key_leave_everything_to_the_templates(client):
    assert client.post("/texts", json=STATS).json() == {"persona": None, "captions": {}}


def test_vercel_previews_are_allowed(client):
    origin = "https://hackstage-git-p1-ai.vercel.app"
    response = client.get("/health", headers={"Origin": origin})
    assert response.headers["access-control-allow-origin"] == origin
    assert "access-control-allow-origin" not in client.get(
        "/health", headers={"Origin": "https://altcineva.com"}
    ).headers
