import type { Metadata } from "next";
import { ImmuneSystemView } from "@/features/immune-system/immune-system-view";

export const metadata: Metadata = {
  title: "Digital Immune System",
  description: "Explore a privacy-preserving community threat intelligence demonstration.",
};

export default function ImmuneSystemPage() {
  return <ImmuneSystemView />;
}
