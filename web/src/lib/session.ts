import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { MediaItem, MediaMatch } from "@/types/wrapped";

export interface UserSession {
  nickname: string;
  consentFace: boolean;
  consentData: boolean;
  consentStats: boolean; // opțional: pașii și statisticile ajung la organizatori, fără nume
  visitId: string; // aleator, nou la fiecare acord; nu spune cine e omul
  selfiePreviewUrl: string | null;
  foundPhotos: MediaMatch[]; // ce a găsit căutarea după selfie
  matchedPhotos: MediaMatch[]; // ce a confirmat omul; doar astea ajung în Wrapped
  uploadedPhotos: MediaItem[];
}

interface SessionStore extends UserSession {
  setNickname: (nickname: string) => void;
  setConsent: (consentFace: boolean, consentData: boolean, consentStats: boolean) => void;
  setSelfieResult: (previewUrl: string, foundPhotos: MediaMatch[]) => void;
  confirmPhotos: (photos: MediaMatch[]) => void;
  setUploadedPhotos: (photos: MediaItem[]) => void;
  reset: () => void;
}

const initialState: UserSession = {
  nickname: "",
  consentFace: false,
  consentData: false,
  consentStats: false,
  visitId: "",
  selfiePreviewUrl: null,
  foundPhotos: [],
  matchedPhotos: [],
  uploadedPhotos: [],
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set) => ({
      ...initialState,
      setNickname: (nickname) => set({ nickname }),
      setConsent: (consentFace, consentData, consentStats) =>
        set({ consentFace, consentData, consentStats, visitId: crypto.randomUUID() }),
      setSelfieResult: (selfiePreviewUrl, foundPhotos) =>
        set({ selfiePreviewUrl, foundPhotos, matchedPhotos: [] }),
      confirmPhotos: (matchedPhotos) => set({ matchedPhotos }),
      setUploadedPhotos: (uploadedPhotos) => set({ uploadedPhotos }),
      reset: () => set(initialState),
    }),
    {
      name: "crowdr-session",
      storage: createJSONStorage(() => sessionStorage),
      // Selfie-ul și pozele proprii nu se salvează: URL-urile blob: nu mai merg după reîncărcare.
      partialize: ({ nickname, consentFace, consentData, consentStats, visitId, foundPhotos, matchedPhotos }) => ({
        nickname,
        consentFace,
        consentData,
        consentStats,
        visitId,
        foundPhotos,
        matchedPhotos,
      }),
    }
  )
);
