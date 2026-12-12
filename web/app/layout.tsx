import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { InstallBar } from "@/components/InstallBar";
import "./globals.css";

// latin-ext conține diacriticele românești.
const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
});
const body = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "CROWDR – Festival Wrapped",
  description: "Festivalul tău, într-un singur video.",
  // iPhone nu citește tot din manifest.ts.
  appleWebApp: { title: "CROWDR", statusBarStyle: "black-translucent" },
};

// "cover": aplicația ocupă tot ecranul; globals.css ține conținutul departe de cameră și de margini.
export const viewport: Viewport = { themeColor: "#0B0A12", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" className={`${display.variable} ${body.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <InstallBar />
        {children}
      </body>
    </html>
  );
}
