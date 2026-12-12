# Cine ce face și cum lucrăm

## Primii pași (fiecare, 10 minute)

```
git clone https://github.com/andreea-eliza22/HACKSTAGE2026.git
cd HACKSTAGE2026
git checkout -b p2-data        # P3: p3-wrapped
cd web
npm install
npm run dev
```

Toate bibliotecile din plan sunt deja în `package.json`, deci nu trebuie să alegeți sau să
instalați nimic în plus ca să începeți.

## Reguli între noi

1. Fiecare lucrează doar în folderele lui. Ai nevoie de ceva din al altcuiva? I-o ceri.
2. `web/src/types/wrapped.ts` e contractul comun. Se schimbă doar când toți trei spun „ok”.
3. Doar `web/src/lib/api.ts` vorbește cu serviciul AI. Nimeni altcineva nu scrie `fetch` către el.
4. Anunțăm în grup la fiecare merge în `main` și când suntem blocați mai mult de 20 de minute.

---

## P2 – Date, statistici, onboarding

**Folderele tale:** `web/src/data/`, `web/src/lib/stats/`, `web/src/lib/session.ts`,
`web/app/page.tsx`, `web/app/start/`, `archive/`

**Începe cu:**

1. Poze și clipuri scurte (5–15 secunde) cu echipa, pe tot parcursul zilei. Primul lot îi trebuie
   lui P1 cât mai devreme. Formatul listei e în [archive/README.md](../archive/README.md).
