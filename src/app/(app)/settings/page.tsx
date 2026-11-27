import type { Metadata } from "next";
import { SettingsView } from "@/features/settings/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Manage your Digital Doppelgänger demo profile, appearance, preferences, and local data.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
