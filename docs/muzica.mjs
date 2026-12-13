// Piesa din Wrapped, compusă din cod: 124 BPM, La minor, 22 de măsuri. node compune.mjs <iesire.wav>
import { writeFileSync } from "node:fs";
const SR = 44100, BPM = 124, BEAT = 60 / BPM, BAR = 4 * BEAT, BARS = 22;
const N = Math.ceil((BARS * BAR + 1) * SR);
const bus = () => [new Float32Array(N), new Float32Array(N)];
const drums = bus(), music = bus(), bass = bus();
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const put = (b, t, dur, pan, f) => {
  const s = Math.round(t * SR), n = Math.round(dur * SR), l = Math.cos(((pan + 1) * Math.PI) / 4), r = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < n && s + i < N; i++) { const v = f(i / SR, i); b[0][s + i] += v * l; b[1][s + i] += v * r; }
};
const lowpass = (cut) => { let a = 0, c = 0; return (x, k = 1) => { const g = 1 - Math.exp((-2 * Math.PI * cut * k) / SR); a += g * (x - a); c += g * (a - c); return c; }; };
const saw = (f, t, p = 0) => 2 * ((f * t + p) % 1) - 1;

const kick = (t) => put(drums, t, 0.32, 0, (x) => Math.sin(2 * Math.PI * (46 * x + 9 * (1 - Math.exp(-x * 32)))) * Math.exp(-x * 9) * 0.95);
const clap = (t) => { const lp = lowpass(5200); let last = 0; put(drums, t, 0.2, 0.05, (x) => { const w = lp(rnd()); const hp = w - last * 0.85; last = w; return hp * (Math.exp(-x * 24) + 0.6 * Math.exp(-((x - 0.012) ** 2) * 90000)) * 1.1; }); };
const hat = (t, v, d = 60) => { let last = 0; put(drums, t, 0.12, 0.25, (x) => { const w = rnd(); const h = w - last; last = w; return h * Math.exp(-x * d) * 0.13 * v; }); };
const pluck = (t, m, v, pan, d = 7, cut = 2600) => { const lp = lowpass(cut), f = hz(m); put(music, t, 0.7, pan, (x) => lp(saw(f, x) + saw(f * 1.006, x, 0.3) + saw(f * 0.994, x, 0.6), 0.25 + Math.exp(-x * 9)) * Math.exp(-x * d) * Math.min(1, x * 400) * v); };
const pad = (t, m, v, pan) => { const lp = lowpass(900), f = hz(m); put(music, t, BAR + 0.2, pan, (x) => lp(saw(f, x) + saw(f * 1.004, x, 0.4) + saw(f * 0.996, x, 0.7)) * Math.min(1, x * 5) * Math.min(1, Math.max(0, (BAR + 0.2 - x) * 5)) * v); };
const low = (t, m, d, v) => { const lp = lowpass(420), f = hz(m); put(bass, t, d, 0, (x) => (lp(saw(f, x) + 0.7 * saw(f * 1.003, x, 0.5)) + 0.8 * Math.sin(2 * Math.PI * f * x)) * Math.min(1, x * 300) * Math.min(1, (d - x) * 60) * v); };

const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]]; // Am F C G
const ROOTS = [33, 29, 36, 31];
// Melodia: [bătaie, notă], pe patru măsuri
const TUNE = [[0, 76], [0.75, 74], [1.5, 72], [2.5, 69], [3.5, 72], [4, 72], [5.5, 69], [6, 67], [7, 65], [8, 67], [8.75, 72], [9.5, 76], [10.5, 79], [11.5, 76], [12, 74], [13.5, 71], [14, 74], [15, 79]];

for (let b = 0; b < BARS; b++) {
  const t = b * BAR, c = CHORDS[b % 4], full = b >= 2 && b < 20, breakdown = b === 10 || b === 11, beat = full && !breakdown;
  c.forEach((m, i) => pad(t, m, b < 2 || breakdown ? 0.075 : 0.045, (i - 1) * 0.6));
  for (let s = 0; s < 16; s++) { // arpegiu, pe șaisprezecimi
    const m = [...c, c[0] + 12][(s * 3 + (s >> 2)) % 4] + 12;
    pluck(t + (s * BEAT) / 4, m, (s % 4 ? 0.05 : 0.075) * (b < 2 ? 0.5 + b * 0.35 : 1), s % 2 ? 0.55 : -0.55, 13, b < 2 ? 1500 : 2600);
  }
  if (beat) {
    for (let q = 0; q < 4; q++) { kick(t + q * BEAT); hat(t + (q + 0.5) * BEAT, 1.5, 26); for (const s of [0, 0.25, 0.75]) hat(t + (q + s) * BEAT, 0.6); if (q % 2) clap(t + q * BEAT); }
    for (let e = 0; e < 8; e++) if (e % 2 || e === 6) low(t + (e * BEAT) / 2, ROOTS[b % 4] + (e === 7 ? 12 : 0), BEAT * 0.44, 0.34);
    for (const s of [0, 1.5, 3]) c.forEach((m, i) => pluck(t + s * BEAT, m + 12, 0.07, (i - 1) * 0.4, 5.5, 3200));
  } else if (b > 0) low(t, ROOTS[b % 4], BAR * 0.96, 0.17);
  if (b === 1 || b === 11) for (let s = 0; s < 8; s++) { clap(t + (2 + s / 4) * BEAT); hat(t + (2 + s / 4) * BEAT, 1 + s / 5); }
}
for (const from of [2, 6, 12, 16]) for (const [beat, m] of TUNE) {
  pluck(from * BAR + beat * BEAT, m, 0.12, 0, 4.5, 3800);
  if (from >= 12) pluck(from * BAR + beat * BEAT, m + 12, 0.035, 0.3, 6, 5000);
}
for (const ch of [0, 1]) { // ecou, pe optimi cu punct, dintr-o parte în alta
  const d = Math.round(0.75 * BEAT * SR), x = music[ch], y = music[1 - ch];
  for (let i = d; i < N; i++) x[i] += 0.24 * y[i - d];
}
const out = [new Float32Array(N), new Float32Array(N)];
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR, b = t / BAR, beat = b >= 2 && b < 20 && !(b >= 10 && b < 12);
  const duck = beat ? 0.3 + 0.7 * Math.min(1, ((t % BEAT) / BEAT) * 2.1) : 1; // muzica se retrage la fiecare bătaie
  for (const ch of [0, 1]) { const v = Math.tanh(1.25 * (drums[ch][i] * 0.8 + (music[ch][i] * 1.5 + bass[ch][i]) * duck)); out[ch][i] = v; peak = Math.max(peak, Math.abs(v)); }
}
const wav = Buffer.alloc(44 + N * 4);
wav.write("RIFF", 0); wav.writeUInt32LE(36 + N * 4, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const ch of [0, 1]) wav.writeInt16LE(Math.round((out[ch][i] / peak) * 0.89 * 32767), 44 + i * 4 + ch * 2);
writeFileSync(process.argv[2], wav);
const rms = (a, z) => { let s = 0; for (let i = a * SR; i < z * SR; i++) s += (out[0][i] / peak) ** 2; return (20 * Math.log10(Math.sqrt(s / ((z - a) * SR)))).toFixed(1); };
console.log("secunde", (N / SR).toFixed(1), "varf", peak.toFixed(2), "nivel pe bucati (dB):", [0, 4, 8, 12, 16, 20, 24, 28, 32, 36].map((s) => rms(s, s + 4)).join(" "));
