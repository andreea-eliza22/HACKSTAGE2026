"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DotSymbol } from "@/components/scena/DotSymbol";
import { StepScreen } from "@/components/StepScreen";
import { classifyMedia } from "@/lib/api";
import { useSessionStore } from "@/lib/session";
import type { MediaItem } from "@/types/wrapped";

export default function UploadPage() {
  const router = useRouter();
  const { uploadedPhotos, setUploadedPhotos } = useSessionStore();
  const [photos, setPhotos] = useState<MediaItem[]>(uploadedPhotos);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    setLoading(true);
    try {
      const classified = await classifyMedia(files);
      const merged = [...photos, ...classified];
      setPhotos(merged);
      setUploadedPhotos(merged);
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    setUploadedPhotos(photos);
    router.push("/wrapped");
  };

  return (
    <StepScreen
      step={4}
      title="Adaugă pozele tale"
      intro="Alege 2–5 poze sau clipuri din galerie. Poți continua și fără."
      footer={
        <div className="flex gap-3">
          <button onClick={() => router.back()} className="btn-quiet">
            Înapoi
          </button>
          <button onClick={handleFinish} disabled={loading} className="flex-1 btn-main">
            Vezi Wrapped →
          </button>
        </div>
      }
    >
      <label
        className={`flex cursor-pointer flex-col items-center gap-4 rounded-3xl border-2 border-hartie/40 bg-noapte px-6 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-verde ${
          photos.length > 0 ? "py-5" : "py-12"
        }`}
      >
        <DotSymbol name="camera" className={`text-verde ${photos.length > 0 ? "w-12" : "w-24"}`} />
        <span role="status" className="text-xl font-bold">
          {loading ? "Ne uităm la poze…" : photos.length > 0 ? "Mai adaugă" : "Alege poze sau clipuri"}
        </span>
        <input
          type="file"
          accept="image/*,video/*"
          multiple
          disabled={loading}
          onChange={handleUpload}
          className="sr-only"
        />
      </label>

      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-3 gap-2.5">
          {photos.map((p, i) => (
            <li key={p.id} className="aspect-square overflow-hidden rounded-2xl bg-hartie/10">
              {p.kind === "video" ? (
                <video src={p.src} className="h-full w-full object-cover" muted />
              ) : (
                <img src={p.src} alt={`Poza ta ${i + 1}`} className="h-full w-full object-cover" />
              )}
            </li>
          ))}
        </ul>
      )}
    </StepScreen>
  );
}
