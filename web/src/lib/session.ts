// Proprietar: P2. Starea dintre ecrane. Punct de plecare: extinde-l după nevoie.
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { MediaItem, MediaMatch } from "@/types/wrapped";

export type Session = {
  nickname: string;
  consent: { faceSearch: boolean; personalMedia: boolean };
  matches: MediaMatch[]; // ce a rămas bifat după selfie
  favorites: string[]; // id-uri din lineup.json
  personal: MediaItem[];
};

export const emptySession: Session = {
  nickname: "",
  consent: { faceSearch: false, personalMedia: false },
  matches: [],
  favorites: [],
  personal: [],
};

type SessionStore = Session & {
  update: (patch: Partial<Session>) => void;
  reset: () => void;
};

export const useSession = create<SessionStore>()(
  persist(
    (set) => ({
      ...emptySession,
      update: (patch) => set(patch),
      reset: () => set(emptySession),
    }),
    {
      name: "crowdr-session",
      storage: createJSONStorage(() => sessionStorage),
      // `personal` nu se salvează: URL-urile blob: nu mai merg după reîncărcarea paginii.
      partialize: ({ nickname, consent, matches, favorites }) => ({
        nickname,
        consent,
        matches,
        favorites,
      }),
    },
  ),
);
