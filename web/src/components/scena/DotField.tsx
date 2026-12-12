"use client";
// Fundalul tuturor ecranelor: o rețea de puncte, ca un ecran LED de concert. Prin ea trec încet trei
// lumini, iar în jurul textului marcat cu `data-calm` se aprind pe rând simboluri.
import { useEffect, useRef } from "react";
import { SYMBOLS, type SymbolName } from "./symbols";

type Rgb = [number, number, number];

const PAPER: Rgb = [255, 255, 255];
const GREEN: Rgb = [0, 255, 0];
const PINK: Rgb = [255, 111, 192];
const MAGENTA: Rgb = [226, 76, 248];

const LIGHTS = [
  { x: 0.12, ink: PINK, middle: 0.3, reach: 0.26, period: 11, phase: 0.1 },
  { x: 0.5, ink: GREEN, middle: 0, reach: 0.34, period: 14, phase: 0.45 },
  { x: 0.88, ink: MAGENTA, middle: -0.3, reach: 0.26, period: 12, phase: 0.8 },
];

/** De unde pornește fiecare lumină și încotro bate la secunda `t`. Unghiul e față de verticală. */
function getBeams(w: number, h: number, t: number) {
  return LIGHTS.map(({ x, ink, middle, reach, period, phase }) => ({
    ink,
    x: x * w,
    y: -h * 0.03,
    angle: middle + reach * Math.sin(2 * Math.PI * (t / period + phase)),
  }));
}

/**
 * Un loc pentru simboluri, deasupra sau sub text, la `gap` puncte de el.
 * `x`: marginea simbolului, 0..1 din ecran; negativ se măsoară din dreapta.
 */
export type Slot = { side: "above" | "below"; gap: number; x: number; show: SymbolName[] };

const SHOW_FOR = 7; // cât stă un simbol, cu tot cu aprins și stins, în secunde
const INKS = [GREEN, PINK, MAGENTA, GREEN];
const TILTS = [-12, 10, 9, -11].map((degrees) => (degrees * Math.PI) / 180);

/** `calm`: de unde până unde ține textul; `floor`: cât de jos pot ajunge simbolurile. În pixeli. */
type Options = { pitch: number; slots: Slot[]; calm: [number, number]; floor: number; light: number };

export const smooth = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};

