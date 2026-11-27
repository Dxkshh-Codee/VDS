import type { TrustedContact, VerificationRecord } from "@/types";

export const initialTrustedContacts: TrustedContact[] = [
  {
    id: "contact-1",
    name: "Meera Mehta",
    relationship: "Sister",
    verifiedMethod: "Mobile number ending 4421",
    methodHint: "Use the number already saved in your phone — not the one in the message.",
    color: "#8b5cf6",
    addedAt: "2026-10-12T09:00:00.000Z",
  },
  {
    id: "contact-2",
    name: "Rohan Kapoor",
    relationship: "Roommate",
    verifiedMethod: "In-person check",
    methodHint: "Ask in person or call the saved number when you are apart.",
    color: "#0ea5e9",
    addedAt: "2026-10-19T18:30:00.000Z",
  },
  {
    id: "contact-3",
    name: "Neha Rao",
    relationship: "Colleague",
    verifiedMethod: "Work chat + video call",
    methodHint: "Confirm through the company directory, then start a video call.",
    color: "#10b981",
    addedAt: "2026-11-04T11:20:00.000Z",
  },
];

export const initialVerifications: VerificationRecord[] = [
  {
    id: "verification-1",
    contactId: "contact-1",
    contactName: "Meera Mehta",
    reason: "Unexpected request to transfer money for a “new phone”.",
    channel: "phone",
    status: "verified",
    requestedAt: "2026-11-19T15:10:00.000Z",
    resolvedAt: "2026-11-19T15:24:00.000Z",
    note: "Called the saved number. Meera did not send the message.",
  },
  {
    id: "verification-2",
    contactId: "contact-3",
    contactName: "Neha Rao",
    reason: "Unusual file-sharing request from a copied work account.",
    channel: "video call",
    status: "pending",
    requestedAt: "2026-11-23T09:30:00.000Z",
  },
];

export const urgentScenarioSteps = [
  {
    id: "stop",
    title: "Stop and review",
    description:
      "A message claims to be from a family member and asks for an urgent payment. Do not reply, call the number in the message, or send money.",
    action: "I have paused and not responded",
  },
  {
    id: "verify",
    title: "Use an independent channel",
    description:
      "Contact the person through a number, app, or in-person channel you established before receiving the request. A trusted contact can help you double-check.",
    action: "I contacted them independently",
  },
  {
    id: "confirm",
    title: "Confirm the request",
    description:
      "Ask a question only the real person would answer. Never use the contact details supplied in the suspicious message.",
    action: "I confirmed the outcome",
  },
  {
    id: "record",
    title: "Record the result",
    description:
      "Save whether the request was verified or not. If it was fraudulent, report and block the account after recording the outcome.",
    action: "Record verification outcome",
  },
];

export const trustCircleDisclaimer =
  "Trust Circle is a demonstration workflow. It never sends messages, makes calls, or contacts anyone. All contacts and verification records are fictional sample data stored only in your browser.";
