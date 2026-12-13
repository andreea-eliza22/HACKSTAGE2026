# Ce am folosit

Cerut de regulamentul HACKSTAGE 2026, Art. 5.2.

## Unelte AI

| Unealtă | La ce |
|---|---|
| Claude Code (Anthropic) | scrierea codului, vezi mai jos |
| Gemini (Google) | codul lui P2 și P3, documentul cu planul, îmbunătățirea desenului hărții |
| YuNet și SFace, rulate pe serverul nostru | în aplicație: găsirea omului în arhivă după selfie |
| gpt-4.1-mini, prin Azure OpenAI | în aplicație: alege, dintre șabloanele noastre, textele care se leagă cel mai bine pentru om. Pentru texte primește doar statistici. Tot el alege tema (scenă, mâncare sau altceva) pozelor încărcate în care nu am găsit nicio față: le primește micșorate la 512 px, fără nume și fără metadate |

## Ce a fost generat sau asistat de AI

| Parte | Cum |
|---|---|
| Ideea și planul tehnic | ideea e a echipei; documentul cu planul a fost scris cu ajutorul lui Gemini |
| Planul actualizat (confirmarea pozelor, artistul calculat din timp, Soundtrack) | document al echipei; implementat cu Claude Code |
| Scheletul proiectului, datele și imaginile de probă, documentația | generate cu Claude Code, după planul echipei |
| `ai-service/`, `web/src/lib/api.ts`, instalarea pe telefon și înregistrarea traseului (P1) | generate cu Claude Code, după planul echipei |
| Textele din Wrapped (`web/src/lib/textTemplates.ts`) | șabloane scrise cu Claude Code; dintre cele adevărate pentru om alege gpt-4.1-mini, iar dacă nu răspunde, aplicația |
| Aspectul aplicației, ecranul de confirmare a pozelor, calculul artistului preferat și slide-ul Soundtrack | generate cu Claude Code, după alegerile echipei |
| Date, statistici, onboarding (P2) | cod scris cu ajutorul lui Gemini |
| Panoul organizatorilor, baza de date și pagina `/descopera` | generate cu Claude Code, după planul echipei |
| Slide-urile, integrarea și pagina `/crowdr` (P3) | cod scris cu ajutorul lui Gemini |

## Biblioteci și modele

| Ce | Licență |
|---|---|
| Next.js, React, Tailwind CSS, Zustand, Turf.js, exifr | MIT |
| Remotion | [licența Remotion](https://remotion.dev/license), gratuită pentru echipe mici |
| OpenCV | Apache-2.0 |
| postgres (Postgres.js) | Unlicense |
| Vitest, doar pentru teste | MIT |
| FastAPI, Anthropic SDK pentru Python | MIT |
| NumPy, Uvicorn | BSD-3-Clause |
| YuNet, detectarea fețelor (`opencv_zoo`) | MIT |
| SFace, recunoașterea fețelor (`opencv_zoo`) | Apache-2.0 |
| Fonturile Anton și Geist | OFL |

## Date

| Ce | De unde |
|---|---|
| Pozele din arhivă | poze mai vechi ale echipei, dinainte de eveniment; cei care apar și-au dat acordul. Orele și zonele lor sunt puse de noi, ca să se potrivească în programul de probă |
| Clipurile de la concerte | filmate de echipă |
| Programul, artiștii, piesele și brandurile partenere (Mascan, BurgrWarrior, BoxaNova) | inventate pentru demo |
| Pozele de probă din `/crowdr` | [Lorem Picsum](https://picsum.photos) |
| Traseele GPS | `tracks/demo-*.json` sunt simulate și etichetate „date simulate”; cele de la `/live` sunt înregistrate de echipă la eveniment |
| Cei 2.000 de participanți din panoul organizatorilor | inventați de codul nostru și marcați DEMO; Wrapped-urile reale se numără separat |
| Desenul hărții (`event-map.webp`) | schițat de P1 și îmbunătățit cu Gemini |
| Coordonatele hărții și ale zonelor | așezate după conturul clădirii din OpenStreetMap, © OpenStreetMap contributors, ODbL |
| Muzica | compusă din cod, cu Claude Code (`docs/muzica.mjs`); nu folosește piese sau sunete existente |
