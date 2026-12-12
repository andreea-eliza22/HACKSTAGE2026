"""Cât de clară e poza, câte fețe are și pe ce temă e."""

from __future__ import annotations

import base64
from typing import Literal

import cv2
import numpy as np
from pydantic import BaseModel

from . import claude
from .faces import MAYBE, SURE, FaceEngine, fit

SYSTEM = """Sortezi poze făcute de participanți la un festival. Pentru fiecare imagine alegi tema:
- stage: scenă, lumini, artiști, public văzut de departe, ecrane mari
- food: mâncare sau băutură, meniuri, tarabe
- other: orice altceva (peisaj, obiecte, clădiri, capturi de ecran)
Dacă eziți, alege other. Întorci câte un rezultat pentru fiecare imagine, cu numărul ei."""


class Theme(BaseModel):
    image: int
    category: Literal["stage", "food", "other"]


class Themes(BaseModel):
    themes: list[Theme]


def sharpness(image: np.ndarray) -> float:
    """0..1. Sub ~0.3 poza e neclară. Măsoară cât de bruște sunt trecerile (varianța laplacianului)."""
    gray = cv2.cvtColor(fit(image, 512)[0], cv2.COLOR_BGR2GRAY)
    variance = cv2.Laplacian(gray, cv2.CV_64F).var()
    return round(float(variance / (variance + 100)), 2)


def classify(engine: FaceEngine, images: dict[str, np.ndarray]) -> list[dict]:
    """
    Pozele cu fețe se decid aici, local: o față = selfie, mai multe = prieteni.
    La Claude ajung doar cele în care nu am găsit nicio față, nici măcar nesigură.
    """
    items = []
    faceless = []
    for name, image in images.items():
        faces = engine.detect(image, MAYBE)
        sure = sum(bool(face[14] >= SURE) for face in faces)
        category = "friends" if sure > 1 else "selfie" if sure == 1 else "other"
        item = {
            "name": name,
            "category": category,
            "quality": sharpness(image),
            "faces": sure,
        }
        items.append(item)
        if not faces:
            faceless.append((item, image))

    if faceless:
        for item, category in zip(
            (item for item, _ in faceless), themes([image for _, image in faceless])
        ):
            item["category"] = category
    return items


def themes(images: list[np.ndarray]) -> list[str]:
    content: list[dict] = []
    for i, image in enumerate(images, 1):
        _, jpeg = cv2.imencode(".jpg", fit(image, 512)[0], [cv2.IMWRITE_JPEG_QUALITY, 80])
        content.append({"type": "text", "text": f"Imaginea {i}:"})
        content.append(
            {
                "type": "image",
                "source": {
                    "type": "base64",
                    "media_type": "image/jpeg",
                    "data": base64.standard_b64encode(jpeg.tobytes()).decode(),
                },
            }
        )
    content.append({"type": "text", "text": "Ce temă are fiecare imagine?"})
    answer = claude.ask(Themes, system=SYSTEM, content=content, effort="low")
    by_number = {t.image: t.category for t in answer.themes} if answer else {}
    return [by_number.get(i, "other") for i in range(1, len(images) + 1)]
