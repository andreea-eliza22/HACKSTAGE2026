# CROWDR – Festival Wrapped

Îți faci un selfie și, în mai puțin de un minut, primești Wrapped-ul tău de la festival: pozele și
clipurile din arhiva oficială în care apari, pozele tale, statistici și texte amuzante.

Proiect pentru HACKSTAGE 2026, provocarea „Evenimente live și festivaluri”.

**Ești în echipă? Începe cu [docs/ECHIPA.md](docs/ECHIPA.md):** ce are de făcut fiecare și cum
lucrăm pe Git.

## Ce e în repo

| Folder | Ce e | Cine |
|---|---|---|
| `web/` | site-ul (Next.js) și Wrapped-ul (Remotion) | P2 și P3 |
| `ai-service/` | recunoașterea feței, clasificarea pozelor, textele (Python) | P1 |
| `archive/` | lista pozelor și clipurilor; fișierele stau în Supabase | P2 |
| `render-service/` | exportul MP4, doar dacă rămâne timp | P3 |

## Pornire

Ai nevoie de [Node.js](https://nodejs.org) 20.9 sau mai nou și de [Git](https://git-scm.com).

```
git clone https://github.com/andreea-eliza22/HACKSTAGE2026.git
cd HACKSTAGE2026/web
npm install
npm run dev
```

Site-ul e la http://localhost:3000. Merge din prima, cu date de probă, fără chei și fără serviciul AI.

| Comandă (din `web/`) | Ce face |
|---|---|
| `npm run dev` | site-ul, cu reîncărcare automată |
| `npm run studio` | Remotion Studio: slide-urile, cu date de probă |
| `npm run check` | tipuri, lint, teste și build; rulează-l înainte de merge |

Pentru date reale, copiază `web/.env.example` ca `web/.env.local`, pune `NEXT_PUBLIC_USE_MOCKS=false`
și adresa serviciului AI. Serviciul se pornește după [ai-service/README.md](ai-service/README.md).

## Ce nu ajunge niciodată în Git

Repo-ul e **public**. Nu urcăm chei API, fișiere `.env`, poze, clipuri și nici indexul cu
amprentele fețelor. `.gitignore` le blochează pe cele obișnuite; nu le forța cu `git add -f`.
