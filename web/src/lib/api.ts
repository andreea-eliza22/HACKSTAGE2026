// Proprietar: P1. Singurul loc din site care vorbește cu serviciul AI.
// Ceilalți importă funcțiile de aici; nimeni altcineva nu scrie fetch către serviciu.
import exifr from "exifr";
import { fallbackTexts } from "@/lib/fallbackTexts";
import { findZone } from "@/lib/stats/zones";
import * as mock from "@/mocks/api.mock";
import type { MediaItem, MediaMatch, WrappedStats, WrappedTexts } from "@/types/wrapped";

const AI_URL = (process.env.NEXT_PUBLIC_AI_URL ?? "").replace(/\/+$/, "");
/** Date de probă, dacă NEXT_PUBLIC_USE_MOCKS nu e explicit "false". */
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

const MAX_FILES_PER_CALL = 20;
// Un server gratuit care „doarme” poate avea nevoie de aproape un minut ca să pornească.
const TIMEOUT_MS = 90_000;
const TEXTS_TIMEOUT_MS = 12_000;
const MAX_PHOTOS_FOR_AZURE = 15;
const THEMES_TIMEOUT_MS = 18_000;

const MESSAGES = {
  no_face: "Nu am găsit nicio față în poză. Încearcă într-un loc mai luminat.",
  multiple_faces: "Sunt mai multe fețe în poză. Fă un selfie doar cu tine.",
  bad_image: "Nu putem citi poza asta. Încearcă alta.",
  unavailable: "Serviciul nu răspunde acum. Încearcă din nou în câteva secunde.",
};
export type ApiErrorCode = keyof typeof MESSAGES;

/** `message` e gata de afișat omului. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  constructor(code: ApiErrorCode) {
    super(MESSAGES[code]);
    this.name = "ApiError";
    this.code = code;
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  if (!AI_URL) {
    console.error("Lipsește NEXT_PUBLIC_AI_URL (vezi web/.env.example).");
    throw new ApiError("unavailable");
  }
  let res: Response;
  try {
    res = await fetch(`${AI_URL}${path}`, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new ApiError("unavailable");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const code = body?.detail?.code;
    throw new ApiError(
      typeof code === "string" && code in MESSAGES ? (code as ApiErrorCode) : "unavailable",
    );
  }
  return res.json();
}

/** Micșorează poza în browser. Trecerea prin canvas șterge și metadatele (inclusiv GPS-ul). */
async function shrink(file: Blob, maxSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new ApiError("bad_image");
  });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new ApiError("bad_image"))), "image/jpeg", 0.88),
  );
}

/** Ora și zona, din metadatele pozei. Se citesc în browser; coordonatele nu pleacă de pe telefon. */
async function readPlace(file: File): Promise<Pick<MediaItem, "takenAt" | "stage">> {
  const [exif, gps] = await Promise.all([
    exifr.parse(file, ["DateTimeOriginal"]).catch(() => null),
    exifr.gps(file).catch(() => null),
  ]);
  const date = exif?.DateTimeOriginal;
  if (!(date instanceof Date)) return { takenAt: new Date(file.lastModified).toISOString() };
  return {
    takenAt: date.toISOString(),
    stage: gps ? findZone({ lat: gps.latitude, lng: gps.longitude }) : undefined,
  };
}

export type ArchiveInfo = { photos: number; videos: number; indexedFaces: number };

/**
 * Pentru „Căutăm prin 214 poze și 12 clipuri…”.
 * Apelată pe ecranul de start, trezește și serverul înainte să fie nevoie de el.
 */
export async function getArchiveInfo(): Promise<ArchiveInfo> {
  if (USE_MOCKS) return mock.getArchiveInfo();
  const h = await call<{ photos: number; videos: number; indexed_faces: number }>("/health");
  return { photos: h.photos, videos: h.videos, indexedFaces: h.indexed_faces };
}

/** Selfie → pozele și momentele din clipuri în care apare omul, cele mai sigure primele. */
export async function matchSelfie(file: File): Promise<MediaMatch[]> {
  if (USE_MOCKS) return mock.matchSelfie();
  const form = new FormData();
  form.append("file", await shrink(file, 1280), "selfie.jpg");
  const { matches } = await call<{ matches: MediaMatch[] }>("/match", {
    method: "POST",
    body: form,
  });
  return matches;
}

