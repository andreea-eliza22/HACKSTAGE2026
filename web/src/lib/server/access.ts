// Intrarea organizatorilor: o parolă, ținută doar în ORGANIZER_PASSWORD, pe server.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "crowdr-organizator";
const HOURS = 12;

const sign = (password: string) => createHmac("sha256", password).update("crowdr-organizator").digest();

/** Fără parolă setată, panoul rămâne închis pentru toți. */
export const hasPassword = () => !!process.env.ORGANIZER_PASSWORD;

export async function isOrganizer(): Promise<boolean> {
  const password = process.env.ORGANIZER_PASSWORD;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!password || !value) return false;
  const given = Buffer.from(value, "hex");
  const expected = sign(password);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Pune cookie-ul dacă parola e bună. Comparăm semnăturile, deci timpul nu spune cât s-a potrivit. */
export async function enter(attempt: string): Promise<boolean> {
  const password = process.env.ORGANIZER_PASSWORD;
  if (!password || !timingSafeEqual(sign(attempt), sign(password))) return false;
  (await cookies()).set(COOKIE, sign(password).toString("hex"), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: HOURS * 3600,
    path: "/",
  });
  return true;
}
