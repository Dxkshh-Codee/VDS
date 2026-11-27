import type { DeepGuardResult, MediaKind, MediaIndicator } from "@/types";

export const mediaTypeCopy: Record<
  MediaKind,
  { title: string; description: string; accepts: string; maxSize: number; icon: string }
> = {
  image: {
    title: "Analyze an image",
    description: "Upload a portrait, screenshot, or image received in an unusual request.",
    accepts: "image/png,image/jpeg,image/webp",
    maxSize: 10 * 1024 * 1024,
    icon: "Image",
  },
  audio: {
    title: "Analyze audio",
    description: "Upload a short voice note or call clip that prompted concern.",
    accepts: "audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm",
    maxSize: 15 * 1024 * 1024,
    icon: "AudioLines",
  },
  video: {
    title: "Analyze video",
    description: "Upload a short clip shared in a suspicious context.",
    accepts: "video/mp4,video/webm,video/quicktime",
    maxSize: 25 * 1024 * 1024,
    icon: "Video",
  },
};

export const deepGuardIndicators: Record<MediaKind, MediaIndicator[]> = {
  image: [
    {
      id: "img-1",
      title: "Lighting inconsistency",
      description:
        "The demonstration places simulated highlight and shadow direction on different planes around the face.",
      severity: "medium",
      category: "visual",
    },
    {
      id: "img-2",
      title: "Edge blending artifact",
      description:
        "A simulated soft edge appears around the hairline where a manipulated composite might reveal itself.",
      severity: "medium",
      category: "visual",
    },
    {
      id: "img-3",
      title: "Contextual urgency",
      description:
        "The request accompanying the media pressures you to act before independently verifying the person.",
      severity: "high",
      category: "context",
    },
    {
      id: "img-4",
      title: "Metadata removed",
      description:
        "The demonstration assumes stripped capture metadata, which is common when media is shared through messaging apps.",
      severity: "low",
      category: "metadata",
    },
  ],
  audio: [
    {
      id: "aud-1",
      title: "Unnatural pauses",
      description:
        "The demonstration highlights abrupt gaps in speech rhythm that could merit a closer listen.",
      severity: "medium",
      category: "audio",
    },
    {
      id: "aud-2",
      title: "Prosody mismatch",
      description:
        "A simulated mismatch appears between sentence emphasis and the emotional content of the request.",
      severity: "medium",
      category: "audio",
    },
    {
      id: "aud-3",
      title: "Financial request",
      description:
        "The clip is paired with an urgent payment request, which should be verified independently.",
      severity: "high",
      category: "context",
    },
    {
      id: "aud-4",
      title: "Background continuity",
      description:
        "A simulated change in room tone may indicate edits, but ordinary calls also vary in quality.",
      severity: "low",
      category: "audio",
    },
  ],
  video: [
    {
      id: "vid-1",
      title: "Lip-sync drift",
      description:
        "The demonstration marks moments where mouth movement and speech appear slightly out of step.",
      severity: "medium",
      category: "visual",
    },
    {
      id: "vid-2",
      title: "Frame blending",
      description:
        "Simulated frame-to-frame inconsistencies appear around the jaw and neck during movement.",
      severity: "medium",
      category: "visual",
    },
    {
      id: "vid-3",
      title: "Synthetic speech cues",
      description:
        "The demo highlights flat intonation and repeated cadence as possible warning signs, not proof.",
      severity: "low",
      category: "audio",
    },
    {
      id: "vid-4",
      title: "Urgent context",
      description:
        "The clip arrives with a request for money and limited time to respond — the strongest actionable signal.",
      severity: "high",
      category: "context",
    },
  ],
};

export const verificationChecklist = [
  "Pause and avoid responding to the urgent request.",
  "Contact the person using a phone number or account you already had.",
  "Ask a question only the real person is likely to answer, without sharing secrets.",
  "Ask a second trusted person to confirm the request independently.",
  "Never send money, gift cards, passwords, or one-time codes based only on the media.",
];

export const demoDeepGuardResult: DeepGuardResult = {
  id: "demo-deepguard-1",
  fileName: "sample-video-message.mp4",
  mediaKind: "video",
  riskScore: 62,
  riskLevel: "medium",
  summary:
    "This demonstration combines simulated media anomalies with a high-risk contextual request. The context — urgency and money — matters more than any single visual or audio flag.",
  indicators: deepGuardIndicators.video,
  recommendations: [
    "Verify the person independently before acting on the request.",
    "Do not send money or credentials based on this media alone.",
    "Ask for a live, unscripted conversation through a channel you already trust.",
    "Report the account or message in the platform where it was received.",
  ],
  fileFacts: [
    { label: "Media type", value: "Video" },
    { label: "Demo duration", value: "0:18" },
    { label: "Metadata", value: "Simulated: stripped" },
    { label: "Source", value: "Fictional demo case" },
  ],
  analyzedAt: "2026-11-22T10:30:00.000Z",
  simulated: true,
};
