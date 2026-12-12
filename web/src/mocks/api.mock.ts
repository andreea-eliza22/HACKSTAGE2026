// Proprietar: P1. Ce întoarce api.ts cât timp NEXT_PUBLIC_USE_MOCKS nu e "false".
// staticFile: aceeași poză se găsește și pe site, și în Remotion Studio.
import { staticFile } from "remotion";
import type { MediaItem, MediaMatch } from "@/types/wrapped";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const archivePhoto = { kind: "photo", source: "archive" } as const;
export const mockMatches: MediaMatch[] = [
  { ...archivePhoto, id: "a1", src: staticFile("mock/scena.svg"), stage: "main", takenAt: "2026-12-12T10:05:00+02:00", score: 0.71 },
  { ...archivePhoto, id: "a2", src: staticFile("mock/multime.svg"), stage: "main", takenAt: "2026-12-12T11:40:00+02:00", score: 0.66 },
  { ...archivePhoto, id: "a3", src: staticFile("mock/prieteni.svg"), stage: "chill", takenAt: "2026-12-12T13:20:00+02:00", score: 0.58 },
  { ...archivePhoto, id: "a4", src: staticFile("mock/noapte.svg"), stage: "main", takenAt: "2026-12-12T19:10:00+02:00", score: 0.4, sure: false },
];

const ownPhoto = { kind: "photo", source: "personal" } as const;
export const mockPersonal: MediaItem[] = [
  { ...ownPhoto, id: "p1", src: staticFile("mock/mancare.svg"), category: "food", quality: 0.9, faces: 0, takenAt: "2026-12-12T13:05:00+02:00" },
  { ...ownPhoto, id: "p2", src: staticFile("mock/prieteni.svg"), category: "friends", quality: 0.8, faces: 4, takenAt: "2026-12-12T14:30:00+02:00" },
  { ...ownPhoto, id: "p3", src: staticFile("mock/selfie.svg"), category: "selfie", quality: 0.7, faces: 1, takenAt: "2026-12-12T18:45:00+02:00" },
];

export async function getArchiveInfo() {
  return { photos: 214, videos: 12, indexedFaces: 1840 };
}

export async function matchSelfie(): Promise<MediaMatch[]> {
  await wait(1500);
  return mockMatches;
}

const samples = [
  { category: "food", faces: 0, quality: 0.9 },
  { category: "friends", faces: 4, quality: 0.8 },
  { category: "selfie", faces: 1, quality: 0.2 }, // una neclară, ca să se vadă marcajul
  { category: "stage", faces: 0, quality: 0.7 },
] as const;

export async function classifyMedia(files: File[]): Promise<MediaItem[]> {
  await wait(800);
  return files.map((file, i) => ({
    id: crypto.randomUUID(),
    kind: file.type.startsWith("video/") ? "video" : "photo",
    src: URL.createObjectURL(file),
    source: "personal",
    takenAt: new Date(file.lastModified).toISOString(),
    ...samples[i % samples.length],
  }));
}
