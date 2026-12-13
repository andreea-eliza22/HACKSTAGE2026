---
title: CROWDR AI
sdk: docker
app_port: 7860
---

# Serviciul AI (P1)

Găsește omul în arhivă după selfie și sortează pozele lui. Blocul de sus e pentru
Hugging Face Spaces.

| Rută | Intră | Iese |
|---|---|---|
| `GET /health` | – | `{ok, indexed_faces, photos, videos, ai}` |
| `POST /match` | `file`: selfie | `{matches: MediaMatch[]}` |
| `POST /classify` | `files`: până la 20 de poze | `{items: [{name, category, quality, faces}]}` |
| `POST /texts` | `WrappedStats` | `{persona \| null, captions}` |

`sure` e `false` la pozele cu scor între `MAYBE_THRESHOLD` și `MATCH_THRESHOLD`: site-ul întreabă
„Ești tu?” și nu le bifează singur.

La 422, `detail.code` e `no_face`, `multiple_faces` sau `bad_image`. Site-ul nu apelează rutele
direct, ci prin `web/src/lib/api.ts`, care are și mesajele pentru om.

## Pornire locală

Cu Python 3.12 sau mai nou, din `ai-service/`:

```
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements-dev.txt
python scripts/download_models.py
python -m pytest
python -m uvicorn app.main:app --port 8000
```

Pe Mac și Linux, a doua linie e `source .venv/bin/activate`. Apoi, în `web/.env.local`:

```
NEXT_PUBLIC_USE_MOCKS=false
NEXT_PUBLIC_AI_URL=http://localhost:8000
```

**Nu folosim `ANTHROPIC_API_KEY`**, pentru că se plătește. Textele din Wrapped
nu trec pe aici: le alege Azure OpenAI, din `web/app/api/texte/route.ts`. Pozele fără fețe primesc aici tema `other`, iar site-ul le cere tema tot de la Azure, din
`web/app/api/poze/route.ts`. Dacă adăugați vreodată cheia,
doar ca secret pe server, scrieți și în ecranul de acord că datele pleacă la Claude.

## Indexarea arhivei

După fiecare lot nou în `archive/metadata.json`:

```
python scripts/build_index.py
```

Indexează doar ce e nou (`--full` ia totul de la zero) și scrie `data/face_index.npz`, plus același
index ca text, în `data/FACE_INDEX_URL.txt`. Conțin amprentele fețelor, adică date biometrice:
**nu ajung în Git** și nu se trimit nimănui.

## Calibrarea pragului

```
python scripts/try_selfie.py selfie.jpg
```

Arată scorul selfie-ului cu fiecare poză. Pune `MATCH_THRESHOLD` între cel mai mic scor corect și cel
mai mare scor greșit; pe arhiva noastră e 0,45. Pozele cu capul în jos
strică potrivirile, deci se întorc înainte de încărcare. Fețele complet din profil nu se recunosc bine, deci arhiva
are nevoie de poze în care oamenii se văd din față.

## Publicare

1. Fă indexul, ca mai sus. `data/FACE_INDEX_URL.txt` e textul de pus în setările serviciului.
2. Pe [Render](https://dashboard.render.com): **New → Web Service → Public Git Repository**, cu
   adresa repo-ului, apoi:

   | Câmp | Valoare |
   |---|---|
   | Branch | `main` (sau `p1-ai`, până la merge) |
   | Root Directory | `ai-service` |
   | Language | Docker |
   | Region | Frankfurt |
   | Plan | Free |
   | Health Check Path | `/health` |

3. Variabile de mediu: `FACE_INDEX_URL` (tot textul din fișier) și `MATCH_THRESHOLD` = `0.45`.
4. Verifică `/health`: `indexed_faces` mai mare ca 0.
5. Pe Vercel: `NEXT_PUBLIC_AI_URL` = adresa serviciului, `NEXT_PUBLIC_USE_MOCKS` = `false`.

**Înainte de demo:** planul gratuit oprește serviciul după 15 minute fără cereri și îi ia cam un
minut să pornească. Deschide `/health` cu câteva minute înainte.

**După o modificare de cod:** la un repo public legat prin adresă, Render nu se actualizează singur.
Apasă **Manual Deploy** în pagina serviciului.

Planul gratuit are 512 MB de memorie și o zecime de procesor. Măsurat pe serviciul publicat: 3–4
secunde pentru un selfie, 7 secunde pentru 5 poze, 22 de secunde pentru 15. Dacă e prea lent, planul
următor costă 7 $ pe lună. Hugging Face Spaces are mai multe resurse, dar pentru Docker cere abonament PRO (9 $ pe lună).

La un index nou: înlocuiește valoarea `FACE_INDEX_URL` și salvează, ca să repornească serviciul. Site-urile de pe
`*.vercel.app` și `localhost` au acces; pentru alt domeniu, setează `ALLOWED_ORIGIN_REGEX`.

## Confidențialitate

- Selfie-ul și amprenta lui trăiesc doar în memorie, cât durează căutarea. Nu se salvează și nu se
  loghează.
- Pozele se sortează pe serverul nostru. Fără `ANTHROPIC_API_KEY`, nimic nu pleacă la Claude.