/** Desenează câmpul la secunda `t`. Același `t` dă mereu aceeași imagine, deci merge și în video. */
function drawDots(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, o: Options) {
  const cols = Math.ceil(w / o.pitch);
  const rows = Math.ceil(h / o.pitch);
  const left = (w - (cols - 1) * o.pitch) / 2;

  // Simbolurile aprinse acum, rotite în jurul centrului lor: celula din desen → putere.
  const symbols = o.slots.map((slot, s) => {
    const clock = t / SHOW_FOR + s * 0.37 + 0.2;
    const turn = Math.floor(clock);
    const age = clock - turn;
    const picture = SYMBOLS[slot.show[turn % slot.show.length]];
    const width = picture[0].length;
    const col0 = Math.round((slot.x < 0 ? 1 + slot.x : slot.x) * cols) - (slot.x < 0 ? width : 0);
    const row0 =
      slot.side === "above"
        ? Math.floor(o.calm[0] / o.pitch) - slot.gap - picture.length
        : Math.ceil(o.calm[1] / o.pitch) + slot.gap;
    // Pe telefoanele mici, un simbol care ar ajunge peste formular nu se aprinde.
    const fits = (row0 + picture.length - 1) * o.pitch <= o.floor;
    const power = picture.map((line, r) =>
      [...line].map((cell, c) => {
        if (cell !== "#" || !fits) return 0;
        // Se aprinde de jos în sus și se stinge la fel, punct cu punct.
        const order = (picture.length - r + (c % 3) * 0.7) / (picture.length + 2);
        return smooth((age - order * 0.12) / 0.1) * (1 - smooth((age - 0.76 - order * 0.12) / 0.1));
      }),
    );
    const tilt = TILTS[s % TILTS.length];
    return {
      ink: INKS[s % INKS.length],
      power,
      x: left + (col0 + (width - 1) / 2) * o.pitch,
      y: (row0 + picture.length / 2) * o.pitch,
      middle: { r: (picture.length - 1) / 2, c: (width - 1) / 2 },
      cos: Math.cos(tilt),
      sin: Math.sin(tilt),
    };
  });

  /** Cât de acoperit e locul (x, y) de un simbol: acolo punctele din fundal se sting. */
  const covered = (x: number, y: number) => {
    for (const s of symbols) {
      const [dx, dy] = [(x - s.x) / o.pitch, (y - s.y) / o.pitch];
      if (Math.hypot(dx, dy) > s.middle.r + s.middle.c) continue; // departe de simbol
      const c = Math.round(dx * s.cos + dy * s.sin + s.middle.c);
      const r = Math.round(dy * s.cos - dx * s.sin + s.middle.r);
      const at = (row: number, col: number) => s.power[row]?.[col] ?? 0;
      const power = Math.max(at(r, c), at(r, c - 1), at(r, c + 1), at(r - 1, c), at(r + 1, c));
      if (power > 0) return power;
    }
    return 0;
  };

  const beams = getBeams(w, h, t);

  ctx.clearRect(0, 0, w, h);
  for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * o.pitch;
    // În spatele textului, luminile se retrag treptat; simbolurile nu.
    const inside = Math.min(y - o.calm[0], o.calm[1] - y) / (5 * o.pitch);
    const dim = 1 - 0.7 * smooth(inside + 1);
    for (let col = 0; col < cols; col++) {
      const x = left + col * o.pitch;
      const free = 1 - covered(x, y);
      if (free < 0.05) continue;
      const wave = Math.sin(col * 0.42 + row * 0.27 - t * 0.9) * Math.sin(row * 0.19 + t * 0.35);
      const base = 0.13 + 0.05 * wave;
      let [r, g, b] = [PAPER[0] * base, PAPER[1] * base, PAPER[2] * base];
      let power = base;

      for (const beam of beams) {
        const dx = x - beam.x;
        const dy = y - beam.y;
        const off = (Math.atan2(dx, dy) - beam.angle) / 0.17;
        const k = Math.exp(-off * off) * Math.max(0, 1 - Math.hypot(dx, dy) / (h * 0.72)) * 0.8 * dim * o.light;
        if (k < 0.01) continue;
        r += beam.ink[0] * k;
        g += beam.ink[1] * k;
        b += beam.ink[2] * k;
        power += k;
      }

      ctx.fillStyle = `rgb(${Math.min(255, r) | 0} ${Math.min(255, g) | 0} ${Math.min(255, b) | 0})`;
      ctx.beginPath();
      ctx.arc(x, y, o.pitch * (0.11 + 0.24 * Math.min(1, power)) * free, 0, 7);
      ctx.fill();
    }
  }

  for (const s of symbols) {
    ctx.fillStyle = `rgb(${s.ink.join(" ")})`;
    s.power.forEach((line, r) =>
      line.forEach((power, c) => {
        if (power < 0.01) return;
        const [dx, dy] = [(c - s.middle.c) * o.pitch, (r - s.middle.r) * o.pitch];
        ctx.beginPath();
        ctx.arc(s.x + dx * s.cos - dy * s.sin, s.y + dx * s.sin + dy * s.cos, o.pitch * 0.35 * power, 0, 7);
        ctx.fill();
      }),
    );
  }
}

/**
 * Aceleași lumini, din aceleași buline, dar peste slide: la `k` = 0 nu se vede nimic, la 1 fasciculele
 * sunt larg deschise și bulinele se ating, deci acoperă tot. Restul rămâne transparent.
 */
