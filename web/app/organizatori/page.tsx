// Panoul organizatorilor: doar cifre adunate, niciodată un om anume.
import type { Metadata } from "next";
import { hasPassword, isOrganizer } from "@/lib/server/access";
import { getDashboard, hasDatabase } from "@/lib/server/db";
import { Dashboard } from "./Dashboard";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "CROWDR – Organizatori", robots: { index: false } };

export default async function OrganizersPage() {
  if (!(await isOrganizer())) return <LoginForm ready={hasPassword()} />;
  const data = hasDatabase()
    ? await getDashboard().catch((e) => {
        console.error("Panoul nu a putut citi baza de date:", e instanceof Error ? e.message : e);
        return null;
      })
    : null;
  return <Dashboard initial={data} />;
}
