import type { Metadata } from "next";
import { PrivacyLensView } from "@/features/privacylens/privacylens-view";

export const metadata: Metadata = {
  title: "PrivacyLens",
  description: "Learn how application permissions work with a fictional privacy catalog.",
};

export default function PrivacyLensPage() {
  return <PrivacyLensView />;
}
