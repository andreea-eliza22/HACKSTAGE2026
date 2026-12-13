"""Textele amuzante: Claude le scrie, validatorul aruncă tot ce conține cifre inventate.

Ce e respins lipsește din răspuns, iar site-ul pune în loc șabloanele din
web/src/lib/fallbackTexts.ts.
"""

from __future__ import annotations

import json
import logging
import re
from typing import Annotated, Literal

from pydantic import BaseModel, Field

from . import claude

log = logging.getLogger("crowdr.texts")

Name = Annotated[str, Field(max_length=80)]
Minutes = Annotated[int, Field(ge=0, le=20_000)]


class Zone(BaseModel):
    zoneId: Name
    name: Name
    kind: Literal["stage", "food", "bar", "chill", "other"]
    minutes: Minutes


class Set(BaseModel):
    artist: Name
    stage: Name
    minutes: Minutes
    basis: Literal["measured", "estimated", "confirmed"]


class Favorite(Set):
    song: Name


class Stats(BaseModel):
    """WrappedStats din web/src/types/wrapped.ts."""

    festivalName: Name
    daysAttended: Annotated[int, Field(ge=0, le=30)]
    zones: Annotated[list[Zone], Field(max_length=30)]
    setsAttended: Annotated[list[Set], Field(max_length=100)]
    favoriteArtist: Favorite | None = None
    topGenre: Name | None = None
    groupPhotos: Annotated[int, Field(ge=0, le=10_000)]
    archiveMatches: Annotated[int, Field(ge=0, le=10_000)]
    simulated: bool


class Captions(BaseModel):
    """Câte un text pe slide. Cheile sunt SLIDE_IDS din web/src/types/wrapped.ts."""

    intro: str
    found: str
    mainStage: str
    persona: str
    moments: str
    friends: str
    foodCourt: str
    soundtrack: str
    outro: str


class Answer(BaseModel):
    persona_reason: str
    captions: Captions


MAX_CAPTION = 90
MAX_REASON = 160

SYSTEM = f"""Scrii textele pentru un „Wrapped” de festival: un video de 30 de secunde, cu câte o frază \
scurtă pe fiecare slide, despre cum a trăit un om festivalul. Primești statisticile lui.

Tonul: un prieten care a fost acolo și te ia puțin peste picior. Româna vorbită, cu diacritice, la \
persoana a doua. Glumele vin din cifrele și numele primite, nu din clișee despre festivaluri. Nu râzi \
de corpul, banii sau băutura omului.

Slide-urile:
- intro: deschide filmul
- found: fotografii l-au prins de archiveMatches ori (dacă e 0, nu l-a prins nimeni)
- mainStage: timpul la scena principală
- persona: însoțește genul lui preferat
- moments: concertele din program la care a fost
- friends: pozele de grup
- foodCourt: timpul la mâncare
- soundtrack: piesa favoriteArtist.song, ca amintire de la festival
- outro: rămas-bun până la ediția următoare

Cifra mare e deja scrisă pe slide, deci fraza ta o comentează, nu o repetă. Dacă folosești totuși un \
număr, îl iei exact din statistici și îl scrii cu cifre; nu aduni, nu estimezi și nu inventezi.

basis spune cât de sigure sunt minutele: measured = exacte, estimated = scrii „cam” înaintea lor, \
confirmed = știm doar că a fost acolo, deci nu scrii cât a stat.

persona_reason: de ce favoriteArtist e „Artistul tău #1”, într-o frază legată de statisticile lui. \
Artistul e deja ales din timpul petrecut la scenă.

Fiecare text din captions are cel mult {MAX_CAPTION} de caractere, persona_reason cel mult \
{MAX_REASON}. Fără emoji, hashtaguri sau ghilimele."""

# „un/o/unu” sunt articole, „nouă” și „mie” sunt și pronume: nu le putem judeca.
NUMBER_WORDS = re.compile(
    r"\b(doi|două|trei|patru|cinci|șase|șapte|opt|zece|\w+sprezece|\w+zeci|sută|sute|mii|milioane)\b",
    re.IGNORECASE,
)
NUMBER = re.compile(r"\d+(?:[.,]\d+)?")


def _numbers(text: str) -> set[float]:
    return {float(n.replace(",", ".")) for n in NUMBER.findall(text)}


def allowed_numbers(stats: Stats) -> set[float]:
    allowed: set[float] = {
        stats.daysAttended,
        stats.groupPhotos,
        stats.archiveMatches,
        len(stats.setsAttended),
        len(stats.zones),
    }
    for minutes in (
        *(z.minutes for z in stats.zones),
        *(s.minutes for s in stats.setsAttended),
    ):
        # 160 de minute se pot scrie și „2 ore și 40 de minute” sau „2,7 ore”
        allowed |= {minutes, minutes // 60, minutes % 60, round(minutes / 60, 1)}
    # Cifre care fac parte din nume, de exemplu „Scena 2”
    for name in (
        stats.festivalName,
        stats.topGenre or "",
        stats.favoriteArtist.song if stats.favoriteArtist else "",
        *(z.name for z in stats.zones),
        *(s.artist for s in stats.setsAttended),
    ):
        allowed |= _numbers(name)
    return allowed


def is_honest(text: str, allowed: set[float]) -> bool:
    return _numbers(text) <= allowed and not NUMBER_WORDS.search(text)


def validate(answer: Answer, stats: Stats) -> dict:
    allowed = allowed_numbers(stats)

    def ok(text: str, limit: int) -> bool:
        return 0 < len(text) <= limit and is_honest(text, allowed)

    captions = {}
    for slide, text in answer.captions.model_dump().items():
        text = text.strip()
        if ok(text, MAX_CAPTION):
            captions[slide] = text
        else:
            log.info("Text respins pentru %s: %r", slide, text)

    persona = None
    reason = answer.persona_reason.strip()
    if stats.favoriteArtist and ok(reason, MAX_REASON):
        persona = {"artist": stats.favoriteArtist.artist, "reason": reason}
    else:
        log.info("Motivul artistului preferat, respins: %r", reason)
    return {"persona": persona, "captions": captions}


def write(stats: Stats) -> dict:
    data = stats.model_dump(exclude={"simulated"}, exclude_none=True)
    answer = claude.ask(
        Answer,
        system=SYSTEM,
        content=json.dumps(data, ensure_ascii=False, indent=1),
        effort="medium",
    )
    return validate(answer, stats) if answer else {"persona": None, "captions": {}}
