import type {
  CyberSenseInput,
  CyberSenseResult,
  DeepGuardResult,
  FictionalApp,
  MediaKind,
  MonitoredProfile,
  ImpersonationMatch,
  PermissionDefinition,
  SensitiveDetection,
  ThreatIndicator,
  TrustedContact,
  VerificationChannel,
  VerificationRecord,
} from "@/types";

export interface CyberSenseService {
  analyze(input: CyberSenseInput): Promise<CyberSenseResult>;
}

export interface DeepGuardService {
  analyze(input: {
    fileName: string;
    mediaKind: MediaKind;
    fileSize?: number;
  }): Promise<DeepGuardResult>;
}

export interface PrivacyLensService {
  getApps(): Promise<FictionalApp[]>;
  getPermissionDefinitions(): Promise<PermissionDefinition[]>;
}

export interface IdentityMonitoringService {
  getDemoMatches(profile: MonitoredProfile): Promise<ImpersonationMatch[]>;
  getReportingGuide(platform: string): Promise<string[]>;
}

export interface PrivacyRadarService {
  analyze(fileName: string, source: "sample" | "upload"): Promise<SensitiveDetection[]>;
}

export interface ThreatIntelligenceService {
  getIndicators(): Promise<ThreatIndicator[]>;
  submitIndicator(
    indicator: Pick<
      ThreatIndicator,
      "domain" | "category" | "description" | "status"
    >,
  ): Promise<ThreatIndicator>;
}

export interface TrustCircleService {
  getContacts(): Promise<TrustedContact[]>;
  requestVerification(input: {
    contactName: string;
    reason: string;
    channel: VerificationChannel;
  }): Promise<VerificationRecord>;
}
