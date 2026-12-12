import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { MediaItem, MediaMatch } from "@/types/wrapped";

export interface UserSession {
  nickname: string;
  consentFace: boolean;
  consentData: boolean;
  selfiePreviewUrl: string | null;
  matchedPhotos: MediaMatch[];
  favoriteArtistIds: string[];
  uploadedPhotos: MediaItem[];
}

interface SessionStore extends UserSession {
  setNickname: (nickname: string) => void;
  setConsent: (consentFace: boolean, consentData: boolean) => void;
  setSelfieResult: (previewUrl: string, matches: MediaMatch[]) => void;
  toggleFavoriteArtist: (artistId: string) => void;
  setUploadedPhotos: (photos: MediaItem[]) => void;
  reset: () => void;
}

const initialState: UserSession = {
  nickname: "",
  consentFace: false,
  consentData: false,
  selfiePreviewUrl: null,
  matchedPhotos: [],
  favoriteArtistIds: [],
  uploadedPhotos: [],
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      ...initialState,
      setNickname: (nickname) => set({ nickname }),
      setConsent: (consentFace, consentData) => set({ consentFace, consentData }),
      setSelfieResult: (selfiePreviewUrl, matchedPhotos) =>
        set({ selfiePreviewUrl, matchedPhotos }),
      toggleFavoriteArtist: (artistId) =>
        set((state) => ({
          favoriteArtistIds: state.favoriteArtistIds.includes(artistId)
            ? state.favoriteArtistIds.filter((id) => id !== artistId)
            : [...state.favoriteArtistIds, artistId],
        })),
      setUploadedPhotos: (uploadedPhotos) => set({ uploadedPhotos }),
      reset: () => set(initialState),
    }),
    {
      name: "crowdr-session",
      storage: createJSONStorage(() => sessionStorage),
      // Selfie-ul și pozele proprii nu se salvează: URL-urile blob: nu mai merg după reîncărcare.
      partialize: ({ nickname, consentFace, consentData, matchedPhotos, favoriteArtistIds }) => ({
        nickname,
        consentFace,
        consentData,
        matchedPhotos,
        favoriteArtistIds,
      }),
    }
  )
);
