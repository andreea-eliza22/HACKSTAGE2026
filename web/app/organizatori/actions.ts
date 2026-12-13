"use server";

import { redirect } from "next/navigation";
import { enter } from "@/lib/server/access";

export async function login(_: string | null, form: FormData): Promise<string | null> {
  if (await enter(String(form.get("password") ?? ""))) redirect("/organizatori");
  await new Promise((resolve) => setTimeout(resolve, 800)); // îngreunează ghicitul
  return "Parola nu e bună. Mai încearcă.";
}
