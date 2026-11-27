export type ThemeMode = "hybrid" | "light" | "dark";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface NavModule {
  id: string;
  title: string;
  shortTitle: string;
  href: string;
  description: string;
  icon: string;
  accent: string;
  group: "overview" | "protect" | "learn";
}

/* ------------------------------- CyberSense ------------------------------- */

export type AnalysisKind = "message" | "email" | "url" | "screenshot";

export interface RiskSignal {
  id: string;
  title: string;
  severity: RiskLevel;
  explanation: string;
  evidence?: string;
}

export interface CyberSenseResult {
  id: string;
  kind: AnalysisKind;
  title: string;
  excerpt: string;
  riskScore: number;
  riskLevel: RiskLevel;
  summary: string;
  signals: RiskSignal[];
  actions: string[];
  analyzedAt: string;
  simulated: true;
}

export interface CyberSenseInput {
  kind: AnalysisKind;
  content: string;
  sender?: string;
  subject?: string;
  fileName?: string;
}

/* -------------------------------- DeepGuard ------------------------------- */

export type MediaKind = "image" | "audio" | "video";

export interface MediaIndicator {
  id: string;
  title: string;
  description: string;
  severity: RiskLevel;
  category: "visual" | "audio" | "metadata" | "context";
}

export interface DeepGuardResult {
  id: string;
  fileName: string;
  mediaKind: MediaKind;
  riskScore: number;
  riskLevel: RiskLevel;
  summary: string;
  indicators: MediaIndicator[];
  recommendations: string[];
  fileFacts: { label: string; value: string }[];
  analyzedAt: string;
  simulated: true;
}

/* ------------------------------- PrivacyLens ------------------------------ */

export type PermissionId =
  | "camera"
  | "microphone"
  | "location"
  | "contacts"
  | "photos"
  | "files"
  | "notifications";

export type PermissionAccess = "allowed" | "limited" | "denied" | "ask";

export interface PermissionState {
  permission: PermissionId;
  access: PermissionAccess;
  necessary: boolean;
  note: string;
}

export interface FictionalApp {
  id: string;
  name: string;
  category: string;
  icon: string;
  color: string;
  lastUsed: string;
  permissions: PermissionState[];
  observation: string;
  suggestedAction: string;
}

export interface PermissionDefinition {
  id: PermissionId;
  name: string;
  icon: string;
  description: string;
  risk: string;
  guidance: string;
}

/* -------------------------------- Identity -------------------------------- */

export type IdentityPlatform =
  | "Instagram"
  | "X"
  | "Facebook"
  | "LinkedIn"
  | "TikTok"
  | "Threads"
  | "Other";

export type MatchConfidence = "low" | "medium" | "high";
export type MatchStatus = "new" | "reviewing" | "dismissed" | "reported";

export interface MonitoredProfile {
  id: string;
  username: string;
  platform: IdentityPlatform;
  profileUrl: string;
  addedAt: string;
  lastCheckedAt: string;
  status: "monitoring" | "paused";
  matches: number;
  referencePhotoName?: string;
}

export interface ImpersonationMatch {
  id: string;
  monitoredProfileId: string;
  platform: IdentityPlatform;
  similarUsername: string;
  profileUrl: string;
  displayName: string;
  confidence: MatchConfidence;
  similarity: number;
  photoSimilarity: number;
  indicators: string[];
  status: MatchStatus;
  detectedAt: string;
  reviewedAt?: string;
}

/* -------------------------------- Simulator ------------------------------- */

export interface SimulatorChoice {
  id: string;
  label: string;
  outcome: string;
  explanation: string;
  correct: boolean;
}

export interface AttackChainStep {
  id: string;
  label: string;
  description: string;
  defensive?: boolean;
}

export interface SimulatorScenario {
  id: string;
  title: string;
  category: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  minutes: number;
  icon: string;
  situation: string;
  prompt: string;
  choices: SimulatorChoice[];
  defense: string;
  chain: AttackChainStep[];
}

export interface SimulatorAnswer {
  scenarioId: string;
  choiceId: string;
  correct: boolean;
  points: number;
  answeredAt: string;
}

/* ------------------------------ Privacy Radar ----------------------------- */

export type DetectionKind =
  | "email"
  | "phone"
  | "address"
  | "qr"
  | "document"
  | "name";

export interface SensitiveDetection {
  id: string;
  kind: DetectionKind;
  label: string;
  value: string;
  confidence: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RedactionMode = "blur" | "mask";

export interface RadarScan {
  id: string;
  fileName: string;
  detectionCount: number;
  scannedAt: string;
  mode: RedactionMode;
}

/* ----------------------------- Immune System ------------------------------ */

export type ThreatCategory =
  | "Phishing"
  | "Impersonation"
  | "Investment scam"
  | "Malware"
  | "Fake store"
  | "Account takeover";

export type ThreatStatus = "verified" | "under review" | "community flag";

export interface ThreatIndicator {
  id: string;
  domain: string;
  category: ThreatCategory;
  firstReported: string;
  reports: number;
  confidence: number;
  status: ThreatStatus;
  description: string;
  submittedBy: string;
}

/* ------------------------------- Trust Circle ----------------------------- */

export type VerificationChannel = "phone" | "in person" | "video call" | "other";
export type VerificationStatus = "pending" | "verified" | "not verified";

export interface TrustedContact {
  id: string;
  name: string;
  relationship: string;
  verifiedMethod: string;
  methodHint: string;
  color: string;
  addedAt: string;
}

export interface VerificationRecord {
  id: string;
  contactId: string;
  contactName: string;
  reason: string;
  channel: VerificationChannel;
  status: VerificationStatus;
  requestedAt: string;
  resolvedAt?: string;
  note?: string;
}

/* -------------------------------- Shared ---------------------------------- */

export type NotificationType = "alert" | "info" | "success" | "community";

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: NotificationType;
  href: string;
  read: boolean;
}

export interface ActivityEvent {
  id: string;
  title: string;
  description: string;
  time: string;
  timestamp?: string;
  type: "analysis" | "scan" | "identity" | "learning" | "community" | "verification";
  href: string;
}

export interface SearchItem {
  id: string;
  title: string;
  description: string;
  href: string;
  category: string;
  keywords: string;
}

export interface UserPreferences {
  productUpdates: boolean;
  securityAlerts: boolean;
  communityDigest: boolean;
  weeklySummary: boolean;
  saveHistoryLocally: boolean;
  reducedMotion: boolean;
  compactSidebar: boolean;
}
