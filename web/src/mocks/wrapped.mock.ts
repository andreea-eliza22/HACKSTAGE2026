// Proprietar: P3. Un WrappedData complet, ca slide-urile să poată fi lucrate fără restul aplicației.
import { fallbackTexts } from "@/lib/fallbackTexts";
import { mockMatches, mockPersonal } from "@/mocks/api.mock";
import type { WrappedData, WrappedStats } from "@/types/wrapped";

export const mockStats: WrappedStats = {
  festivalName: "HACKSTAGE",
  daysAttended: 1,
  zones: [
    { zoneId: "main", name: "Main Stage", kind: "stage", minutes: 160 },
    { zoneId: "code", name: "Zona de cod", kind: "other", minutes: 145 },
    { zoneId: "food", name: "Food Court", kind: "food", minutes: 47 },
    { zoneId: "chill", name: "Chill", kind: "chill", minutes: 25 },
  ],
  setsAttended: [
    { artist: "Deschiderea", stage: "main", minutes: 30 },
    { artist: "Ora de cod", stage: "main", minutes: 85 },
    { artist: "Pizza Break", stage: "food", minutes: 47 },
  ],
  favoriteArtistMinutes: 77,
  topGenre: "tech house",
  kmWalked: 3.4,
  groupPhotos: 1,
  archiveMatches: mockMatches.length,
  simulated: true,
};

export const mockWrapped: WrappedData = {
  user: { nickname: "Alex" },
  stats: mockStats,
  texts: fallbackTexts(mockStats),
  media: { archive: mockMatches, personal: mockPersonal },
  favorites: ["deschiderea", "pizza-break"],
};
