"use client";
// Fundalul tuturor ecranelor: o rețea de puncte, ca un ecran LED de concert. Prin ea trec încet trei
// lumini, iar în jurul textului marcat cu `data-calm` se aprind pe rând simboluri.
import { useEffect, useRef } from "react";
import { SYMBOLS, type SymbolName } from "./symbols";

type Rgb = [number, number, number];

const PAPER: Rgb = [245, 241, 234];
const PINK: Rgb = [255, 61, 139];
const SODIUM: Rgb = [255, 178, 63];
const BLUE: Rgb = [84, 128, 255];

const LIGHTS = [
  { x: 0.12, ink: PINK, middle: 0.3, reach: 0.26, period: 11, phase: 0.1 },
  { x: 0.5, ink: SODIUM, middle: 0, reach: 0.34, period: 14, phase: 0.45 },
  { x: 0.88, ink: BLUE, middle: -0.3, reach: 0.26, period: 12, phase: 0.8 },
];

/**
 * Un loc pentru simboluri, deasupra sau sub text, la `gap` puncte de el.
 * `x`: marginea simbolului, 0..1 din ecran; negativ se măsoară din dreapta.
 */
export type Slot = { side: "above" | "below"; gap: number; x: number; show: SymbolName[] };

const SHOW_FOR = 7; // cât stă un simbol, cu tot cu aprins și stins, în secunde
const INKS = [PINK, SODIUM, BLUE];

/** `calm`: de unde până unde ține textul, în pixeli. */
type Options = { pitch: number; slots: Slot[]; calm: [number, number]; light: number };

const smooth = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};

/** Desenează câmpul la secunda `t`. Același `t` dă mereu aceeași imagine, deci merge și în video. */
function drawDots(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, o: Options) {
  const cols = Math.ceil(w / o.pitch);
  const rows = Math.ceil(h / o.pitch);
  const left = (w - (cols - 1) * o.pitch) / 2;

  // Simbolurile aprinse acum: punct → culoare și putere.
  const lit = new Map<number, { ink: Rgb; power: number }>();
  o.slots.forEach((slot, s) => {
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
    picture.forEach((line, r) => {
      for (let c = 0; c < width; c++) {
        if (line[c] !== "#") continue;
        // Se aprinde de jos în sus și se stinge la fel, punct cu punct.
        const order = (picture.length - r + (c % 3) * 0.7) / (picture.length + 2);
        const power = smooth((age - order * 0.12) / 0.1) * (1 - smooth((age - 0.76 - order * 0.12) / 0.1));
        if (power > 0.01) lit.set((row0 + r) * cols + col0 + c, { ink: INKS[s % INKS.length], power });
      }
    });
  });

  const beams = LIGHTS.map(({ x, ink, middle, reach, period, phase }) => ({
    ink,
    x: x * w,
    angle: middle + reach * Math.sin(2 * Math.PI * (t / period + phase)),
  }));

  ctx.clearRect(0, 0, w, h);
  for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * o.pitch;
    // În spatele textului, luminile se retrag treptat; simbolurile nu.
    const inside = Math.min(y - o.calm[0], o.calm[1] - y) / (5 * o.pitch);
    const dim = 1 - 0.7 * smooth(inside + 1);
    for (let col = 0; col < cols; col++) {
      const x = left + col * o.pitch;
      const wave = Math.sin(col * 0.42 + row * 0.27 - t * 0.9) * Math.sin(row * 0.19 + t * 0.35);
      const base = 0.13 + 0.05 * wave;
      let [r, g, b] = [PAPER[0] * base, PAPER[1] * base, PAPER[2] * base];
      let power = base;

      for (const beam of beams) {
        const dx = x - beam.x;
        const dy = y + h * 0.03;
        const off = (Math.atan2(dx, dy) - beam.angle) / 0.17;
        const k = Math.exp(-off * off) * Math.max(0, 1 - Math.hypot(dx, dy) / (h * 0.72)) * 0.8 * dim * o.light;
        if (k < 0.01) continue;
        r += beam.ink[0] * k;
        g += beam.ink[1] * k;
        b += beam.ink[2] * k;
        power += k;
      }

      const dot = lit.get(row * cols + col);
      if (dot) {
        r += (dot.ink[0] - r) * dot.power;
        g += (dot.ink[1] - g) * dot.power;
        b += (dot.ink[2] - b) * dot.power;
        power = Math.max(power, dot.power);
      }

      ctx.fillStyle = `rgb(${Math.min(255, r) | 0} ${Math.min(255, g) | 0} ${Math.min(255, b) | 0})`;
      ctx.beginPath();
      ctx.arc(x, y, o.pitch * (0.11 + 0.24 * Math.min(1, power)), 0, 7);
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
    const options: Options = { pitch, slots, light, calm: [0, 0] };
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
      if (text) options.calm = [text.offsetTop, text.offsetTop + text.offsetHeight];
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
