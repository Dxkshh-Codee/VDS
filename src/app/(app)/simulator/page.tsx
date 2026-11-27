import type { Metadata } from "next";
import { SimulatorView } from "@/features/simulator/simulator-view";

export const metadata: Metadata = {
  title: "Cyber Attack Simulator",
  description: "Practice safer cybersecurity decisions in fictional interactive scenarios.",
};

export default function SimulatorPage() {
  return <SimulatorView />;
}
