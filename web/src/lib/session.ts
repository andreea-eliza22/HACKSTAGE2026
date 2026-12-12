import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface MatchedPhoto {
  id: string;
  url: string;
  stage?: string;
  timestamp?: string;
  score?: number;
}

export interface UploadedPhoto {
  id: string;
  url: string;
  category?: string;
}

export interface UserSession {
  nickname: string;
  consentFace: boolean;
  consentData: boolean;
  selfiePreviewUrl: string | null;
  matchedPhotos: MatchedPhoto[];
  favoriteArtistIds: string[];
  uploadedPhotos: UploadedPhoto[];
}

interface SessionStore extends UserSession {
  setNickname: (nickname: string) => void;
  setConsent: (consentFace: boolean, consentData: boolean) => void;
  setSelfieResult: (previewUrl: string, matches: MatchedPhoto[]) => void;
  toggleFavoriteArtist: (artistId: string) => void;
  setUploadedPhotos: (photos: UploadedPhoto[]) => void;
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
      name: "hackstage-session",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);