import type { CyberSenseInput, RiskLevel, RiskSignal } from "@/types";
import { analysisActions } from "@/data/cybersense";
import { generateId, sleep } from "@/lib/utils";
import type { CyberSenseService } from "./contracts";

type SignalRule = {
  key: string;
  patterns: string[];
  title: string;
  severity: RiskLevel;
  explanation: string;
};

const rules: SignalRule[] = [
  {
    key: "urgency",
    patterns: [
      "immediately",
      "urgent",
      "within 30 minutes",
      "expires",
      "act now",
      "last chance",
      "final warning",
      "hurry",
      "today only",
      "as soon as possible",
    ],
    title: "Urgency pressure",
    severity: "high",
    explanation:
      "A short deadline discourages you from pausing and independently checking the request.",
  },
  {
    key: "reward",
    patterns: [
      "congratulations",
      "you have won",
      "you've won",
      "prize",
      "lottery",
      "reward",
      "cashback",
      "free gift",
      "₹",
      "$",
    ],
    title: "Unrealistic reward",
    severity: "high",
    explanation:
      "Unexpected winnings and unusually generous offers are common pretexts used to lower your guard.",
  },
  {
    key: "financial",
    patterns: [
      "bank account",
      "account details",
      "verify your account",
      "payment",
      "redelivery fee",
      "transfer",
      "gift card",
      "upi",
      "card number",
      "crypto",
      "wire",
      "processing fee",
    ],
    title: "Suspicious financial request",
    severity: "high",
    explanation:
      "Financial actions should always be confirmed through an official app or independently sourced contact details.",
  },
  {
    key: "personal",
    patterns: [
      "otp",
      "one-time code",
      "password",
      "cvv",
      "pin number",
      "aadhaar",
      "pan number",
      "social security",
      "account number",
      "login credentials",
    ],
    title: "Sensitive information request",
    severity: "critical",
    explanation:
      "Legitimate organizations rarely ask for passwords, PINs, or one-time verification codes in a message.",
  },
  {
    key: "impersonation",
    patterns: [
      "official",
      "support team",
      "security team",
      "ceo",
      "helpdesk",
      "courier",
      "parcel",
      "delivery",
      "government",
      "tax department",
      "police",
    ],
    title: "Possible impersonation",
    severity: "medium",
    explanation:
      "The message borrows a familiar authority or brand name. Sender identities and display names can be imitated.",
  },
  {
    key: "secrecy",
    patterns: [
      "confidential",
      "don't tell",
      "do not tell",
      "between us",
      "keep this secret",
      "don't discuss",
    ],
    title: "Unusual secrecy",
    severity: "high",
    explanation:
      "Asking you to hide a financial action from others is a strong social-engineering warning sign.",
  },
  {
    key: "threat",
    patterns: [
      "account will be blocked",
      "account suspended",
      "legal action",
      "arrest",
      "penalty",
      "package returned",
      "service will be terminated",
    ],
    title: "Threat or loss framing",
    severity: "medium",
    explanation:
      "Threatening loss or account suspension creates fear and reduces the chance that you verify the claim.",
  },
];

const severityWeight: Record<RiskLevel, number> = {
  low: 6,
  medium: 12,
  high: 20,
  critical: 28,
};

