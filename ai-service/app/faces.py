"""Detectarea fețelor (YuNet), amprentele lor (SFace) și căutarea în indexul arhivei."""

from __future__ import annotations

import json
import threading
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DETECTOR = ROOT / "models" / "face_detection_yunet_2023mar.onnx"
RECOGNIZER = ROOT / "models" / "face_recognition_sface_2021dec.onnx"
INDEX_FILE = ROOT / "data" / "face_index.npz"

# YuNet vede bine fețele între ~10 și ~300 px. O rulăm la două mărimi: cea mare pentru
# fețele din mulțime, cea mică pentru cele care umplu cadrul (selfie-uri, prim-planuri).
SCALES = (1280, 480)
# Modelele sunt mici: pe mai multe fire durează la fel, dar consumă de câteva ori mai mult
# procesor, iar pe un server gratuit procesorul e cel care ne limitează.
cv2.setNumThreads(1)

SURE = 0.8  # scorul de la care credem că e o față
MAYBE = 0.5  # pragul precaut: „s-ar putea să fie o față”

# Momentele din același clip aflate la cel mult atâtea secunde distanță se unesc.
MAX_GAP_SEC = 2.0
PAD_SEC = 1.0


class SelfieError(ValueError):
    """`code` ajunge neschimbat la site: "no_face" sau "multiple_faces"."""

    def __init__(self, code: str):
        super().__init__(code)
        self.code = code


def decode(data: bytes) -> np.ndarray | None:
    """Octeți → imagine BGR, deja rotită după EXIF. None dacă nu e o poză citibilă."""
    if not data:
        return None
    return cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)


def fit(image: np.ndarray, max_side: int) -> tuple[np.ndarray, float]:
    """Micșorează (niciodată nu mărește) și întoarce și factorul folosit."""
    scale = min(1.0, max_side / max(image.shape[:2]))
    if scale == 1.0:
        return image, 1.0
    return cv2.resize(image, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA), scale


def _overlap(a: np.ndarray, b: np.ndarray) -> float:
    """Cât din dreptunghiul mai mic e acoperit de celălalt, 0..1."""
    w = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])
    h = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])
    if w <= 0 or h <= 0:
        return 0.0
    return float(w * h / min(a[2] * a[3], b[2] * b[3]))


class FaceEngine:
    def __init__(self) -> None:
        for model in (DETECTOR, RECOGNIZER):
            if not model.exists():
                raise FileNotFoundError(
                    f"Lipsește {model.name}. Rulează: python scripts/download_models.py"
                )
        self._detector = cv2.FaceDetectorYN.create(str(DETECTOR), "", (320, 320), MAYBE, 0.3, 5000)
        self._recognizer = cv2.FaceRecognizerSF.create(str(RECOGNIZER), "")
        # Obiectele OpenCV țin stare între apeluri, iar FastAPI rulează cererile pe mai multe fire.
        self._lock = threading.Lock()

    def detect(self, image: np.ndarray, min_score: float = SURE) -> list[np.ndarray]:
        """Fețele, de la cea mai mare la cea mai mică. Format YuNet: x, y, w, h, 5 puncte, scor."""
        found: list[np.ndarray] = []
        for max_side in SCALES:
            small, scale = fit(image, max_side)
            with self._lock:
                self._detector.setInputSize((small.shape[1], small.shape[0]))
                _, faces = self._detector.detect(small)
            for face in faces if faces is not None else []:
                if face[14] < min_score:
                    continue
                face = face.copy()
                face[:14] /= scale
                if all(_overlap(face, other) < 0.5 for other in found):
                    found.append(face)
        return sorted(found, key=lambda f: f[2] * f[3], reverse=True)

    def embed(self, image: np.ndarray, face: np.ndarray) -> np.ndarray:
        """Amprenta feței: 128 de numere, normalizate, deci produsul scalar e similaritatea cosinus."""
        with self._lock:
            vector = self._recognizer.feature(self._recognizer.alignCrop(image, face))[0]
        return (vector / np.linalg.norm(vector)).astype(np.float32)

    def embed_selfie(self, image: np.ndarray) -> np.ndarray:
        faces = self.detect(image)
        if not faces:
            raise SelfieError("no_face")
        # Într-o sală plină apar mereu și fețe mici în spate. Ne încurcă doar una
        # aproape la fel de mare ca a omului.
        if len(faces) > 1 and faces[1][2] > 0.6 * faces[0][2]:
            raise SelfieError("multiple_faces")
        return self.embed(image, faces[0])


@dataclass
class FaceIndex:
    """`refs[i]` spune de unde vine `vectors[i]`: ce fișier și, la clipuri, ce secundă."""

    vectors: np.ndarray
    refs: list[dict]
    media: dict[str, dict]

    @classmethod
    def empty(cls) -> FaceIndex:
        return cls(np.zeros((0, 128), np.float32), [], {})

    @classmethod
    def load(cls, path: Path = INDEX_FILE) -> FaceIndex:
        with np.load(path, allow_pickle=False) as f:
            meta = json.loads(str(f["meta"]))
            return cls(f["vectors"], meta["refs"], meta["media"])

    def save(self, path: Path = INDEX_FILE) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        meta = json.dumps({"refs": self.refs, "media": self.media}, ensure_ascii=False)
        # Jumătate din precizie dă aceleași potriviri și un fișier de două ori mai mic.
        np.savez_compressed(path, vectors=self.vectors.astype(np.float16), meta=np.array(meta))

    def count(self, kind: str) -> int:
        return sum(m["kind"] == kind for m in self.media.values())

    def search(self, vector: np.ndarray, threshold: float) -> list[dict]:
        """Potrivirile ca MediaMatch (vezi web/src/types/wrapped.ts), cele mai sigure primele."""
        hits: dict[str, list[tuple[float, float]]] = {}
        for ref, score in zip(self.refs, self.vectors @ vector):
            if score >= threshold:
                hits.setdefault(ref["media"], []).append((ref.get("sec", 0.0), float(score)))

        matches = []
        for media_id, found in hits.items():
            media = self.media[media_id]
            base = {
                "kind": media["kind"],
                "src": media["url"],
                "source": "archive",
                **{k: media[k] for k in ("stage", "takenAt") if media.get(k)},
            }
            if media["kind"] == "photo":
                best = max(score for _, score in found)
                matches.append({"id": media_id, **base, "score": round(best, 3)})
                continue
            for start, end, score in merge_moments(found, media.get("durationSec")):
                matches.append(
                    {
                        "id": f"{media_id}@{start:g}",
                        **base,
                        "startSec": start,
                        "endSec": end,
                        "score": round(score, 3),
                    }
                )
        return sorted(matches, key=lambda m: m["score"], reverse=True)


def merge_moments(
    found: list[tuple[float, float]], duration: float | None = None
) -> list[tuple[float, float, float]]:
    """(secundă, scor) din același clip → momente (start, final, cel mai bun scor)."""
    groups: list[list[tuple[float, float]]] = []
    for hit in sorted(found):
        if groups and hit[0] - groups[-1][-1][0] <= MAX_GAP_SEC:
            groups[-1].append(hit)
        else:
            groups.append([hit])
    return [
        (
            max(0.0, g[0][0] - PAD_SEC),
            min(duration or float("inf"), g[-1][0] + PAD_SEC),
            max(score for _, score in g),
        )
        for g in groups
    ]
