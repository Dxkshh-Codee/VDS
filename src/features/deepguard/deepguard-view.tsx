"use client";

import { useState } from "react";
import {
  ArrowRight,
  AudioLines,
  CheckCircle2,
  FileQuestion,
  Fingerprint,
  Image as ImageIcon,
  Info,
  ScanFace,
  ShieldAlert,
  Sparkles,
  Video,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnalysisLoader } from "@/components/shared/analysis-loader";
import { DemoNotice } from "@/components/shared/demo-notice";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { PageHeader } from "@/components/shared/page-header";
import { RiskBadge } from "@/components/shared/risk-badge";
import { RiskScoreRing } from "@/components/shared/risk-score-ring";
import {
  mediaTypeCopy,
  verificationChecklist,
} from "@/data/deepguard";
import { mockDeepGuardService } from "@/lib/services";
import { cn, formatDate, riskTone, withBasePath } from "@/lib/utils";
import type { DeepGuardResult, MediaKind } from "@/types";

const mediaTabs: { value: MediaKind; label: string; icon: typeof ImageIcon }[] = [
  { value: "image", label: "Image", icon: ImageIcon },
  { value: "audio", label: "Audio", icon: AudioLines },
  { value: "video", label: "Video", icon: Video },
];

const indicatorCategories = {
  visual: "Visual cues",
  audio: "Audio cues",
  metadata: "File & metadata",
  context: "Contextual risk",
};

