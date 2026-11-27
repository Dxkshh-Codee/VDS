import { deepGuardIndicators, demoDeepGuardResult } from "@/data/deepguard";
import { formatFileSize, generateId, sleep } from "@/lib/utils";
import type { DeepGuardService } from "./contracts";

function hashFileName(name: string) {
  return [...name].reduce((total, character) => total + character.charCodeAt(0), 0);
}

export const mockDeepGuardService: DeepGuardService = {
  async analyze({ fileName, mediaKind, fileSize }) {
    await sleep(2200);
    const seed = hashFileName(fileName);
    const indicators = deepGuardIndicators[mediaKind];
    const riskScore = 38 + (seed % 33);
    const riskLevel = riskScore >= 65 ? "high" : riskScore >= 35 ? "medium" : "low";

    return {
      id: generateId("deepguard"),
      fileName,
      mediaKind,
      riskScore,
      riskLevel,
      summary: demoDeepGuardResult.summary.replace(
        "video",
        mediaKind === "audio" ? "audio clip" : mediaKind === "image" ? "image" : "video",
      ),
      indicators,
      recommendations: demoDeepGuardResult.recommendations,
      fileFacts: [
        {
          label: "Media type",
          value:
            mediaKind === "audio"
              ? "Audio"
              : mediaKind === "image"
                ? "Image"
                : "Video",
        },
        {
          label: "File size",
          value: fileSize ? formatFileSize(fileSize) : "Demo sample",
        },
        { label: "Metadata", value: "Simulated: limited" },
        { label: "Assessment", value: "Fictional demonstration only" },
      ],
      analyzedAt: new Date().toISOString(),
      simulated: true,
    };
  },
};
