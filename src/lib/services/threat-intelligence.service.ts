import { initialThreatIndicators } from "@/data/immune-system";
import { generateId, sleep } from "@/lib/utils";
import type { ThreatIndicator } from "@/types";
import type { ThreatIntelligenceService } from "./contracts";

export const mockThreatIntelligenceService: ThreatIntelligenceService = {
  async getIndicators() {
    await sleep(250);
    return initialThreatIndicators;
  },
  async submitIndicator(input) {
    await sleep(900);
    return {
      id: generateId("threat"),
      domain: input.domain,
      category: input.category,
      description: input.description,
      status: input.status,
      firstReported: new Date().toISOString(),
      reports: 1,
      confidence: 40,
      submittedBy: "Anonymized member",
    } satisfies ThreatIndicator;
  },
};
