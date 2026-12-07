import type { Metadata } from "next";
import { Stub } from "@/components/stub";
export const metadata: Metadata = { title: "Tetapan" };
export default function SettingsPage() {
  return <Stub title="Tetapan" screen="S12" body="Profil, bahasa antara muka, ejaan kapsyen (baku atau ikut sebutan) dan padam akaun." />;
}
