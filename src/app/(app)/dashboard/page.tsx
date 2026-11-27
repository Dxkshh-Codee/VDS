import type { Metadata } from "next";
import { DashboardView } from "@/features/dashboard/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Digital Doppelgänger demo security overview.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
