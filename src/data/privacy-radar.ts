import type { SensitiveDetection } from "@/types";

export const sampleDocument = {
  name: "northstar-boarding-pass.svg",
  src: "/images/privacy-sample.svg",
  sizeLabel: "SVG · 86 KB",
};

export const demoDetections: SensitiveDetection[] = [
  {
    id: "det-email",
    kind: "email",
    label: "Email address",
    value: "aarav.mehta@example.com",
    confidence: 98,
    x: 0.055,
    y: 0.408,
    width: 0.282,
    height: 0.048,
  },
  {
    id: "det-phone",
    kind: "phone",
    label: "Phone number",
    value: "+91 98765 43210",
    confidence: 97,
    x: 0.055,
    y: 0.532,
    width: 0.25,
    height: 0.048,
  },
  {
    id: "det-address",
    kind: "address",
    label: "Home address",
    value: "42 Palm Grove, Bengaluru 560001",
    confidence: 92,
    x: 0.055,
    y: 0.657,
    width: 0.47,
    height: 0.05,
  },
  {
    id: "det-document",
    kind: "document",
    label: "Booking identifier",
    value: "NS-7K2P9Q",
    confidence: 95,
    x: 0.688,
    y: 0.355,
    width: 0.207,
    height: 0.052,
  },
  {
    id: "det-qr",
    kind: "qr",
    label: "QR code",
    value: "Fictional boarding QR pattern",
    confidence: 91,
    x: 0.728,
    y: 0.447,
    width: 0.19,
    height: 0.278,
  },
];

export const detectionKindMeta = {
  email: { label: "Email", color: "#2563eb" },
  phone: { label: "Phone", color: "#8b5cf6" },
  address: { label: "Address", color: "#f59e0b" },
  qr: { label: "QR code", color: "#10b981" },
  document: { label: "Document ID", color: "#ec4899" },
  name: { label: "Name", color: "#64748b" },
} as const;

export const radarSteps = [
  "Select a local image or try the sample boarding pass.",
  "Run the simulated sensitive-region scan.",
  "Choose blur or solid masking and toggle individual regions.",
  "Compare the original and redacted previews, then download the demo.",
];

export const radarDisclaimer =
  "Privacy Radar processes images locally in your browser. No file is uploaded to a server. The detector in this prototype is a clearly labeled demonstration — it does not guarantee that a document is free of sensitive information.";