function extractUrls(text: string) {
  return text.match(/https?:\/\/[^\s<>"')]+/gi) ?? [];
}

function findEvidence(text: string, pattern: string) {
  const lower = text.toLowerCase();
  const index = lower.indexOf(pattern.toLowerCase());
  if (index < 0) return undefined;
  return text.slice(Math.max(0, index - 18), Math.min(text.length, index + pattern.length + 18)).trim();
}

function riskFromScore(score: number): RiskLevel {
  if (score >= 75) return "critical";
  if (score >= 50) return "high";
  if (score >= 25) return "medium";
  return "low";
}

function buildSummary(kind: CyberSenseInput["kind"], level: RiskLevel, signals: RiskSignal[]) {
  const count = signals.length;
  if (level === "low") {
    return `The local demonstration checks found ${count === 0 ? "few clear warning patterns" : `${count} weak warning pattern${count === 1 ? "" : "s"}`} in this ${kind}. That does not guarantee it is safe. Verify any unexpected request independently before acting.`;
  }
  if (level === "medium") {
    return `This ${kind} contains ${count} warning pattern${count === 1 ? "" : "s"} worth pausing over. The simulated assessment cannot establish intent, so verify the sender through a channel you already trust.`;
  }
  return `This ${kind} combines ${count} warning patterns that commonly appear in phishing or social-engineering attempts. Treat the request as untrusted and verify it independently. This report is a simulated demonstration, not a real security verdict.`;
}

export const mockCyberSenseService: CyberSenseService = {
  async analyze(input) {
    await sleep(1500);
    const content = `${input.subject ?? ""} ${input.content} ${input.sender ?? ""}`.trim();
    const lower = content.toLowerCase();
    const urls = extractUrls(content);
    const signals: RiskSignal[] = [];

    for (const rule of rules) {
      const matchedPattern = rule.patterns.find((pattern) => lower.includes(pattern));
      if (!matchedPattern) continue;
      signals.push({
        id: rule.key,
        title: rule.title,
        severity: rule.severity,
        explanation: rule.explanation,
        evidence: findEvidence(content, matchedPattern),
      });
    }

    if (urls.length > 0) {
      const suspiciousTld = urls.some((url) =>
        /\.(info|xyz|top|click|link|work|zip|mov)(\/|$)/i.test(url),
      );
      const manyHyphens = urls.some((url) => (url.match(/-/g) ?? []).length >= 2);
      const longHost = urls.some((url) => {
        try {
          return new URL(url).hostname.split(".").length >= 4;
        } catch {
          return false;
        }
      });
      signals.push({
        id: "unverified-url",
        title: "Unverified URL",
        severity: suspiciousTld || manyHyphens || longHost ? "high" : "medium",
        explanation:
          "The message includes a link. This prototype does not perform live domain reputation or redirect checks. Open official services from a bookmark or known address instead.",
        evidence: urls[0],
      });
    }

    if (input.kind === "screenshot" && signals.length === 0) {
      signals.push(
        {
          id: "screenshot-demo",
          title: "Screenshot requires manual context",
          severity: "medium",
          explanation:
            "No OCR or visual classifier is used in this prototype. The screenshot was not inspected for hidden text, sender details, or manipulated elements.",
          evidence: input.fileName,
        },
        {
          id: "screenshot-verification",
          title: "Unverified request context",
          severity: "medium",
          explanation:
            "A screenshot can be edited and hides important metadata such as the real sender address or link destination.",
        },
      );
    }

    if (signals.length === 0) {
      signals.push({
        id: "limited-signals",
        title: "No strong warning patterns detected",
        severity: "low",
        explanation:
          "The local demonstration checks did not find common pressure, reward, or credential-request phrases. This does not mean the message is authentic.",
      });
    }

    let score = signals.reduce((total, signal) => total + severityWeight[signal.severity], 0);
    if (input.kind === "url") score = Math.max(score, 34);
    score = Math.min(98, Math.max(8, score));

    const riskLevel = riskFromScore(score);
    const title =
      input.kind === "email"
        ? input.subject || "Email analysis"
        : input.kind === "url"
          ? "Link analysis"
          : input.kind === "screenshot"
            ? input.fileName || "Screenshot analysis"
            : "Message analysis";

    return {
      id: generateId("analysis"),
      kind: input.kind,
      title,
      excerpt:
        input.kind === "screenshot"
          ? `Screenshot submitted for demonstration review${input.fileName ? `: ${input.fileName}` : ""}.`
          : content.slice(0, 280),
      riskScore: score,
      riskLevel,
      summary: buildSummary(input.kind, riskLevel, signals),
      signals,
      actions:
        input.kind === "url"
          ? analysisActions.url
          : input.kind === "screenshot"
            ? analysisActions.screenshot
            : analysisActions.default,
      analyzedAt: new Date().toISOString(),
      simulated: true,
    };
  },
};
