import type { Metadata } from "next";
import { IdentityView } from "@/features/identity/identity-view";

export const metadata: Metadata = {
  title: "Identity Monitoring",
  description: "Monitor public identities and review fictional impersonation similarity matches.",
};

export default function IdentityPage() {
  return <IdentityView />;
}
