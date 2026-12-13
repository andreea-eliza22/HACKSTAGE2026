import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { InstallBar } from "@/components/InstallBar";
import "./globals.css";

// latin-ext conține diacriticele românești.
const body = Geist({ variable: "--font-geist", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "CROWDR – Festival Wrapped",
  description: "Festivalul tău, într-un singur video.",
  // iPhone nu citește tot din manifest.ts.
  appleWebApp: { title: "CROWDR", statusBarStyle: "black-translucent" },
};

// "cover": aplicația ocupă tot ecranul; globals.css ține conținutul departe de cameră și de margini.
export const viewport: Viewport = { themeColor: "#050505", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" className={`${body.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <InstallBar />
        {children}
      </body>
    </html>
  );
}
