"""Pentru calibrarea pragului: ce scor are un selfie cu fiecare poză și clip din index.

    python scripts/try_selfie.py selfie-ana.jpg

Pragul bun (MATCH_THRESHOLD) stă între cel mai mic scor corect și cel mai mare scor greșit.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.faces import FaceEngine, FaceIndex, decode  # noqa: E402


def main() -> None:
    image = decode(Path(sys.argv[1]).read_bytes())
    if image is None:
        raise SystemExit("Nu pot citi poza.")
    vector = FaceEngine().embed_selfie(image)
    index = FaceIndex.load()
    best: dict[str, float] = {}
    for ref, score in zip(index.refs, index.vectors @ vector):
        best[ref["media"]] = max(best.get(ref["media"], -1.0), float(score))
    for media_id, score in sorted(best.items(), key=lambda item: -item[1]):
        print(f"{score:6.3f}  {media_id}")


if __name__ == "__main__":
    main()
