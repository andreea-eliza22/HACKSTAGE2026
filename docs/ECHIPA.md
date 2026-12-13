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
| Selfie | `app/start/selfie/page.tsx` | `matchSelfie(file)` |
| Confirmare | `app/start/confirm/page.tsx` | omul bifează pozele în care apare; doar ele ajung în Wrapped |
| Poze proprii | `app/start/upload/page.tsx` | `classifyMedia(files)`, cel mult 15 fișiere |

**Cum folosești starea și serviciul:**

```tsx
"use client";
import { ApiError, matchSelfie } from "@/lib/api";
import { useSessionStore } from "@/lib/session";

const { setSelfieResult } = useSessionStore();

try {
  setSelfieResult(url, await matchSelfie(file)); // ajung în `foundPhotos`; `confirmPhotos` le alege pe cele bune
} catch (e) {
  // mesajul e deja în română, gata de afișat
  if (e instanceof ApiError) setError(e.message);
}
```

**De unde știm la ce concert a fost omul** (`basis`, calculat în `schedule.ts`):

| Valoare | Când | Ce scrie |
|---|---|---|
| `measured` | cel puțin 3 puncte GPS, pe cel puțin 60% din concert | „40 min” |
| `estimated` | mai puțin de atât | „cam 40 min” |
| `confirmed` | doar o poză confirmată, făcută în timpul concertului | „confirmat din poze” |

Artistul preferat e cel la care a stat cel mai mult. Nu îl alege omul și nici AI-ul.

Pozele cu `quality` sub aproximativ 0.3 sunt neclare: marchează-le.

---

## P3 – Wrapped-ul și integrarea

**Folderele tale:** `web/src/remotion/`, `web/app/wrapped/`, `web/src/lib/assemble.ts`,
`web/src/mocks/wrapped.mock.ts`, `web/app/globals.css`, `render-service/`

**Începe cu:** `npm run studio`. Se deschide Remotion Studio cu toate slide-urile, pe date de probă.

1. Slide-urile, câte un fișier în `web/src/remotion/slides/`. Fiecare slide nou se adaugă în lista
   `SLIDES` din `Wrapped.tsx`. Culorile sunt în `theme.ts`.

| # | Fișier | Ce arată | Apare dacă |
|---|---|---|---|
| 1 | `Intro.tsx` | numele omului | mereu |
| 2 | `Found.tsx` | în câte poze a fost găsit | a confirmat cel puțin o poză |
| 3 | `MainStage.tsx` | timpul la scenă | a stat la o scenă |
| 4 | `Persona.tsx` | artistul #1 și genul | știm la ce concert a fost |
| 5 | `Moments.tsx` | concertele prinse | știm la ce concert a fost |
| 6 | `Friends.tsx` | pozele de grup | are poze de grup |
| 7 | `FoodCourt.tsx` | timpul la mâncare | a stat la mâncare |
| 8 | `Soundtrack.tsx` | o piesă a artistului #1 | știm la ce concert a fost |
| 9 | `Outro.tsx` | totalul | mereu |

2. Piesele refolosite, în `components/`: `Slide`, `Note`, `Source`, `Media`, `BigText`, `Photo`.
3. Pagina `/wrapped`: `computeStats(session, track)` → `generateTexts(stats)` →
   `assemble(session, stats, texts)` → Player. Fără sesiune, arată datele de probă („Alex”).
4. Un slide fără date nu apare. Nu scriem niciodată „0 minute” și nu inventăm cifre.
5. Pe slide-urile cu zone, `Source` scrie de unde sunt datele: simulate sau din locația omului. „Făcut cu AI” (cerut de regulament, Art. 9.2) e pe pagină, sub video.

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

## Organizatorii și pagina de prezentare

- `/descopera` continuă site-ul Beach, Please!: un exemplu de Wrapped, apoi codul QR pentru telefon.
- `/organizatori` e panoul cu parolă (`ORGANIZER_PASSWORD`). Citește baza de date la 3 secunde.
- Baza de date e Postgres (`DATABASE_URL`). Tabelele și participanții DEMO se fac singure la prima
  cerere, din `web/src/lib/server/db.ts`.
- Ajung acolo doar pașii și minutele celor care au pornit „Pentru organizatori” pe ecranul de acord:
  fără nume, poze sau coordonate. Sub 10 oameni, panoul nu arată numărul exact.
- Graficul pe sferturi de oră se face din `quarter_counts`, unde stă doar suma pe zonă, nu drumul cuiva.
- Testele statisticilor sunt în `web/src/lib/stats/stats.test.ts`; `npm test` le rulează.
- Fără locație înregistrată, minutele vin din traseul de probă și se salvează ca DEMO.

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
