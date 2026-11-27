import type { Metadata } from "next";
import { PrivacyRadarView } from "@/features/privacy-radar/privacy-radar-view";

export const metadata: Metadata = {
  title: "Privacy Radar",
  description: "Find and locally redact sensitive regions in images before sharing.",
};

export default function PrivacyRadarPage() {
  return <PrivacyRadarView />;
}
