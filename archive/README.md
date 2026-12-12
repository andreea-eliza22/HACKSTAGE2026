# Arhiva festivalului (P2)

Fișierele stau în Supabase Storage, nu în Git. Aici e doar lista lor, `metadata.json`:

```json
[
  {
    "id": "poza-001",
    "kind": "photo",
    "url": "https://<proiect>.supabase.co/storage/v1/object/public/archive/poza-001.jpg",
    "stage": "main",
    "takenAt": "2026-12-12T12:40:00+02:00"
  },
  {
    "id": "clip-001",
    "kind": "video",
    "url": "https://<proiect>.supabase.co/storage/v1/object/public/archive/clip-001.mp4",
    "stage": "food",
    "takenAt": "2026-12-12T13:05:00+02:00",
    "durationSec": 12
  }
]
```

- `id` e unic și nu se schimbă. Dacă înlocuiești fișierul, dă-i și un `id` nou.
- `stage` e același id ca în `festival.json` și `zones.geojson`.
- Pozele: cel mult 1080 px lățime, JPEG. Clipurile: 5–15 secunde, 720p, H.264 (MP4).
- Doar oameni care și-au dat acordul, adică echipa. Regulamentul interzice filmarea altora
  fără acord (Art. 10.2) și folosirea pozelor făcute de organizator (Art. 11.7).
- Pentru teste locale, `url` poate fi și o cale relativă la folderul ăsta, de exemplu
  `media/poza-001.jpg`. `archive/media/` nu ajunge în Git.

După fiecare lot nou, anunță P1 ca să refacă indexul.
