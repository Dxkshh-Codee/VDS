import type { Metadata } from "next";
import { TrustCircleView } from "@/features/trust-circle/trust-circle-view";

export const metadata: Metadata = {
  title: "Trust Circle",
  description:
    "A guided demonstration workflow for verifying unusual requests with people you trust.",
};

export default function TrustCirclePage() {
  return <TrustCircleView />;
}
