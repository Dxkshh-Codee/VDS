import type { ImpersonationMatch, MonitoredProfile } from "@/types";

export const initialMonitoredProfiles: MonitoredProfile[] = [
  {
    id: "profile-1",
    username: "aarav.mehta",
    platform: "Instagram",
    profileUrl: "https://demo.example/instagram/aarav.mehta",
    addedAt: "2026-10-08T09:00:00.000Z",
    lastCheckedAt: "2026-11-24T08:30:00.000Z",
    status: "monitoring",
    matches: 2,
  },
  {
    id: "profile-2",
    username: "aaravbuilds",
    platform: "X",
    profileUrl: "https://demo.example/x/aaravbuilds",
    addedAt: "2026-10-21T11:30:00.000Z",
    lastCheckedAt: "2026-11-24T08:30:00.000Z",
    status: "monitoring",
    matches: 1,
  },
  {
    id: "profile-3",
    username: "aarav-mehta",
    platform: "LinkedIn",
    profileUrl: "https://demo.example/linkedin/aarav-mehta",
    addedAt: "2026-11-02T15:20:00.000Z",
    lastCheckedAt: "2026-11-23T18:10:00.000Z",
    status: "monitoring",
    matches: 0,
  },
];

export const initialImpersonationMatches: ImpersonationMatch[] = [
  {
    id: "match-1",
    monitoredProfileId: "profile-1",
    platform: "Instagram",
    similarUsername: "aarav_mehtaa",
    displayName: "Aarav Mehta",
    profileUrl: "https://demo.example/sample-profile/aarav_mehtaa",
    confidence: "high",
    similarity: 94,
    photoSimilarity: 86,
    indicators: [
      "Username differs by one repeated letter",
      "Profile photo has a high visual similarity indicator",
      "Bio contains a shortened version of your public tagline",
    ],
    status: "new",
    detectedAt: "2026-11-24T08:30:00.000Z",
  },
  {
    id: "match-2",
    monitoredProfileId: "profile-1",
    platform: "Instagram",
    similarUsername: "aarav.m.ehtaa",
    displayName: "Aarav M.",
    profileUrl: "https://demo.example/sample-profile/aarav.m.ehtaa",
    confidence: "medium",
    similarity: 78,
    photoSimilarity: 61,
    indicators: [
      "Similar name ordering and punctuation pattern",
      "Photo is visually related but not an exact match",
    ],
    status: "reviewing",
    detectedAt: "2026-11-22T14:05:00.000Z",
  },
  {
    id: "match-3",
    monitoredProfileId: "profile-2",
    platform: "X",
    similarUsername: "aarav_builds",
    displayName: "Aarav Builds",
    profileUrl: "https://demo.example/sample-profile/aarav_builds",
    confidence: "low",
    similarity: 66,
    photoSimilarity: 42,
    indicators: [
      "Similar username structure",
      "Shared industry keywords in the display name",
      "No photo similarity detected in the demo sample",
    ],
    status: "new",
    detectedAt: "2026-11-20T09:15:00.000Z",
  },
  {
    id: "match-4",
    monitoredProfileId: "profile-1",
    platform: "Facebook",
    similarUsername: "Aarav Mehta Official",
    displayName: "Aarav Mehta Official",
    profileUrl: "https://demo.example/sample-profile/aarav-mehta-official",
    confidence: "medium",
    similarity: 72,
    photoSimilarity: 69,
    indicators: [
      "Uses the same display name with an “Official” suffix",
      "Sample photo similarity indicator is moderate",
    ],
    status: "reported",
    detectedAt: "2026-11-15T12:40:00.000Z",
    reviewedAt: "2026-11-16T08:10:00.000Z",
  },
];

export const identityReportingGuides = [
  {
    platform: "Instagram",
    steps: [
      "Open the impersonating profile and tap the three-dot menu.",
      "Choose “Report” → “Something about this account” → “Pretending to be someone”.",
      "Select “Me” and follow the prompts. Keep a record of the profile URL.",
      "If money was requested, also report the message in the direct-message thread.",
    ],
  },
  {
    platform: "X",
    steps: [
      "Open the profile and use the three-dot menu to report the account.",
      "Choose “Impersonation” and provide the monitored account handle.",
      "Add any relevant context, such as copied profile text or imagery.",
      "Block the account after reporting if you do not need to monitor it further.",
    ],
  },
  {
    platform: "Facebook",
    steps: [
      "Open the profile and select “Find support or report profile”.",
      "Choose “Pretending to be someone” and select the category that applies.",
      "Follow the prompts to submit the report.",
      "Also report any fraudulent Marketplace or payment messages separately.",
    ],
  },
];

export const identityDisclaimer =
  "Similarity is not proof of impersonation. Usernames, profile photos, and biographies can overlap legitimately. These matches are fictional demo results — Digital Doppelgänger does not search or access live social platforms in this prototype.";

export const confidenceCopy = {
  high: {
    label: "High similarity",
    description: "Multiple demo indicators align. Review the profile and context carefully.",
  },
  medium: {
    label: "Possible similarity",
    description: "Some demo indicators align, but benign overlap is plausible.",
  },
  low: {
    label: "Weak similarity",
    description: "The demo found limited overlap. Likely a coincidence, but you can review it.",
  },
};
