"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Clock3,
  Copy,
  FileWarning,
  Link2,
  Mail,
  MessageSquareText,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { DemoNotice } from "@/components/shared/demo-notice";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RiskBadge } from "@/components/shared/risk-badge";
import { RiskScoreRing } from "@/components/shared/risk-score-ring";
import { AnalysisLoader } from "@/components/shared/analysis-loader";
import { RelativeTime } from "@/components/shared/relative-time";
import { cybersenseSamples } from "@/data/cybersense";
import { mockCyberSenseService } from "@/lib/services";
import { cn, formatDate, riskTone } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import type { AnalysisKind, CyberSenseResult } from "@/types";

const tabs: { value: AnalysisKind; label: string; icon: typeof MessageSquareText }[] = [
  { value: "message", label: "Message", icon: MessageSquareText },
  { value: "email", label: "Email", icon: Mail },
  { value: "url", label: "URL", icon: Link2 },
  { value: "screenshot", label: "Screenshot", icon: Upload },
];

const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };

export function CyberSenseView() {
  const [tab, setTab] = useState<AnalysisKind>("message");
  const [content, setContent] = useState("");
  const [sender, setSender] = useState("");
  const [subject, setSubject] = useState("");
  const [context, setContext] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<CyberSenseResult | null>(null);

  const history = useAppStore((state) => state.cyberSenseHistory);
  const addResult = useAppStore((state) => state.addCyberSenseResult);
  const removeResult = useAppStore((state) => state.removeCyberSenseResult);
  const clearHistory = useAppStore((state) => state.clearCyberSenseHistory);
  const saveHistory = useAppStore(
    (state) => state.preferences.saveHistoryLocally,
  );

  function loadSample(index: number) {
    const sample = cybersenseSamples[index];
    setTab(sample.input.kind);
    setContent(sample.input.content);
    setSender(sample.input.sender ?? "");
    setSubject(sample.input.subject ?? "");
    setContext("");
    setFile(null);
    toast.info(`Loaded sample: ${sample.label}`);
  }

  function resetForm() {
    setContent("");
    setSender("");
    setSubject("");
    setContext("");
    setFile(null);
  }

  async function analyze() {
    if (tab === "screenshot" && !file) {
      toast.error("Add a screenshot first", {
        description: "This demo needs a file selected to show the upload workflow.",
      });
      return;
    }
    if (tab === "url" && content.trim() && !/^https?:\/\//i.test(content.trim())) {
      toast.error("Enter a full URL", {
        description: "Include http:// or https:// so the demo can read the address.",
      });
      return;
    }
    if (tab !== "screenshot" && content.trim().length < 8) {
      toast.error("Add a little more content", {
        description: "Paste at least a short message or URL for the demonstration.",
      });
      return;
    }

    setAnalyzing(true);
    try {
      const nextResult = await mockCyberSenseService.analyze({
        kind: tab,
        content: tab === "screenshot" ? context : content,
        sender: sender || undefined,
        subject: subject || undefined,
        fileName: file?.name,
      });
      setResult(nextResult);
      addResult(nextResult);
      toast.success("Demo analysis complete", {
        description: `${riskTone(nextResult.riskLevel).label} · ${nextResult.signals.length} warning patterns shown.`,
      });
      window.setTimeout(() => {
        document
          .getElementById("cybersense-report")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch {
      toast.error("The demo analysis could not complete. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  }

  function viewHistory(item: CyberSenseResult) {
    setResult(item);
    window.setTimeout(() => {
      document
        .getElementById("cybersense-report")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  async function copyReport() {
    if (!result) return;
    const report = [
      "Digital Doppelgänger — Simulated CyberSense report",
      `Risk: ${riskTone(result.riskLevel).label} (${result.riskScore}/100)`,
      `Input: ${result.title}`,
      "",
      result.summary,
      "",
      "Warning signs:",
      ...result.signals.map(
        (signal) => `- ${signal.title}: ${signal.explanation}`,
      ),
      "",
      "Recommended actions:",
      ...result.actions.map((action, index) => `${index + 1}. ${action}`),
      "",
      "This is a simulated demonstration, not a real security assessment.",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(report);
      toast.success("Report copied to clipboard");
    } catch {
      toast.error("Clipboard access is not available in this browser.");
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="CyberSense"
        title="Check before you click."
        description="Paste a suspicious message, email, URL, or screenshot. The demo highlights pressure tactics, reward lures, credential requests, and other common warning signs — without sending anything to a server."
        sample
      />

      <DemoNotice title="How this demonstration works">
        CyberSense uses transparent local keyword and pattern checks to generate a
        report. It is not a real AI model, does not inspect email headers, and does
        not perform live domain reputation or malware checks.
      </DemoNotice>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-3 pb-4">
              <div>
                <CardTitle>Analyze a communication</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Choose an input type and paste the content you received.
                </p>
              </div>
              <Badge variant="outline" className="border-dashed">
                <ShieldCheck className="size-3" />
                Local demo
              </Badge>
            </CardHeader>
            <CardContent>
              <Tabs value={tab} onValueChange={(value) => setTab(value as AnalysisKind)}>
                <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1 sm:grid-cols-4">
                  {tabs.map((item) => {
                    const Icon = item.icon;
                    return (
                      <TabsTrigger key={item.value} value={item.value} className="h-8">
                        <Icon className="size-3.5" />
                        {item.label}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>

                <TabsContent value="message" className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="cybersense-message">Message text</Label>
                      <span className="text-[10px] text-muted-foreground">
                        {content.length}/3000
                      </span>
                    </div>
                    <Textarea
                      id="cybersense-message"
                      value={content}
                      maxLength={3000}
                      onChange={(event) => setContent(event.target.value)}
                      placeholder="Paste the full message here. Remove anything you do not want to keep in local demo history…"
                      className="min-h-40 resize-y"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cybersense-sender">Sender (optional)</Label>
                    <Input
                      id="cybersense-sender"
                      value={sender}
                      onChange={(event) => setSender(event.target.value)}
                      placeholder="Phone number, display name, or handle"
                    />
                  </div>
                </TabsContent>

                <TabsContent value="email" className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="cybersense-subject">Subject</Label>
                      <Input
                        id="cybersense-subject"
                        value={subject}
                        onChange={(event) => setSubject(event.target.value)}
                        placeholder="e.g. Your account needs attention"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cybersense-from">From (optional)</Label>
                      <Input
                        id="cybersense-from"
                        value={sender}
                        onChange={(event) => setSender(event.target.value)}
                        placeholder="sender@example.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="cybersense-email-body">Email body</Label>
                      <span className="text-[10px] text-muted-foreground">
                        {content.length}/3000
                      </span>
                    </div>
                    <Textarea
                      id="cybersense-email-body"
                      value={content}
                      maxLength={3000}
                      onChange={(event) => setContent(event.target.value)}
                      placeholder="Paste the email body. The demo does not fetch remote images, open links, or inspect attachments."
                      className="min-h-40 resize-y"
                    />
                  </div>
                </TabsContent>

                <TabsContent value="url" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cybersense-url">Suspicious URL</Label>
                    <Input
                      id="cybersense-url"
                      type="url"
                      value={content}
                      onChange={(event) => setContent(event.target.value)}
                      placeholder="https://login-secure.example.verify-account.info/session"
                    />
                    <p className="text-[10px] leading-4 text-muted-foreground">
                      The link is read as text only. This demo never visits the URL.
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-3">
                    <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                      Check the address from left to right
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                      Lookalike domains often add words such as “secure” or
                      “verify” before the real brand name, use unusual endings, or
                      replace letters with similar-looking characters.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="screenshot" className="space-y-4">
                  <FileDropzone
                    file={file}
                    onFile={setFile}
                    accept="image/png,image/jpeg,image/webp"
                    maxSize={8 * 1024 * 1024}
                    label="Drop a screenshot here"
                    description="or browse for a PNG, JPG, or WebP image"
                    onError={(message) => toast.error(message)}
                  />
                  <div className="space-y-2">
                    <Label htmlFor="cybersense-context">Context (optional)</Label>
                    <Textarea
                      id="cybersense-context"
                      value={context}
                      onChange={(event) => setContext(event.target.value)}
                      placeholder="Where did this screenshot come from? What is the sender asking you to do?"
                      className="min-h-20"
                    />
                  </div>
                  <p className="flex items-start gap-1.5 text-[10px] leading-4 text-muted-foreground">
                    <FileWarning className="mt-0.5 size-3 shrink-0" />
                    No OCR or image classifier is used. The demo report describes
                    warning signs in the request context; it does not inspect image
                    pixels.
                  </p>
                </TabsContent>
              </Tabs>

              <div className="mt-5 border-t border-border pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[10px] font-medium text-muted-foreground">
                      Try a sample:
                    </span>
                    {cybersenseSamples.map((sample, index) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => loadSample(index)}
                        className="rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={resetForm}
                      disabled={analyzing}
                    >
                      <RotateCcw />
                      Clear
                    </Button>
                    <Button
                      type="button"
                      onClick={analyze}
                      loading={analyzing}
                      disabled={analyzing}
                    >
                      {!analyzing && <Sparkles />}
                      {analyzing ? "Analyzing…" : "Analyze with demo"}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {analyzing && (
            <AnalysisLoader
              title="Running local demo checks"
              stages={[
                "Reading the message structure…",
                "Looking for pressure and reward cues…",
                "Checking for links and credential requests…",
                "Preparing a clearly labeled report…",
              ]}
            />
          )}

          {!analyzing && result && (
            <div id="cybersense-report" className="scroll-mt-24">
              <AnalysisReport
                result={result}
                onCopy={copyReport}
                onReset={() => {
                  setResult(null);
                  resetForm();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}
        </div>

        <aside className="space-y-4 xl:sticky xl:top-[94px] xl:self-start">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <ScanLine className="size-4 text-primary" />
                What the demo checks
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {[
                {
                  title: "Pressure & urgency",
                  description: "Deadlines, threats, or pressure to act immediately.",
                },
                {
                  title: "Rewards & money",
                  description: "Prizes, refunds, fees, gift cards, or payment requests.",
                },
                {
                  title: "Identity & links",
                  description: "Borrowed authority, sensitive-data requests, and unverified URLs.",
                },
              ].map((item, index) => (
                <div key={item.title} className="flex gap-2.5">
                  <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-[10px] font-semibold text-muted-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[11px] font-medium">{item.title}</p>
                    <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
              <div className="flex items-start gap-2 rounded-lg border border-amber-200/70 bg-amber-50/60 p-2.5 text-[10px] leading-4 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 size-3 shrink-0" />
                A low demo score does not guarantee a message is safe.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between gap-2 pb-3">
              <CardTitle className="text-sm">Analysis history</CardTitle>
              {history.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-[10px] text-muted-foreground"
                  onClick={() => {
                    clearHistory();
                    toast.success("Local analysis history cleared");
                  }}
                >
                  Clear all
                </Button>
              )}
            </CardHeader>
            <CardContent className="pt-0">
              {history.length === 0 ? (
                <EmptyState
                  className="min-h-48"
                  icon={<Clock3 />}
                  title="No analyses yet"
                  description="Your demo reports will appear here after you run an analysis. History is stored only in this browser."
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => loadSample(0)}
                    >
                      Load a sample
                    </Button>
                  }
                />
              ) : (
                <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
                  {history.map((item) => {
                    const tone = riskTone(item.riskLevel);
                    return (
                      <div
                        key={item.id}
                        className="group flex items-center gap-2 rounded-lg border border-transparent px-2 py-2 transition-colors hover:border-border hover:bg-muted/40"
                      >
                        <button
                          type="button"
                          onClick={() => viewHistory(item)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <span className="flex items-center gap-1.5">
                            <span
                              className={cn("size-1.5 shrink-0 rounded-full", {
                                "bg-emerald-500": item.riskLevel === "low",
                                "bg-amber-500": item.riskLevel === "medium",
                                "bg-rose-500":
                                  item.riskLevel === "high" ||
                                  item.riskLevel === "critical",
                              })}
                            />
                            <span className="truncate text-[11px] font-medium">
                              {item.title}
                            </span>
                            <span
                              className={cn(
                                "ml-auto shrink-0 text-[9px] font-semibold",
                                tone.text,
                              )}
                            >
                              {item.riskScore}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate pl-3 text-[9px] text-muted-foreground">
                            <RelativeTime date={item.analyzedAt} /> ·{" "}
                            {item.signals.length} signal
                            {item.signals.length === 1 ? "" : "s"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeResult(item.id);
                            if (result?.id === item.id) setResult(null);
                            toast.success("Analysis removed from local history");
                          }}
                          aria-label={`Delete ${item.title} from history`}
                          className="rounded p-1 text-muted-foreground/60 opacity-0 transition-all hover:bg-rose-50 hover:text-danger group-hover:opacity-100 focus:opacity-100 dark:hover:bg-rose-950/30"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="mt-3 border-t border-border pt-2.5 text-[9px] leading-4 text-muted-foreground">
                {saveHistory
                  ? "History stays in LocalStorage on this device. Do not paste real sensitive information."
                  : "History saving is turned off in Settings. This session's reports will not be persisted."}
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function AnalysisReport({
  result,
  onCopy,
  onReset,
}: {
  result: CyberSenseResult;
  onCopy: () => void;
  onReset: () => void;
}) {
  const sortedSignals = [...result.signals].sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity],
  );

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/20 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-md bg-primary/10 text-primary">
            <ShieldCheck className="size-3.5" />
          </span>
          <div>
            <p className="text-xs font-semibold">Simulated analysis report</p>
            <p className="text-[9px] text-muted-foreground">
              {formatDate(result.analyzedAt, {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}{" "}
              · Local demonstration only
            </p>
          </div>
        </div>
        <RiskBadge level={result.riskLevel} />
      </div>
      <CardContent className="p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[160px_minmax(0,1fr)] lg:items-center">
          <div className="flex justify-center lg:justify-start">
            <RiskScoreRing score={result.riskScore} level={result.riskLevel} />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {result.kind} assessment
            </p>
            <h2 className="mt-1.5 text-lg font-semibold tracking-[-0.02em]">
              {result.title}
            </h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {result.summary}
            </p>
            <div className="mt-3 rounded-lg border border-border bg-muted/30 px-3 py-2">
              <p className="line-clamp-3 text-[10px] leading-4 text-muted-foreground">
                <span className="font-medium text-foreground">Input excerpt: </span>
                {result.excerpt || "No text content supplied."}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Warning patterns found
            </h3>
            <Badge variant="secondary">{result.signals.length} signals</Badge>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {sortedSignals.map((signal) => {
              const tone = riskTone(signal.severity);
              return (
                <div
                  key={signal.id}
                  className="rounded-lg border border-border bg-card p-3.5"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md",
                        tone.bg,
                        tone.text,
                      )}
                    >
                      <AlertTriangle className="size-3" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[11px] font-semibold">{signal.title}</p>
                        <RiskBadge level={signal.severity} className="px-1.5 py-0 text-[9px]" />
                      </div>
                      <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                        {signal.explanation}
                      </p>
                      {signal.evidence && (
                        <p className="mt-1.5 truncate rounded bg-muted px-1.5 py-1 text-[9px] text-muted-foreground">
                          “{signal.evidence}”
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-blue-200/70 bg-blue-50/40 p-4 dark:border-blue-900/50 dark:bg-blue-950/20">
          <h3 className="text-xs font-semibold text-blue-950 dark:text-blue-100">
            Recommended safety actions
          </h3>
          <ol className="mt-2.5 space-y-2">
            {result.actions.map((action, index) => (
              <li
                key={action}
                className="flex items-start gap-2.5 text-[11px] leading-5 text-blue-900/80 dark:text-blue-100/80"
              >
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-blue-100 text-[8px] font-semibold text-blue-700 dark:bg-blue-900/60 dark:text-blue-200">
                  {index + 1}
                </span>
                {action}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-[9px] leading-4 text-muted-foreground">
            This is a simulated demonstration, not a real security assessment. A low
            score does not guarantee safety.
          </p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onCopy}>
              <Copy />
              Copy report
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={onReset}>
              Analyze another
              <ArrowRight />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
