import { fictionalApps, permissionDefinitions } from "@/data/privacylens";
import { demoDetections } from "@/data/privacy-radar";
import type { SensitiveDetection } from "@/types";
import { sleep } from "@/lib/utils";
import type {
  IdentityMonitoringService,
  PrivacyLensService,
  PrivacyRadarService,
} from "./contracts";

export const mockPrivacyLensService: PrivacyLensService = {
  async getApps() {
    await sleep(250);
    return fictionalApps;
  },
  async getPermissionDefinitions() {
    await sleep(100);
    return permissionDefinitions;
  },
};

export const mockPrivacyRadarService: PrivacyRadarService = {
  async analyze(_fileName, source): Promise<SensitiveDetection[]> {
    await sleep(1800);
    if (source === "sample") return demoDetections;
    return demoDetections;
  },
};

export const mockIdentityMonitoringService: IdentityMonitoringService = {
  async getDemoMatches() {
    await sleep(400);
    return [];
  },
  async getReportingGuide(platform) {
    await sleep(200);
    return [
      `Open the profile on ${platform} and use the report option.`,
      "Choose the impersonation category and follow the prompts.",
      "Keep a record of the profile URL and any contact.",
    ];
  },
};
