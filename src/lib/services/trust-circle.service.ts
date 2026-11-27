import { initialTrustedContacts } from "@/data/trust-circle";
import { generateId, sleep } from "@/lib/utils";
import type { TrustCircleService } from "./contracts";

export const mockTrustCircleService: TrustCircleService = {
  async getContacts() {
    await sleep(200);
    return initialTrustedContacts;
  },
  async requestVerification(input) {
    await sleep(500);
    return {
      id: generateId("verification"),
      contactId: "external-demo",
      contactName: input.contactName,
      reason: input.reason,
      channel: input.channel,
      status: "pending",
      requestedAt: new Date().toISOString(),
    };
  },
};
