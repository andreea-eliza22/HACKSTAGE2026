"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSessionStore, type UploadedPhoto } from "@/lib/session";

export default function UploadPage() {
  const router = useRouter();
  const { uploadedPhotos, setUploadedPhotos } = useSessionStore();
  const [photos, setPhotos] = useState<UploadedPhoto[]>(uploadedPhotos);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const next: UploadedPhoto[] = files.map((file, idx) => ({
      id: `up-${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
      category: "crowd",
    }));

    const merged = [...photos, ...next];
    setPhotos(merged);
    setUploadedPhotos(merged);
  };

  const handleFinish = () => {
    setUploadedPhotos(photos);
    router.push("/wrapped");
  };

  return (
    <main className="min-h-dvh bg-[#0B0A12] text-[#F5F1EA] flex flex-col justify-between px-6 py-8 max-w-md mx-auto">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#FFB23F] mb-2">
          Pasul 4 din 4
        </p>
        <h1 className="text-3xl font-bold">Adaugă pozele tale</h1>
        <p className="mt-2 text-sm text-[#F5F1EA]/70">
          Opțional: încarcă 2–5 poze din galeria telefonului ca să apară în recap.
        </p>

        <label className="mt-6 block w-full p-6 rounded-2xl border-2 border-dashed border-white/20 bg-white/5 text-center cursor-pointer active:scale-[0.99] transition">
          <span className="text-3xl block mb-1">🖼️</span>
          <span className="text-sm font-semibold">
            Alege poze din galerie
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            className="hidden"
          />
        </label>

        {photos.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {photos.map((p) => (
              <img
                key={p.id}
                src={p.url}
                alt="Uploaded"
                className="w-full aspect-square object-cover rounded-xl"
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-6">
        <button
          onClick={() => router.back()}
          className="px-5 py-4 rounded-2xl bg-white/10 text-sm font-semibold"
        >
          Înapoi
        </button>
        <button
          onClick={handleFinish}
          className="flex-1 py-4 rounded-2xl font-bold text-base bg-gradient-to-r from-[#FF5A36] to-[#FF3D8B] active:scale-[0.98] transition"
        >
          Generează Wrapped ✨
        </button>
      </div>
    </main>
  );
}
