"""Clientul Claude, comun pentru texte și clasificare."""

from __future__ import annotations

import logging
import os
from functools import lru_cache
from typing import TypeVar

import anthropic
from pydantic import BaseModel

log = logging.getLogger("crowdr.claude")
MODEL = "claude-haiku-5-5"
T = TypeVar("T", bound=BaseModel)


def enabled() -> bool:
    return bool(os.environ.get("ANTHROPIC_API_KEY"))


@lru_cache
def _client() -> anthropic.Anthropic:
    # Omul se uită la „Montăm festivalul tău…”: mai bine șabloane acum decât un text perfect târziu.
    return anthropic.Anthropic(timeout=25.0, max_retries=1)


def ask(output: type[T], *, system: str, content: str | list, effort: str) -> T | None:
    """Întreabă Claude și întoarce răspunsul validat ca `output`, sau None dacă nu se poate."""
    if not enabled():
        return None
    try:
        response = _client().messages.parse(
            model=MODEL,
            max_tokens=8000,
            system=system,
            messages=[{"role": "user", "content": content}],
            output_config={"effort": effort},
            output_format=output,
        )
    except anthropic.APIStatusError as e:
        log.warning("Claude a răspuns cu %s: %s", e.status_code, e.message)
        return None
    except anthropic.APIConnectionError as e:
        log.warning("Claude nu răspunde: %s", e)
        return None
    except ValueError as e:  # JSON tăiat sau care nu respectă schema
        log.warning("Răspuns Claude nevalid: %s", e)
        return None
    if response.stop_reason != "end_turn":
        log.warning("Claude s-a oprit cu %s", response.stop_reason)
        return None
    return response.parsed_output
