// Așază pozele întregi, nedecupate. Formatul (lățime / înălțime) se află abia după ce se încarcă poza.
import { useEffect, useState } from "react";
import { useDelayRender } from "remotion";
import { small } from "./components/Photo";

const DEFAULT_RATIO = 3 / 2; // până se încarcă poza, sau dacă nu se încarcă
const known = new Map<string, number>();

function load(url: string): Promise<number | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth / img.naturalHeight || null);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/** Formatul fiecărei poze. Cerut de la începutul video-ului, e gata când apare slide-ul. */
export function useRatios(srcs: string[]): number[] {
  const [, refresh] = useState(0);
  const { delayRender, continueRender } = useDelayRender();
  const key = srcs.join("\n");

  useEffect(() => {
    const missing = key.split("\n").filter((src) => src && !known.has(src));
    if (missing.length === 0) return;
    let cancelled = false;
    const handle = delayRender("formatul pozelor");
    const measure = async (src: string) => {
      known.set(src, (await load(small(src, 640))) ?? (await load(src)) ?? DEFAULT_RATIO);
      if (!cancelled) refresh((n) => n + 1);
    };
    Promise.all(missing.map(measure)).then(() => continueRender(handle));
    return () => {
      cancelled = true;
    };
  }, [key, delayRender, continueRender]);

  return srcs.map((src) => known.get(src) ?? DEFAULT_RATIO);
}

export type Box = { left: number; top: number; width: number; height: number };

/** Cel mai mare dreptunghi cu formatul dat care încape în `area`, pe mijloc. */
export function contain(ratio: number, area: Box): Box {
  const width = Math.min(area.width, area.height * ratio);
  const height = width / ratio;
  return {
    left: area.left + (area.width - width) / 2,
    top: area.top + (area.height - height) / 2,
    width,
    height,
  };
}

/**
 * Pozele pe rânduri, în ordinea lor, cât mai mari. Pe un rând au toate aceeași înălțime.
 * Încearcă toate împărțirile pe rânduri: la cel mult 6 poze sunt 32.
 */
export function packRows(ratios: number[], area: Box, gap: number): Box[] {
  let best: Box[] = [];
  let bestSize = 0;

  for (let cuts = 0; cuts < 2 ** (ratios.length - 1); cuts++) {
    const rows: number[][] = [[]];
    ratios.forEach((ratio, i) => {
      rows.at(-1)!.push(ratio);
      if (cuts & (1 << i) && i < ratios.length - 1) rows.push([]);
    });

    const heights = rows.map((row) => (area.width - gap * (row.length - 1)) / row.reduce((a, b) => a + b, 0));
    const free = area.height - gap * (rows.length - 1);
    const scale = Math.min(1, free / heights.reduce((a, b) => a + b, 0));
    const size = rows.reduce((sum, row, r) => sum + row.reduce((a, b) => a + b, 0) * (heights[r] * scale) ** 2, 0);
    if (size <= bestSize) continue;

    bestSize = size;
    best = [];
    let top = area.top + (free - heights.reduce((a, b) => a + b, 0) * scale) / 2;
    rows.forEach((row, r) => {
      const height = heights[r] * scale;
      const width = row.reduce((a, b) => a + b, 0) * height + gap * (row.length - 1);
      let left = area.left + (area.width - width) / 2;
      for (const ratio of row) {
        best.push({ left, top, width: ratio * height, height });
        left += ratio * height + gap;
      }
      top += height + gap;
    });
  }
  return best;
}
