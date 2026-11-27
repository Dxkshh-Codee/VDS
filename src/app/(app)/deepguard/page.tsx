import type { Metadata } from "next";
import { DeepGuardView } from "@/features/deepguard/deepguard-view";

export const metadata: Metadata = {
  title: "DeepGuard",
  description: "Explore deepfake awareness and independent media verification guidance.",
};

export default function DeepGuardPage() {
  return <DeepGuardView />;
}
