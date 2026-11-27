export type {
  CyberSenseService,
  DeepGuardService,
  PrivacyLensService,
  IdentityMonitoringService,
  PrivacyRadarService,
  ThreatIntelligenceService,
  TrustCircleService,
} from "./contracts";

export { mockCyberSenseService } from "./cybersense.service";
export { mockDeepGuardService } from "./deepguard.service";
export {
  mockPrivacyLensService,
  mockPrivacyRadarService,
  mockIdentityMonitoringService,
} from "./privacy.service";
export { mockThreatIntelligenceService } from "./threat-intelligence.service";
export { mockTrustCircleService } from "./trust-circle.service";

/**
 * Service boundary for future backend integration.
 *
 * UI components call the exported mock service objects. To integrate a backend,
 * swap these implementations for HTTP clients that implement the same contracts.
 * Never place private API keys in this client bundle.
 */
export const serviceMode = "mock" as const;
