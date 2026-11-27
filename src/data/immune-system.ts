import type { ThreatIndicator } from "@/types";

export const initialThreatIndicators: ThreatIndicator[] = [
  {
    id: "threat-1",
    domain: "hdfc-verify.example",
    category: "Phishing",
    firstReported: "2026-11-23T10:10:00.000Z",
    reports: 47,
    confidence: 96,
    status: "verified",
    description:
      "Fictional lookalike domain imitating a bank login page. Community sample flagged the unusual domain pattern.",
    submittedBy: "Anonymized member",
  },
  {
    id: "threat-2",
    domain: "parcel-redelivery.example",
    category: "Phishing",
    firstReported: "2026-11-22T08:40:00.000Z",
    reports: 31,
    confidence: 91,
    status: "verified",
    description:
      "Fictional delivery-fee page designed to collect card details. No real domain is associated with this demo.",
    submittedBy: "Anonymized member",
  },
  {
    id: "threat-3",
    domain: "instant-returns.example",
    category: "Investment scam",
    firstReported: "2026-11-21T13:25:00.000Z",
    reports: 28,
    confidence: 84,
    status: "under review",
    description:
      "Demo community signal describing guaranteed-return claims and pressure to recruit others.",
    submittedBy: "Anonymized member",
  },
  {
    id: "threat-4",
    domain: "verify-account-support.example",
    category: "Account takeover",
    firstReported: "2026-11-20T17:05:00.000Z",
    reports: 22,
    confidence: 88,
    status: "verified",
    description:
      "Fictional support impersonation page asking for one-time verification codes.",
    submittedBy: "Anonymized member",
  },
  {
    id: "threat-5",
    domain: "ceo-gift-card.example",
    category: "Impersonation",
    firstReported: "2026-11-19T09:15:00.000Z",
    reports: 18,
    confidence: 79,
    status: "community flag",
    description:
      "Sample executive-impersonation pattern involving urgent gift-card requests.",
    submittedBy: "Anonymized member",
  },
  {
    id: "threat-6",
    domain: "apk-update-center.example",
    category: "Malware",
    firstReported: "2026-11-18T14:50:00.000Z",
    reports: 15,
    confidence: 82,
    status: "under review",
    description:
      "Demo indicator for a fake app update page. No file or download is provided in this prototype.",
    submittedBy: "Anonymized member",
  },
  {
    id: "threat-7",
    domain: "luxury-outlet-deals.example",
    category: "Fake store",
    firstReported: "2026-11-17T11:35:00.000Z",
    reports: 12,
    confidence: 74,
    status: "community flag",
    description:
      "Fictional storefront with unusually low prices and payment requests outside a known marketplace.",
    submittedBy: "Anonymized member",
  },
  {
    id: "threat-8",
    domain: "profile-verification.example",
    category: "Impersonation",
    firstReported: "2026-11-16T19:00:00.000Z",
    reports: 9,
    confidence: 71,
    status: "under review",
    description:
      "Sample profile-verification lure using a copied biography and generic portrait.",
    submittedBy: "Anonymized member",
  },
];

export const threatCategoryData = [
  { name: "Phishing", value: 42, color: "#3b82f6" },
  { name: "Impersonation", value: 21, color: "#8b5cf6" },
  { name: "Investment", value: 16, color: "#f59e0b" },
  { name: "Malware", value: 12, color: "#ef4444" },
  { name: "Other", value: 9, color: "#94a3b8" },
];

export const threatActivity = [
  { week: "W1", reports: 82, verified: 54 },
  { week: "W2", reports: 96, verified: 61 },
  { week: "W3", reports: 78, verified: 48 },
  { week: "W4", reports: 112, verified: 74 },
  { week: "W5", reports: 104, verified: 69 },
  { week: "W6", reports: 136, verified: 91 },
  { week: "W7", reports: 121, verified: 83 },
  { week: "W8", reports: 148, verified: 102 },
];

export const communityStats = {
  totalIndicators: 1284,
  verifiedIndicators: 926,
  activeContributors: 342,
  reportsThisMonth: 148,
};

export const contributionBreakdown = [
  { label: "Phishing", value: 38 },
  { label: "Impersonation", value: 24 },
  { label: "Scams", value: 21 },
  { label: "Other", value: 17 },
];

export const immuneSystemDisclaimer =
  "The Digital Immune System is a fictional community demonstration. All domains use the reserved .example namespace. No real messages, personal communications, or private files are collected or displayed. A future production system would share only reviewed, minimal threat indicators.";