2. Datele festivalului, în `web/src/data/`:
   - `festival.json`: nume, zile, scene, culori
   - `lineup.json`: `[{ id, artist, stage, start, end, genre, songs: [{ title, year }] }]`
   - `zones.geojson`: desenat pe [geojson.io](https://geojson.io), cu `properties: { id, name, kind }`
   - `tracks/demo-*.json`: trasee simulate, `[{ t, lat, lng }]`, un punct la 1–2 minute
3. `computeStats(session)` din `web/src/lib/stats/index.ts`. Întoarce `WrappedStats`, din
   contractul comun. Calculul e în `zones.ts` și `schedule.ts`.
4. Ecranele, care umplu starea din `session.ts`:

| Ecran | Fișier | Ce folosește |
|---|---|---|
| Start | `app/page.tsx` | `getArchiveInfo()`, ca să trezească serverul |
| Acord | `app/start/consent/page.tsx` | două bife separate, nebifate la început |
| Selfie | `app/start/selfie/page.tsx` | `matchSelfie(file)`; omul poate debifa ce nu e el |
| Momente | `app/start/artists/page.tsx` | `lineup.json` |
| Poze proprii | `app/start/upload/page.tsx` | `classifyMedia(files)`, cel mult 15 fișiere |

**Cum folosești starea și serviciul:**

```tsx
"use client";
import { ApiError, matchSelfie } from "@/lib/api";
import { useSessionStore } from "@/lib/session";

const { setSelfieResult } = useSessionStore();

try {
  setSelfieResult(url, await matchSelfie(file));
} catch (e) {
  // mesajul e deja în română, gata de afișat
  if (e instanceof ApiError) setError(e.message);
}
```

Pozele cu `quality` sub aproximativ 0.3 sunt neclare: marchează-le.

---

## P3 – Wrapped-ul și integrarea

**Folderele tale:** `web/src/remotion/`, `web/app/wrapped/`, `web/src/lib/assemble.ts`,
`web/src/mocks/wrapped.mock.ts`, `web/app/globals.css`, `render-service/`

**Începe cu:** `npm run studio`. Se deschide Remotion Studio cu un slide de exemplu, pe date de probă.

1. Slide-urile, câte un fișier în `web/src/remotion/slides/`. `Intro.tsx` e făcut ca model: zoom lent,
   casetă cu `spring()`, fonturi. Fiecare slide nou se adaugă în lista `SLIDES` din `Wrapped.tsx`.

| # | Fișier | `texts.captions[...]` | Culoare | Durată |
|---|---|---|---|---|
| 1 | `Intro.tsx` | `intro` | jar `#FF5A36` | 3 s |
| 2 | `Found.tsx` | `found` | sodiu `#FFB23F` | 4 s |
| 3 | `MainStage.tsx` | `mainStage` | amurg `#FF3D8B` | 4 s |
| 4 | `FoodCourt.tsx` | `foodCourt` | sodiu `#FFB23F` | 3,5 s |
| 5 | `Moments.tsx` | `moments` | ultraviolet `#6C4BFF` | 4 s |
| 6 | `Friends.tsx` | `friends` | jar `#FF5A36` | 3,5 s |
| 7 | `Persona.tsx` | `persona`, plus `texts.persona` | ultraviolet `#6C4BFF` | 4 s |
| 8 | `Outro.tsx` | `outro` | noapte `#0B0A12` | 4 s |

2. Piesele refolosite, în `components/`: `MediaBackground`, `BigNumber`, `CaptionBox`, `Grain`.
   La clipuri, `startSec` și `endSec` spun unde apare omul; în Remotion le înmulțești cu 30 (fps).
3. Pagina `/wrapped`: `computeStats(session, track)` → `generateTexts(stats)` →
   `assemble(session, stats, texts)` → Player. Fără sesiune, arată datele de probă („Alex”).
4. Un slide fără poze potrivite primește un fundal de culoare, nu dispare. Excepție: slide-ul 2
   dispare dacă omul nu a făcut selfie.
5. Pe slide-urile cu zone: „date simulate”. Pe ultimul: „made with AI” (cerut de regulament, Art. 9.2).

---

## P1 – Serviciul AI

**Folderele tale:** `ai-service/`, `web/src/lib/api.ts`, `web/src/lib/fallbackTexts.ts`,
`web/src/mocks/api.mock.ts`, `web/app/live/`, `web/src/lib/track.ts`

`/match`, `/classify`, `/texts`, indexarea arhivei, publicarea serviciului, calibrarea pragului.

Textele amuzante sunt în `web/src/lib/textTemplates.ts`, grupate pe situații. Oricine le poate
schimba; regulile sunt la începutul fișierului.

---

## E aplicație de telefon

Site-ul se instalează pe telefon (PWA): iconiță pe ecranul principal și ecran complet. Același cod
merge pe Android și iPhone, fără magazin de aplicații. Setările sunt în `web/app/manifest.ts`,
butonul de instalare în `web/src/components/InstallBar.tsx`.

Când faceți ecrane noi, țineți cont că în aplicație nu există bara browserului:

- Fiecare ecran are propriul buton „Înapoi”; pe iPhone nu există altul.
- Pentru înălțimea întregului ecran folosiți `var(--app-height)`, nu `100vh`: altfel conținutul
  intră sub cameră sau sub bara de jos.
- Câmpurile de text au cel puțin 16 px, altfel iPhone-ul mărește pagina când scrii.
- Selfie-ul deschide direct camera din față cu
  `<input type="file" accept="image/*" capture="user" />`.

Instalarea merge doar pe adresa publică, cu `https`, nu de pe `localhost` pe telefon.

---

## Traseul real, în pavilion

Ecranul `/live` înregistrează un traseu adevărat prin Halo Events Center (halele D1 și D2, Romexpo).
GPS-ul poate greși mult în interior, deci nu ne bazăm doar pe el: omul apasă pe locul în care a ajuns,
iar GPS-ul desenează traseul.

- Harta e un desen, `web/app/live/event-map.webp`; `venue.ts` leagă pixelii ei de coordonatele GPS.
  Dacă schimbați desenul, trebuie refăcute și numerele de acolo. Nordul e în sus.
- Cine e în zona Entrance apare pe hartă în mijlocul porții, pentru că acolo GPS-ul greșește cu 9 m.
- Butoanele vin din `zones.geojson`: Main Stage, Bar, Entrance, Food Court și Second Stage, exact ca
  pe hartă. Zonele ies 10 m din clădire, ca eroarea GPS de lângă perete să nu scoată omul din zonă.
- Second Stage are id-ul `chill`, ca în `lineup.json` și `archive/metadata.json`. Numele se pot
  schimba oricând, id-urile nu.
- `computeStats` ia locurile pe care a apăsat omul. Dacă nu a apăsat niciunul, află singur zonele din
  GPS. Fără niciun traseu înregistrat, folosește `demo-1.json` și scrie „Date de locație simulate”.
- Cu un traseu înregistrat, `simulated` devine `false`. Fără el, rămâne traseul de probă.
- Orele din `lineup.json` trebuie să fie cele la care ne plimbăm, altfel nu se potrivește niciun
  artist. Dacă se mută programul, se mută la fel și `takenAt` din `archive/metadata.json`.

Traseul rămâne pe telefon. Fișierele exportate nu se pun pe Git: repo-ul e public, iar ele arată unde
a fost cineva și când.

---

## Git, pe scurt

Salvezi munca la fiecare 30–60 de minute:

```
git add .
git commit -m "stats: timpul pe zone"
git push -u origin p2-data
```

Când o bucată merge: `npm run check`, apoi pe GitHub **Compare & pull request** → altcineva se uită
un minut → **Merge** → anunți în grup. După fiecare merge, toți:

```
git checkout main
git pull
git checkout p2-data
git merge main
npm install
```

La conflicte, VS Code le arată cu butoane. Dacă fișierul nu e al tău, păstrezi varianta proprietarului.

**Merge împreună la 14:00, 16:00, 18:00 și 20:00**, apoi test pe un telefon real.

## Ce ne poate descalifica

Din [regulament](https://hackstage.ai/rules):

- **Predarea e duminică, 13 decembrie, până la ora 10:00** (Art. 5.5), nu 11:00. Ce vine după nu
  intră la jurizare.
- Tot codul se scrie în timpul evenimentului, doar de echipă (Art. 5.2 și 5.7).
- Nu fotografiem și nu filmăm pe nimeni fără acord (Art. 10.2).
- Nu folosim pozele făcute de organizator (Art. 11.7), nici muzică, poze sau nume de artiști fără
  permisiune (Art. 9.1).
- Scriem ce biblioteci, date și unelte AI am folosit (Art. 5.2). Fiecare completează partea lui în
  [DISCLOSURE.md](../DISCLOSURE.md).
