// CONTRACTUL COMUN. Îl folosesc toți trei; se schimbă doar după ce toată echipa spune „ok”.

export type MediaItem = {
  id: string;
  kind: "photo" | "video";
  src: string; // URL public sau blob: din browser
  source: "archive" | "personal";
  takenAt?: string; // ISO, din metadate
  stage?: string; // scena, pentru arhivă
  startSec?: number; // pentru clipuri: de unde începe momentul
  endSec?: number;
  category?: "stage" | "food" | "friends" | "selfie" | "other";
  quality?: number; // 0..1
  faces?: number; // câte fețe s-au găsit; două sau mai multe = categoria "friends"
};

export type MediaMatch = MediaItem & { score: number };

export type ZoneStat = {
  zoneId: string;
  name: string;
  kind: "stage" | "food" | "bar" | "chill" | "other";
  minutes: number;
};

export type WrappedStats = {
  festivalName: string;
  daysAttended: number;
  zones: ZoneStat[]; // sortate descrescător după minute
  setsAttended: { artist: string; stage: string; minutes: number }[];
  favoriteArtistMinutes: number;
  topGenre: string;
  kmWalked?: number; // SHOULD, din traseul simulat
  groupPhotos: number; // pozele proprii din categoria "friends" (2+ fețe)
  archiveMatches: number;
  simulated: boolean; // true cât timp traseul e simulat
};

// Cheile din WrappedTexts.captions. Aceeași listă e în ai-service/app/texts.py.
export const SLIDE_IDS = [
  "intro",
  "found",
  "mainStage",
  "foodCourt",
  "moments",
  "friends",
  "persona",
  "outro",
] as const;
export type SlideId = (typeof SLIDE_IDS)[number];

export type WrappedTexts = {
  persona: { artist: string; reason: string };
  captions: Record<string, string>; // cheie = id-ul slide-ului (SLIDE_IDS)
};

export type WrappedData = {
  user: { nickname: string };
  stats: WrappedStats;
  texts: WrappedTexts;
  media: { archive: MediaMatch[]; personal: MediaItem[] };
  favorites: string[]; // id-uri din lineup.json
};
