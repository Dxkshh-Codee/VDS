import type { CyberSenseInput, RiskSignal } from "@/types";

export const cybersenseSamples: { label: string; kind: CyberSenseInput["kind"]; input: CyberSenseInput }[] = [
  {
    label: "Prize message",
    kind: "message",
    input: {
      kind: "message",
      content:
        "Congratulations! You have won ₹50,000. Verify your bank account immediately using this link: http://secure-reward-claim.example/verify. Reply with your account details within 30 minutes or the prize expires.",
      sender: "+91 90000 00000",
    },
  },
  {
    label: "Delivery notice",
    kind: "message",
    input: {
      kind: "message",
      content:
        "Your parcel is held at the depot. A small redelivery fee of ₹25 is required. Pay now at http://parcel-redelivery.example/pay or your package will be returned.",
      sender: "Delivery Update",
    },
  },
  {
    label: "CEO request",
    kind: "email",
    input: {
      kind: "email",
      subject: "Quick confidential favour",
      sender: "ceo.office@company-mail.example",
      content:
        "I'm in a meeting and can't take calls. Please purchase three gift cards worth ₹10,000 each and send me the codes as soon as possible. Keep this confidential from the rest of the team.",
    },
  },
  {
    label: "Suspicious URL",
    kind: "url",
    input: {
      kind: "url",
      content: "http://login-secure-bank.example.verify-account.info/session",
    },
  },
];

export const baseSignals: Record<string, RiskSignal> = {
  urgency: {
    id: "urgency",
    title: "Urgency pressure",
    severity: "high",
    explanation:
      "The message creates a short deadline to prevent you from pausing and checking the request through a trusted channel.",
    evidence: "immediately",
  },
  reward: {
    id: "reward",
    title: "Unrealistic reward",
    severity: "high",
    explanation:
      "An unexpected prize or unusually generous offer is a common pretext used to create excitement and lower your guard.",
    evidence: "You have won",
  },
  financial: {
    id: "financial",
    title: "Suspicious financial request",
    severity: "critical",
    explanation:
      "Requests for payment, bank details, gift cards, or verification codes should always be independently confirmed.",
    evidence: "account details",
  },
  impersonation: {
    id: "impersonation",
    title: "Potential impersonation",
    severity: "medium",
    explanation:
      "The sender identity has not been verified. Display names and sender addresses can be imitated.",
    evidence: "sender identity",
  },
  link: {
    id: "link",
    title: "Unverified URL",
    severity: "high",
    explanation:
      "The link uses an unfamiliar domain and should not be opened from an unsolicited message. This prototype does not perform live domain reputation checks.",
    evidence: "http://",
  },
  personal: {
    id: "personal",
    title: "Sensitive information request",
    severity: "high",
    explanation:
      "Legitimate organizations rarely ask for passwords, account numbers, or one-time codes through a message.",
    evidence: "verify your bank account",
  },
  secrecy: {
    id: "secrecy",
    title: "Unusual secrecy",
    severity: "high",
    explanation:
      "Requests to keep a financial action secret are a strong social-engineering warning sign.",
    evidence: "confidential",
  },
  payment: {
    id: "payment",
    title: "Payment pressure",
    severity: "high",
    explanation:
      "A payment request attached to a delivery, account, or service issue should be verified in the official app.",
    evidence: "fee",
  },
};

export const cybersenseDisclaimers = [
  "This is a simulated demonstration using local pattern checks, not a genuine AI model or live threat intelligence service.",
  "No domain reputation, email header, or file forensics are performed in this frontend prototype.",
  "A low result does not guarantee that a message is safe. Verify unexpected requests through an independent channel.",
];

export const analysisActions: Record<string, string[]> = {
  default: [
    "Do not click links or download attachments from this message.",
    "Open the organization's official app or website directly instead of using the supplied link.",
    "Verify the request with the person or organization through a known phone number or account.",
    "Report the message using your email or messaging provider's report controls.",
  ],
  url: [
    "Do not open the link from the message.",
    "Type the official domain manually or use a saved bookmark.",
    "Check the full domain from left to right and look for lookalike spellings.",
    "Report the URL to the impersonated organization through its official channel.",
  ],
  screenshot: [
    "Avoid replying to the sender or scanning embedded QR codes.",
    "Cross-check the request in the official app rather than the screenshot.",
    "Capture the original message safely for your own records if needed.",
    "Report the account or message in the relevant platform.",
  ],
};
