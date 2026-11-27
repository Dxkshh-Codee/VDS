import type { Metadata } from "next";
import { CyberSenseView } from "@/features/cybersense/cybersense-view";

export const metadata: Metadata = {
  title: "CyberSense",
  description: "Analyze suspicious messages, emails, links, and screenshots with a simulated local demo.",
};

export default function CyberSensePage() {
  return <CyberSenseView />;
}
