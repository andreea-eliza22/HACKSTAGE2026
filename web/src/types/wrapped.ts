// CONTRACTUL COMUN. Îl folosesc toți trei; se schimbă doar după ce toată echipa spune „ok”.

export type MediaItem = {
  id: string;
  kind: "photo" | "video";
  src: string; // URL public sau blob: din browser
  source: "archive" | "personal";
  takenAt?: string; // ISO, din metadate
  stage?: string; // zona în care a fost făcută: din arhivă sau din GPS-ul pozei
  startSec?: number; // pentru clipuri: de unde începe momentul
  endSec?: number;
  category?: "stage" | "food" | "friends" | "selfie" | "other";
  quality?: number; // 0..1
  faces?: number; // câte fețe s-au găsit; două sau mai multe = categoria "friends"
};

export type MediaMatch = MediaItem & {
  score: number;
  sure?: boolean; // false = „Ești tu?”: seamănă, dar hotărăște omul
};

/**
 * De unde știm că omul a fost la un concert:
 * - measured: destule puncte GPS, pe cea mai mare parte a concertului
 * - estimated: puncte rare; minutele sunt aproximative
 * - confirmed: doar o poză; știm că a fost, nu și cât a stat (`minutes` e 0)
 */
export type Basis = "measured" | "estimated" | "confirmed";

export type AttendedSet = { artist: string; stage: string; minutes: number; basis: Basis };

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
  setsAttended: AttendedSet[]; // cele mai lungi primele, apoi cele dovedite doar cu poze
  favoriteArtist?: AttendedSet & { song: string }; // calculat, nu ales; lipsește fără niciun concert
  topGenre?: string;
  metersWalked?: number; // cel puțin atât, din punctele GPS
  timeline?: { quarter: number; zoneId: string }[]; // unde era în fiecare sfert de oră (lib/quarters.ts)
  coveragePct: number; // cât din timpul înregistrat știm unde a fost omul
  groupPhotos: number; // pozele proprii din categoria "friends" (2+ fețe)
  archiveMatches: number;
  simulated: boolean; // true cât timp traseul e simulat
};

// Cheile din WrappedTexts.captions. Aceeași listă e în ai-service/app/texts.py.
export const SLIDE_IDS = [
  "intro",
  "found",
  "mainStage",
  "persona",
  "moments",
  "friends",
  "foodCourt",
  "soundtrack",
  "outro",
] as const;
export type SlideId = (typeof SLIDE_IDS)[number];

export type WrappedTexts = {
  persona: { artist: string; reason: string }; // artistul preferat și de ce; gol fără niciun concert
  captions: Record<string, string>; // cheie = id-ul slide-ului (SLIDE_IDS)
};

export type WrappedData = {
  user: { nickname: string };
  stats: WrappedStats;
  texts: WrappedTexts;
  media: { archive: MediaMatch[]; personal: MediaItem[] };
};
