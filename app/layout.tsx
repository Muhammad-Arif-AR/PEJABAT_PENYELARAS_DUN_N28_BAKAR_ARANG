import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Klip Melayu", template: "%s · Klip Melayu" },
  description: "Video panjang jadi klip pendek berkapsyen Bahasa Melayu yang tepat.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <body>{children}</body>
    </html>
  );
}