/** Temele pozelor fără nicio față, de la modelul din Azure. Dacă nu răspunde, rămân "other". */
async function readThemes(photos: { item: MediaItem; blob: Blob }[]): Promise<void> {
  for (let i = 0; i < photos.length; i += MAX_PHOTOS_FOR_AZURE) {
    const batch = photos.slice(i, i + MAX_PHOTOS_FOR_AZURE);
    try {
      const images = await Promise.all(batch.map(async ({ blob }) => toDataUrl(await shrink(blob, 512))));
      const res = await fetch("/api/poze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(images),
        signal: AbortSignal.timeout(THEMES_TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`/api/poze: ${res.status}`);
      const themes: NonNullable<MediaItem["category"]>[] = await res.json();
      batch.forEach(({ item }, n) => (item.category = themes[n] ?? "other"));
    } catch (e) {
      console.warn("Azure nu a sortat pozele", e);
    }
  }
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

type ClassifiedItem = {
  name: string;
  category: NonNullable<MediaItem["category"]>;
  quality: number;
  faces: number;
};

/**
 * Pozele și clipurile omului → MediaItem[], în ordinea în care au fost făcute.
 * `src` e un URL blob: din browser. Clipurile nu pleacă nicăieri și primesc categoria "other".
 * Dacă serviciul nu răspunde, pozele vin înapoi cu "other", ca fluxul să nu se blocheze.
 */
export async function classifyMedia(files: File[]): Promise<MediaItem[]> {
  if (USE_MOCKS) return mock.classifyMedia(files);

  const entries = await Promise.all(
    files.map(async (file) => {
      const item: MediaItem = {
        id: crypto.randomUUID(),
        kind: file.type.startsWith("video/") ? "video" : "photo",
        src: URL.createObjectURL(file),
        source: "personal",
        ...(await readPlace(file)),
        category: "other",
      };
      return { file, item };
    }),
  );
  const byId = new Map(entries.map(({ item }) => [item.id, item]));

  // Pe rând, nu în paralel: 15 poze de 12 MP decodate odată pot bloca un telefon.
  const photos: { id: string; blob: Blob }[] = [];
  for (const { file, item } of entries) {
    if (item.kind !== "photo") continue;
    const blob = await shrink(file, 1024).catch(() => null);
    if (blob) photos.push({ id: item.id, blob });
  }

  for (let i = 0; i < photos.length; i += MAX_FILES_PER_CALL) {
    const form = new FormData();
    for (const { id, blob } of photos.slice(i, i + MAX_FILES_PER_CALL)) {
      form.append("files", blob, id);
    }
    try {
      const { items } = await call<{ items: ClassifiedItem[] }>("/classify", {
        method: "POST",
        body: form,
      });
      for (const { name, category, quality, faces } of items) {
        const item = byId.get(name);
        if (item) Object.assign(item, { category, quality, faces });
      }
    } catch (e) {
      console.warn("/classify nu a răspuns, pozele rămân fără temă", e);
    }
  }

  // Doar pozele în care serviciul nostru nu a găsit nicio față pleacă mai departe, la Azure.
  await readThemes(
    photos
      .map(({ id, blob }) => ({ item: byId.get(id)!, blob }))
      .filter(({ item }) => item.faces === 0 && item.category === "other"),
  );

  return [...byId.values()].sort((a, b) => (a.takenAt ?? "").localeCompare(b.takenAt ?? ""));
}

/** Textele amuzante, alese de modelul din Azure. Nu aruncă niciodată: ce lipsește alegem noi. */
export async function generateTexts(stats: WrappedStats): Promise<WrappedTexts> {
  const fallback = fallbackTexts(stats);
  if (USE_MOCKS) return fallback;
  try {
    const res = await fetch("/api/texte", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(stats),
      signal: AbortSignal.timeout(TEXTS_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`/api/texte: ${res.status}`);
    const { reason, ...captions }: Record<string, string> = await res.json();
    return {
      persona: { ...fallback.persona, reason: reason ?? fallback.persona.reason },
      captions: { ...fallback.captions, ...captions },
    };
  } catch (e) {
    console.warn("Azure nu a răspuns, alegem noi textele", e);
    return fallback;
  }
}