export function DeepGuardView() {
  const [mediaKind, setMediaKind] = useState<MediaKind>("image");
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [result, setResult] = useState<DeepGuardResult | null>(null);
  const [checked, setChecked] = useState<string[]>([]);

  const copy = mediaTypeCopy[mediaKind];
  const checklistProgress = (checked.length / verificationChecklist.length) * 100;

  async function loadDemoCase() {
    setLoadingSample(true);
    try {
      const response = await fetch(withBasePath("/images/deepguard-sample.svg"));
      if (!response.ok) throw new Error("Sample not available");
      const blob = await response.blob();
      const sampleFile = new File([blob], "sample-portrait.svg", {
        type: "image/svg+xml",
      });
      setMediaKind("image");
      setFile(sampleFile);
      setResult(null);
      toast.info("Demo portrait loaded", {
        description: "Run the demonstration to see a simulated assessment.",
      });
    } catch {
      toast.error("Could not load the demo portrait. Please try again.");
    } finally {
      setLoadingSample(false);
    }
  }

  async function analyze() {
    if (!file) {
      toast.error("Add a file first", {
        description: "Choose a local file or load the fictional demo portrait.",
      });
      return;
    }
    setAnalyzing(true);
    try {
      const nextResult = await mockDeepGuardService.analyze({
        fileName: file.name,
        mediaKind,
        fileSize: file.size,
      });
      setResult(nextResult);
      toast.success("Simulated media assessment ready", {
        description:
          "Review the contextual warning signs and complete the independent verification checklist.",
      });
      window.setTimeout(() => {
        document
          .getElementById("deepguard-report")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch {
      toast.error("The simulated assessment could not complete. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  }

  function toggleChecklist(item: string) {
    setChecked((current) =>
      current.includes(item)
        ? current.filter((value) => value !== item)
        : [...current, item],
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="DeepGuard"
        title="See the warning signs, not just the pixels."
        description="Explore how manipulated or synthetic media might be framed — and why context and independent verification matter more than any single visual clue."
        sample
      />

      <DemoNotice title="Automated detection cannot establish authenticity" variant="warning">
        This prototype does not include a deepfake classifier and cannot confirm
        whether an image, audio clip, or video is authentic. The assessment below is
        a fictional demonstration of how warning signs and verification guidance
        could be presented.
      </DemoNotice>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-3 pb-4">
              <div>
                <CardTitle>Media review workspace</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Files are previewed locally. No file is uploaded to a server.
                </p>
              </div>
              <Badge variant="outline" className="border-dashed">
                <ScanFace className="size-3" />
                Demo analysis
              </Badge>
            </CardHeader>
            <CardContent>
              <Tabs
                value={mediaKind}
                onValueChange={(value) => {
                  setMediaKind(value as MediaKind);
                  setFile(null);
                  setResult(null);
                }}
              >
                <TabsList className="grid h-auto w-full grid-cols-3 p-1">
                  {mediaTabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <TabsTrigger key={tab.value} value={tab.value} className="h-8">
                        <Icon className="size-3.5" />
                        {tab.label}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
              </Tabs>

              <div className="mt-4">
                <FileDropzone
                  key={mediaKind}
                  file={file}
                  onFile={(nextFile) => {
                    setFile(nextFile);
                    setResult(null);
                  }}
                  accept={copy.accepts}
                  maxSize={copy.maxSize}
                  label={copy.title}
                  description={copy.description}
                  onError={(message) => toast.error(message)}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={loadDemoCase}
                  disabled={loadingSample || analyzing}
                  className="flex items-center gap-1.5 text-[10px] font-medium text-primary hover:underline disabled:opacity-50"
                >
                  <Sparkles className="size-3" />
                  {loadingSample ? "Loading demo…" : "Load fictional demo portrait"}
                </button>
                <div className="flex items-center gap-2">
                  {file && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFile(null);
                        setResult(null);
                      }}
                    >
                      Clear
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={analyze}
                    disabled={analyzing || !file}
                    loading={analyzing}
                  >
                    {!analyzing && <ScanFace />}
                    {analyzing ? "Reviewing…" : "Run demo assessment"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {analyzing && (
            <AnalysisLoader
              title="Preparing a simulated media assessment"
              stages={[
                "Reading demo file facts…",
                "Organizing visual and audio warning cues…",
                "Highlighting contextual risk signals…",
                "Building independent verification guidance…",
              ]}
            />
          )}

          {!analyzing && result && (
            <div id="deepguard-report" className="scroll-mt-24">
              <MediaReport result={result} />
            </div>
          )}
        </div>

        <aside className="space-y-4 xl:sticky xl:top-[94px] xl:self-start">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Fingerprint className="size-4 text-violet-500" />
                Independent verification
              </CardTitle>
              <p className="text-xs leading-5 text-muted-foreground">
                The most reliable check is a live conversation through a channel you
                already trust.
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="mb-3 flex items-center justify-between gap-2 text-[10px]">
                <span className="text-muted-foreground">
                  {checked.length}/{verificationChecklist.length} steps checked
                </span>
                <span className="font-medium">
                  {Math.round(checklistProgress)}%
                </span>
              </div>
              <Progress
                value={checklistProgress}
                indicatorClassName="bg-violet-500"
                className="h-1.5"
              />
              <div className="mt-4 space-y-2.5">
                {verificationChecklist.map((item) => (
                  <label
                    key={item}
                    className="flex cursor-pointer items-start gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-muted/50"
                  >
                    <Checkbox
                      checked={checked.includes(item)}
                      onChange={() => toggleChecklist(item)}
                      className="mt-0.5"
                    />
                    <span className="text-[10px] leading-4 text-muted-foreground">
                      {item}
                    </span>
                  </label>
                ))}
              </div>
              {checked.length === verificationChecklist.length && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5 text-[10px] leading-4 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                  Checklist complete. Remember: these steps are manual actions, not a
                  verification performed by this prototype.
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">What this demo cannot do</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              {[
                "Determine whether media is real or synthetic.",
                "Verify the identity of the person in a file.",
                "Inspect hidden metadata or run forensic analysis.",
                "Prove that a request is safe to act on.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-[10px] leading-4 text-muted-foreground">
                  <span className="mt-1 size-1 shrink-0 rounded-full bg-rose-400" />
                  {item}
                </div>
              ))}
              <div className="mt-3 rounded-lg border border-border bg-muted/40 p-2.5">
                <p className="text-[10px] leading-4 text-muted-foreground">
                  <span className="font-medium text-foreground">Strongest signal:</span>{" "}
                  an urgent request for money, credentials, or secrecy. Stop and verify
                  independently.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function MediaReport({ result }: { result: DeepGuardResult }) {
  const grouped = Object.entries(indicatorCategories).map(([key, label]) => ({
    key,
    label,
    indicators: result.indicators.filter((indicator) => indicator.category === key),
  }));

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/20 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-md bg-violet-100 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300">
            <ScanFace className="size-3.5" />
          </span>
          <div>
            <p className="text-xs font-semibold">Simulated media assessment</p>
            <p className="text-[9px] text-muted-foreground">
              {formatDate(result.analyzedAt, {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}{" "}
              · Not an authenticity verdict
            </p>
          </div>
        </div>
        <RiskBadge level={result.riskLevel} />
      </div>
      <CardContent className="p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[160px_minmax(0,1fr)] lg:items-center">
          <div className="flex justify-center lg:justify-start">
            <RiskScoreRing score={result.riskScore} level={result.riskLevel} label="demo score" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {result.mediaKind} · {result.fileName}
            </p>
            <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.02em]">
              Context is the clearest signal here.
            </h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {result.summary}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {result.fileFacts.map((fact) => (
                <div key={fact.label} className="rounded-lg border border-border bg-muted/20 p-2.5">
                  <p className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                    {fact.label}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] font-medium">{fact.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Possible warning signs
          </h3>
          <div className="space-y-4">
            {grouped.map((group) =>
              group.indicators.length ? (
                <div key={group.key}>
                  <p className="mb-2 text-[10px] font-medium text-muted-foreground">
                    {group.label}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {group.indicators.map((indicator) => {
                      const tone = riskTone(indicator.severity);
                      return (
                        <div
                          key={indicator.id}
                          className="rounded-lg border border-border p-3.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={cn(
                                  "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md [&_svg]:size-3",
                                  tone.bg,
                                  tone.text,
                                )}
                              >
                                {group.key === "context" ? (
                                  <ShieldAlert />
                                ) : group.key === "audio" ? (
                                  <AudioLines />
                                ) : group.key === "metadata" ? (
                                  <FileQuestion />
                                ) : (
                                  <Info />
                                )}
                              </span>
                              <p className="text-[11px] font-medium leading-4">
                                {indicator.title}
                              </p>
                            </div>
                            <RiskBadge
                              level={indicator.severity}
                              className="shrink-0 px-1.5 py-0 text-[8px]"
                            />
                          </div>
                          <p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">
                            {indicator.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null,
            )}
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-violet-200/70 bg-violet-50/40 p-4 dark:border-violet-900/50 dark:bg-violet-950/20">
          <h3 className="text-xs font-semibold text-violet-950 dark:text-violet-100">
            Verification recommendations
          </h3>
          <ul className="mt-2.5 space-y-2">
            {result.recommendations.map((item, index) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[11px] leading-5 text-violet-900/80 dark:text-violet-100/80"
              >
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-violet-100 text-[8px] font-semibold text-violet-700 dark:bg-violet-900/60 dark:text-violet-200">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-sm text-[9px] leading-4 text-muted-foreground">
            This demonstration cannot prove authenticity or manipulation. Automated
            detection is unreliable; independent verification is essential.
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href="/trust-circle">
              <Fingerprint />
              Verify through Trust Circle
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
