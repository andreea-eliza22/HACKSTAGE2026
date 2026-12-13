"use client";

import { useActionState } from "react";
import { DotField } from "@/components/scena/DotField";
import { login } from "./actions";

export function LoginForm({ ready }: { ready: boolean }) {
  const [error, submit, pending] = useActionState(login, null);

  return (
    <main className="relative isolate flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <DotField light={0.6} />
      <div data-calm className="w-full max-w-md">
        <h1 className="font-display text-[3.2rem] leading-[1.2] uppercase">Pentru organizatori</h1>
        {ready ? (
          <form action={submit} className="mt-6 space-y-3">
            <label className="block">
              <span className="font-semibold">Parola</span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
                className="mt-2 block h-15 w-full rounded-2xl border-2 border-hartie/40 bg-noapte px-6 text-center text-xl font-bold focus:border-verde focus:outline-none"
              />
            </label>
            <button type="submit" disabled={pending} className="w-full btn-main">
              {pending ? "Verificăm…" : "Intră"}
            </button>
            {error && (
              <p role="alert" className="font-bold text-rosu">
                {error}
              </p>
            )}
          </form>
        ) : (
          <p className="mt-4 text-lg">Panoul nu e deschis încă: lipsește parola din setările site-ului.</p>
        )}
      </div>
    </main>
  );
}
