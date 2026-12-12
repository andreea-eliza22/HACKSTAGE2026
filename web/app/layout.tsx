import type { Metadata, Viewport } from "next";
import { Anton, Geist } from "next/font/google";
import "./globals.css";

// latin-ext conține diacriticele românești.
const display = Anton({
  weight: "400",
  variable: "--font-anton",
  subsets: ["latin", "latin-ext"],
});

const body = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "AFTERGLOW – Beach, Please!",
  description: "Amintirea ta de la Beach, Please!, într-un singur story.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AFTERGLOW",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" className={`${display.variable} ${body.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col bg-[#050505] font-[family-name:var(--font-geist)] text-white">
        {children}
      </body>
    </html>
  );
}