export function drawBurst(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pitch: number, k: number) {
  ctx.clearRect(0, 0, w, h);
  if (k <= 0) return;
  const cols = Math.ceil(w / pitch);
  const rows = Math.ceil(h / pitch);
  const left = (w - (cols - 1) * pitch) / 2;
  const beams = getBeams(w, h, t);
  const width = 0.13 + 0.3 * k * k;
  const reach = h * (0.8 + 1.7 * k);
  const flood = smooth((k - 0.96) / 0.04); // spre flash se aprind și bulinele dintre fascicule

  for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * pitch;
    for (let col = 0; col < cols; col++) {
      const x = left + col * pitch;
      let [r, g, b, power] = [0, 0, 0, 0];
      for (const beam of beams) {
        const dx = x - beam.x;
        const dy = y - beam.y;
        const off = (Math.atan2(dx, dy) - beam.angle) / width;
        const lit = Math.exp(-off * off) * Math.max(0, 1 - Math.hypot(dx, dy) / reach) * (0.9 + 0.9 * k);
        r += beam.ink[0] * lit;
        g += beam.ink[1] * lit;
        b += beam.ink[2] * lit;
        power += lit;
      }
      const size = Math.min(1, power * smooth(k * 2.2) + flood);
      if (size < 0.06) continue;
      // Culoare plină la orice mărime; miezul fasciculului și flash-ul se duc spre alb.
      const full = 255 / Math.max(1, r, g, b);
      const white = Math.min(1, 0.6 * smooth((power - 1) / 1) * k + flood);
      const tint = (v: number) => (v * full + (255 - v * full) * white) | 0;
      ctx.fillStyle = `rgb(${tint(r)} ${tint(g)} ${tint(b)})`;
      ctx.beginPath();
      ctx.arc(x, y, pitch * 0.74 * size, 0, 7);
      ctx.fill();
    }
  }
}

type Props = {
  /** Timpul, în secunde, dat de video. Fără el, fundalul se animă singur. */
  t?: number;
  slots?: Slot[];
  /** Distanța dintre puncte, în pixeli. */
  pitch?: number;
  /** Cât de tari sunt luminile: 1 pe ecranul de start, mai puțin unde e mult de citit. */
  light?: number;
};

const NO_SLOTS: Slot[] = [];

// Stil direct, nu clase: Remotion Studio nu încarcă Tailwind.
const FILL = { position: "absolute", inset: 0, zIndex: -10, width: "100%", height: "100%", pointerEvents: "none" } as const;

export function DotField({ t, slots = NO_SLOTS, pitch = 9.5, light = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paintAt = useRef<(time: number) => void>(null);
  const inVideo = t !== undefined;

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const text = canvas.parentElement!.querySelector<HTMLElement>("[data-calm]");
    const options: Options = { pitch, slots, light, calm: [0, 0], floor: Infinity };
    let [w, h] = [0, 0];
    let last = 3;

    const paint = (time: number) => {
      last = time;
      drawDots(ctx, w, h, time, options);
    };
    paintAt.current = paint;
    const resize = () => {
      const scale = inVideo ? 1 : Math.min(2, window.devicePixelRatio || 1);
      [w, h] = [canvas.clientWidth, canvas.clientHeight];
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      if (text) {
        options.calm = [text.offsetTop, text.offsetTop + text.offsetHeight];
        const box = text.parentElement!;
        options.floor = box === text.offsetParent ? h : box.offsetTop + box.offsetHeight;
      }
      paint(last);
    };
    const watch = new ResizeObserver(resize);
    watch.observe(canvas);
    if (text) watch.observe(text);
    resize();

    const still = inVideo || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0;
    if (!still) {
      let drawn = 0;
      const loop = (now: number) => {
        request = requestAnimationFrame(loop);
        if (now - drawn < 32) return; // 30 de cadre pe secundă ajung și cruță bateria
        drawn = now;
        paint(now / 1000 + 3);
      };
      request = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(request);
      watch.disconnect();
    };
  }, [inVideo, slots, pitch, light]);

  useEffect(() => {
    if (t !== undefined) paintAt.current?.(t);
  }, [t]);

  return <canvas ref={ref} aria-hidden style={FILL} />;
}
