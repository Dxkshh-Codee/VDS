import type { ActivityEvent, AppNotification } from "@/types";

export const weeklyActivity = [
  { day: "Mon", analyses: 8, scans: 3, reviews: 2 },
  { day: "Tue", analyses: 13, scans: 5, reviews: 3 },
  { day: "Wed", analyses: 10, scans: 4, reviews: 5 },
  { day: "Thu", analyses: 18, scans: 7, reviews: 4 },
  { day: "Fri", analyses: 15, scans: 6, reviews: 7 },
  { day: "Sat", analyses: 22, scans: 9, reviews: 5 },
  { day: "Sun", analyses: 17, scans: 5, reviews: 3 },
];

export const threatCategories = [
  { name: "Phishing", value: 38, color: "#3b82f6" },
  { name: "Impersonation", value: 24, color: "#8b5cf6" },
  { name: "Financial scams", value: 21, color: "#f59e0b" },
  { name: "Other", value: 17, color: "#94a3b8" },
];

export const securityEvents = [
  {
    id: "event-1",
    title: "Similar username detected",
    description: "Sample match found on a fictional social platform.",
    time: "18 min ago",
    tone: "warning" as const,
    href: "/identity",
    icon: "Fingerprint",
  },
  {
    id: "event-2",
    title: "Sensitive details detected",
    description: "Demo image contains an email, phone number, and QR code.",
    time: "2 hours ago",
    tone: "info" as const,
    href: "/privacy-radar",
    icon: "ScanSearch",
  },
  {
    id: "event-3",
    title: "Simulator milestone",
    description: "You completed the phishing awareness scenario.",
    time: "Yesterday",
    tone: "success" as const,
    href: "/simulator",
    icon: "Award",
  },
  {
    id: "event-4",
    title: "Community signal reviewed",
    description: "A fictional lookalike domain moved to verified status.",
    time: "2 days ago",
    tone: "neutral" as const,
    href: "/immune-system",
    icon: "Network",
  },
];

export const recommendations = [
  {
    id: "rec-mfa",
    title: "Turn on multi-factor authentication",
    description: "Add a second verification step to your most important accounts.",
    priority: "High impact",
    icon: "KeyRound",
    href: "/simulator",
    action: "Practice the MFA scenario",
  },
  {
    id: "rec-permissions",
    title: "Review application permissions",
    description: "Check which fictional apps can access your camera, location, or contacts.",
    priority: "Worth reviewing",
    icon: "Eye",
    href: "/privacylens",
    action: "Open PrivacyLens",
  },
  {
    id: "rec-password",
    title: "Avoid password reuse",
    description: "Use a unique password for every account and a password manager.",
    priority: "Essential",
    icon: "ShieldCheck",
    href: "/simulator",
    action: "See why it matters",
  },
  {
    id: "rec-payment",
    title: "Verify unexpected payment requests",
    description: "Call the person back using a number you already have on record.",
    priority: "Recommended",
    icon: "Users",
    href: "/trust-circle",
    action: "Open Trust Circle",
  },
];

export const recentActivity: ActivityEvent[] = [
  {
    id: "act-1",
    title: "Message analyzed in CyberSense",
    description: "A sample prize notification was flagged high risk.",
    time: "24 min ago",
    type: "analysis",
    href: "/cybersense",
  },
  {
    id: "act-2",
    title: "Identity profile monitored",
    description: "Sample check completed for @aarav.mehta.",
    time: "1 hour ago",
    type: "identity",
    href: "/identity",
  },
  {
    id: "act-3",
    title: "Privacy Radar scan completed",
    description: "Five demo sensitive regions were marked for redaction.",
    time: "2 hours ago",
    type: "scan",
    href: "/privacy-radar",
  },
  {
    id: "act-4",
    title: "Simulator scenario completed",
    description: "Phishing awareness — defensive response selected.",
    time: "Yesterday",
    type: "learning",
    href: "/simulator",
  },
  {
    id: "act-5",
    title: "Trust Circle verification recorded",
    description: "A sample contact request was confirmed independently.",
    time: "2 days ago",
    type: "verification",
    href: "/trust-circle",
  },
];

export const initialNotifications: AppNotification[] = [
  {
    id: "notif-1",
    title: "New similarity match",
    description: "A fictional profile has a similar username to one you monitor.",
    time: "18 min ago",
    type: "alert",
    href: "/identity",
    read: false,
  },
  {
    id: "notif-2",
    title: "Demo privacy scan is ready",
    description: "Review the sensitive regions found in the sample boarding pass.",
    time: "2 hours ago",
    type: "info",
    href: "/privacy-radar",
    read: false,
  },
  {
    id: "notif-3",
    title: "Learning score updated",
    description: "You earned points in the phishing awareness simulation.",
    time: "Yesterday",
    type: "success",
    href: "/simulator",
    read: false,
  },
  {
    id: "notif-4",
    title: "Community digest",
    description: "3 fictional indicators were verified by the demo community.",
    time: "2 days ago",
    type: "community",
    href: "/immune-system",
    read: true,
  },
];

export const dashboardStats = {
  threatsAnalyzed: 128,
  identityProfiles: 3,
  privacyScans: 24,
  learningBase: 520,
};
