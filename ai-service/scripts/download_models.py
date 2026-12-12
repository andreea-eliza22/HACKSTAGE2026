"""Descarcă modelele YuNet și SFace din opencv_zoo în models/ și le verifică."""

import hashlib
import urllib.request
from pathlib import Path

BASE = "https://github.com/opencv/opencv_zoo/raw/main/models"
# sha256, așa cum apar în repo-ul opencv_zoo
MODELS = {
    "face_detection_yunet/face_detection_yunet_2023mar.onnx": (
        "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4"
    ),
    "face_recognition_sface/face_recognition_sface_2021dec.onnx": (
        "0ba9fbfa01b5270c96627c4ef784da859931e02f04419c829e83484087c34e79"
    ),
}
OUT = Path(__file__).resolve().parent.parent / "models"


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for path, expected in MODELS.items():
        target = OUT / Path(path).name
        if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == expected:
            print(f"{target.name}: există deja")
            continue
        print(f"{target.name}: descarc…", flush=True)
        with urllib.request.urlopen(f"{BASE}/{path}", timeout=120) as response:
            data = response.read()
        actual = hashlib.sha256(data).hexdigest()
        if actual != expected:
            raise SystemExit(f"{target.name}: conținut neașteptat (sha256 {actual})")
        target.write_bytes(data)
        print(f"{target.name}: gata, {len(data) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
