"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  FileDigit,
  FileText,
  Image as ImageIcon,
  Info,
  LockKeyhole,
  Mail,
  MapPin,
  QrCode,
  ScanLine,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DemoNotice } from "@/components/shared/demo-notice";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { PageHeader } from "@/components/shared/page-header";
import {
  detectionKindMeta,
  radarDisclaimer,
  radarSteps,
  sampleDocument,
} from "@/data/privacy-radar";
import { mockPrivacyRadarService } from "@/lib/services";
import { useAppStore } from "@/store/app-store";
import { RelativeTime } from "@/components/shared/relative-time";
import { cn, formatFileSize, withBasePath } from "@/lib/utils";
import type {
  DetectionKind,
  RedactionMode,
  SensitiveDetection,
} from "@/types";

const detectionIcons: Record<DetectionKind, typeof Mail> = {
  email: Mail,
  phone: Phone,
  address: MapPin,
  qr: QrCode,
  document: FileDigit,
  name: Eye,
};

export function PrivacyRadarView() {
  const [source, setSource] = useState<"sample" | "upload">("sample");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<{
    file: File;
    url: string;
  } | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanState, setScanState] = useState<"idle" | "done">("idle");
  const [detections, setDetections] = useState<SensitiveDetection[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mode, setMode] = useState<RedactionMode>("blur");
  const [blurStrength, setBlurStrength] = useState(16);
  const [showHighlights, setShowHighlights] = useState(true);
  const [redactedOutput, setRedactedOutput] = useState<{
    signature: string;
    url: string;
  } | null>(null);
  const [imageAspect, setImageAspect] = useState(3 / 2);

  const addRadarScan = useAppStore((state) => state.addRadarScan);
  const scanHistory = useAppStore((state) => state.radarScans);

  const isPdf =
    source === "upload" &&
    Boolean(
      uploadedFile &&
        (uploadedFile.type === "application/pdf" ||
          uploadedFile.name.toLowerCase().endsWith(".pdf")),
    );
  const fileName =
    source === "sample" ? sampleDocument.name : uploadedFile?.name ?? "uploaded-file";
  const uploadedPreviewUrl =
    uploadedPreview?.file === uploadedFile ? uploadedPreview.url : null;
  const imageSrc =
    source === "sample" ? withBasePath(sampleDocument.src) : uploadedPreviewUrl;
  const hasPreview = Boolean(imageSrc) && !isPdf;
  const selectedCount = selectedIds.length;
  const redactionSignature = [
    scanState,
    imageSrc ?? "",
    detections.map((detection) => detection.id).join("|"),
    selectedIds.join("|"),
    mode,
    blurStrength,
  ].join("::");
  const redactedUrl =
    redactedOutput?.signature === redactionSignature ? redactedOutput.url : null;

  useEffect(() => {
    if (!uploadedFile || !uploadedFile.type.startsWith("image/")) return;
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (cancelled || typeof reader.result !== "string") return;
      setUploadedPreview({ file: uploadedFile, url: reader.result });
    };
    reader.onerror = () => {
      if (!cancelled) setUploadedPreview(null);
    };
    reader.readAsDataURL(uploadedFile);
    return () => {
      cancelled = true;
    };
  }, [uploadedFile]);

  useEffect(() => {
    if (
      scanState !== "done" ||
      !imageSrc ||
      !hasPreview ||
      detections.length === 0 ||
      selectedIds.length === 0
    ) {
      return;
    }

    let cancelled = false;
    const signature = redactionSignature;
    const image = new Image();
    image.onload = () => {
      if (cancelled) return;
      const maxDimension = 2600;
      const scale = Math.min(
        1,
        maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      for (const detection of detections) {
        if (!selectedIds.includes(detection.id)) continue;
        const padding = Math.max(2, 4 * scale);
        const x = Math.max(0, detection.x * canvas.width - padding);
        const y = Math.max(0, detection.y * canvas.height - padding);
        const width = Math.min(
          canvas.width - x,
          detection.width * canvas.width + padding * 2,
        );
        const height = Math.min(
          canvas.height - y,
          detection.height * canvas.height + padding * 2,
        );

        if (mode === "mask") {
          context.fillStyle = "#0f172a";
          context.fillRect(x, y, width, height);
          context.fillStyle = "#334155";
          context.fillRect(x + 8, y + height / 2 - 1, Math.max(0, width - 16), 2);
        } else {
          context.save();
          context.beginPath();
          context.rect(x, y, width, height);
          context.clip();
          context.filter = `blur(${Math.max(6, blurStrength * scale)}px)`;
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          context.restore();
          context.filter = "none";
        }
      }

      try {
        const url = canvas.toDataURL("image/png");
        if (!cancelled) setRedactedOutput({ signature, url });
      } catch {
        if (!cancelled) {
          setRedactedOutput(null);
          toast.error("The redacted preview could not be generated for this file.");
        }
      }
    };
    image.onerror = () => {
      if (!cancelled) setRedactedOutput(null);
    };
    image.src = imageSrc;
    return () => {
      cancelled = true;
    };
  }, [
    scanState,
    imageSrc,
    hasPreview,
    detections,
    selectedIds,
    mode,
    blurStrength,
    redactionSignature,
  ]);

  const selectAll = selectedCount === detections.length && detections.length > 0;

  async function scan() {
    if (!fileName) return;
    setScanning(true);
    setScanState("idle");
    setDetections([]);
    try {
      const results = await mockPrivacyRadarService.analyze(
        fileName,
        source === "sample" ? "sample" : "upload",
      );
      setDetections(results);
      setSelectedIds(results.map((item) => item.id));
      setScanState("done");
      setShowHighlights(true);
      addRadarScan({
        id: `radar-${Date.now()}`,
        fileName,
        detectionCount: results.length,
        scannedAt: new Date().toISOString(),
        mode,
      });
      toast.success("Local demo scan complete", {
        description: `${results.length} sensitive regions are ready for review.`,
      });
    } catch {
      toast.error("The demonstration scan could not complete.");
    } finally {
      setScanning(false);
    }
  }

  function loadSample() {
    setSource("sample");
    setUploadedFile(null);
    setPendingFile(null);
    setScanState("idle");
    setDetections([]);
    setSelectedIds([]);
    setImageAspect(3 / 2);
    toast.info("Sample boarding pass loaded");
  }

  function applyUpload() {
    if (!pendingFile) return;
    setUploadedFile(pendingFile);
    setSource("upload");
    setScanState("idle");
    setDetections([]);
    setSelectedIds([]);
    setImageAspect(3 / 2);
    setUploadOpen(false);
    setPendingFile(null);
    toast.success("File selected for local processing", {
      description: "Nothing is uploaded. Run the demo scan to review the workflow.",
    });
  }

  function toggleDetection(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function downloadRedacted() {
    if (!redactedUrl) {
      toast.error("No redacted preview is available yet.");
      return;
    }
    const anchor = document.createElement("a");
    const base = fileName.replace(/\.[^.]+$/, "");
    anchor.href = redactedUrl;
    anchor.download = `${base}-redacted-demo.png`;
    anchor.click();
    toast.success("Redacted demo image downloaded", {
      description: "Verify the output before sharing it anywhere.",
    });
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Privacy Radar"
        title="Share the moment, not the metadata."
        description="Scan a local image or document for sensitive regions, then blur or mask them before sharing. Your file never leaves this browser."
        sample
        actions={
          <>
            <Button variant="outline" onClick={loadSample}>
              <Sparkles />
              Use sample
            </Button>
            <Button onClick={() => setUploadOpen(true)}>
              <Upload />
              Upload file
            </Button>
          </>
        }
      />

      <DemoNotice title="Local processing · demonstration detector" variant="info">
        {radarDisclaimer}
      </DemoNotice>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_370px]">
        <div className="min-w-0 space-y-5">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/20 px-5 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  {isPdf ? <FileText className="size-3.5" /> : <ImageIcon className="size-3.5" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">{fileName}</p>
                  <p className="text-[9px] text-muted-foreground">
                    {source === "sample"
                      ? sampleDocument.sizeLabel
                      : uploadedFile
                        ? formatFileSize(uploadedFile.size)
                        : "Local file"}{" "}
                    · {isPdf ? "PDF document" : "Image"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {scanState === "done" && (
                  <Badge variant="success">
                    <CheckCircle2 className="size-3" />
                    {detections.length} regions
                  </Badge>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setUploadOpen(true)}
                >
                  <Upload />
                  Change
                </Button>
              </div>
            </div>

            <CardContent className="p-3 sm:p-4">
              {hasPreview ? (
                <div
                  className="relative w-full overflow-hidden rounded-xl border border-border bg-slate-900"
                  style={{ aspectRatio: imageAspect }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageSrc ?? ""}
                    alt={`Preview of ${fileName}`}
                    className="h-full w-full object-cover"
                    onLoad={(event) => {
                      const target = event.currentTarget;
                      if (target.naturalWidth && target.naturalHeight) {
                        setImageAspect(target.naturalWidth / target.naturalHeight);
                      }
                    }}
                  />
                  {showHighlights &&
                    scanState === "done" &&
                    detections.map((detection, index) => (
                      <div
                        key={detection.id}
                        className={cn(
                          "absolute rounded-[3px] border-2 transition-all",
                          selectedIds.includes(detection.id)
                            ? "border-blue-400 bg-blue-400/20 shadow-[0_0_0_1px_rgba(15,23,42,0.25)]"
                            : "border-slate-400/70 bg-slate-400/10",
                        )}
                        style={{
                          left: `${detection.x * 100}%`,
                          top: `${detection.y * 100}%`,
                          width: `${detection.width * 100}%`,
                          height: `${detection.height * 100}%`,
                        }}
                      >
                        <span className="absolute -left-px -top-5 flex h-5 items-center gap-1 rounded-t-[3px] bg-blue-500 px-1.5 text-[8px] font-semibold text-white">
                          {index + 1} · {detectionKindMeta[detection.kind].label}
                        </span>
                      </div>
                    ))}
                  {scanning && (
                    <div className="absolute inset-0 bg-slate-950/25 backdrop-blur-[1px]">
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_18px_rgba(96,165,250,0.8)] scan-line" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="rounded-lg border border-white/15 bg-slate-950/75 px-4 py-3 text-center backdrop-blur">
                          <ScanSearch className="mx-auto size-5 animate-pulse text-blue-300" />
                          <p className="mt-2 text-[10px] font-medium text-white">
                            Scanning demo regions locally…
                          </p>
                          <p className="mt-0.5 text-[9px] text-slate-400">
                            No file is uploaded
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center">
                  <span className="grid size-14 place-items-center rounded-2xl border border-border bg-card text-muted-foreground shadow-sm">
                    <FileText className="size-6" />
                  </span>
                  <p className="mt-4 text-sm font-medium">PDF preview is not available</p>
                  <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                    This prototype can demonstrate the scan workflow for PDFs, but it
                    cannot render or redact PDF pages in the browser. Use an image for
                    the working blur and mask demo.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => setUploadOpen(true)}
                  >
                    <ImageIcon />
                    Choose an image instead
                  </Button>
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex flex-wrap items-center gap-2">
                  {scanState === "done" && hasPreview && (
                    <button
                      type="button"
                      onClick={() => setShowHighlights(!showHighlights)}
                      className={cn(
                        "flex items-center gap-1.5 rounded-md border px-2 py-1 text-[9px] font-medium transition-colors",
                        showHighlights
                          ? "border-primary/30 bg-primary/5 text-primary"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      <Eye className="size-3" />
                      {showHighlights ? "Highlights on" : "Highlights off"}
                    </button>
                  )}
                  <span className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                    <LockKeyhole className="size-3 text-emerald-500" />
                    Processed in this browser only
                  </span>
                </div>
                <span className="text-[9px] text-muted-foreground">
                  {scanState === "done"
                    ? `${selectedCount}/${detections.length} regions selected`
                    : "Ready to scan"}
                </span>
              </div>
            </CardContent>
          </Card>

          {scanState === "done" && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <ScanLine className="size-4 text-emerald-500" />
                    Before and after
                  </CardTitle>
                  <Badge variant="outline" className="border-dashed">
                    Local canvas output
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Compare the original with the current redaction settings. Toggle
                  individual regions in the panel to update the result.
                </p>
              </CardHeader>
              <CardContent>
                {isPdf || !hasPreview ? (
                  <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
                    <FileText className="size-5 text-muted-foreground" />
                    <p className="mt-2 text-xs font-medium">
                      Image masking is unavailable for this document
                    </p>
                    <p className="mt-1 max-w-sm text-[10px] leading-4 text-muted-foreground">
                      The demonstration scan can list sample regions, but this
                      prototype cannot redact PDF pages. Upload a PNG, JPG, or WebP
                      image to use the working masking tools.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[10px] font-medium text-muted-foreground">
                          Original
                        </span>
                        <Badge variant="secondary" className="px-1.5 py-0 text-[8px]">
                          Unredacted
                        </Badge>
                      </div>
                      <div className="overflow-hidden rounded-lg border border-border bg-slate-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageSrc ?? ""}
                          alt="Original unredacted preview"
                          className="h-auto w-full"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[10px] font-medium text-muted-foreground">
                          Redacted demo
                        </span>
                        <Badge variant="success" className="px-1.5 py-0 text-[8px]">
                          {mode === "blur" ? "Blurred" : "Masked"}
                        </Badge>
                      </div>
                      <div className="overflow-hidden rounded-lg border border-emerald-300/60 bg-slate-900 dark:border-emerald-900/60">
                        {redactedUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={redactedUrl}
                            alt="Redacted preview with sensitive regions obscured"
                            className="h-auto w-full"
                          />
                        ) : (
                          <div className="flex aspect-[3/2] items-center justify-center text-[10px] text-slate-400">
                            Rendering local preview…
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                {!isPdf && hasPreview && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <p className="max-w-md text-[9px] leading-4 text-muted-foreground">
                      The downloaded image contains only the redactions you selected.
                      Verify the result manually — no automated scan can guarantee that
                      all sensitive information was removed.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      onClick={downloadRedacted}
                      disabled={!redactedUrl || selectedCount === 0}
                    >
                      <Download />
                      Download redacted demo
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <aside className="space-y-4 xl:sticky xl:top-[94px] xl:self-start">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <ScanSearch className="size-4 text-emerald-500" />
                  Scan results
                </CardTitle>
                {scanState === "done" && (
                  <Badge variant="secondary">{detections.length} found</Badge>
                )}
              </div>
              <p className="text-xs leading-5 text-muted-foreground">
                {scanState === "done"
                  ? "Review each demo region and choose what to obscure."
                  : "Run the local demonstration scan to reveal sample sensitive regions."}
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              {scanState === "idle" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4">
                    <div className="flex items-start gap-2.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-muted-foreground shadow-xs">
                        <ScanLine className="size-4" />
                      </span>
                      <div>
                        <p className="text-[11px] font-medium">Demo detection</p>
                        <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
                          {source === "sample"
                            ? "The sample boarding pass contains five intentionally sensitive regions."
                            : "For uploads, detections are illustrative demo regions. They are not extracted from your file."}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={scan}
                    loading={scanning}
                    disabled={scanning}
                  >
                    {!scanning && <ScanSearch />}
                    {scanning
                      ? "Scanning locally…"
                      : source === "sample"
                        ? "Scan sample document"
                        : "Run demo scan"}
                  </Button>
                  <div className="space-y-1.5">
                    {radarSteps.slice(0, 3).map((step, index) => (
                      <div
                        key={step}
                        className="flex items-start gap-2 text-[9px] leading-4 text-muted-foreground"
                      >
                        <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-muted text-[8px] font-medium">
                          {index + 1}
                        </span>
                        {step}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {scanning && (
                <div className="space-y-2">
                  {[0, 1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="h-12 animate-pulse rounded-lg bg-muted"
                      style={{ animationDelay: `${item * 100}ms` }}
                    />
                  ))}
                  <p className="pt-1 text-center text-[9px] text-muted-foreground">
                    Reading demo regions locally…
                  </p>
                </div>
              )}

              {scanState === "done" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIds(
                          selectAll ? [] : detections.map((item) => item.id),
                        )
                      }
                      className="text-[9px] font-medium text-primary hover:underline"
                    >
                      {selectAll ? "Deselect all" : "Select all"}
                    </button>
                    <span className="text-[9px] text-muted-foreground">
                      {selectedCount} of {detections.length} selected
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {detections.map((detection, index) => {
                      const Icon = detectionIcons[detection.kind];
                      const meta = detectionKindMeta[detection.kind];
                      const selected = selectedIds.includes(detection.id);
                      return (
                        <label
                          key={detection.id}
                          className={cn(
                            "flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors",
                            selected
                              ? "border-border bg-card"
                              : "border-transparent bg-muted/30 opacity-65",
                          )}
                        >
                          <Checkbox
                            checked={selected}
                            onChange={() => toggleDetection(detection.id)}
                            className="mt-0.5"
                          />
                          <span
                            className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md text-white [&_svg]:size-3"
                            style={{ backgroundColor: meta.color }}
                          >
                            <Icon />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-medium">
                                {index + 1}. {detection.label}
                              </span>
                              <span className="text-[8px] text-muted-foreground">
                                {detection.confidence}%
                              </span>
                            </span>
                            <span className="mt-0.5 block truncate text-[9px] text-muted-foreground">
                              {detection.value}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="rounded-lg border border-border p-3">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                      Redaction method
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMode("blur")}
                        className={cn(
                          "rounded-md border px-2 py-2 text-[10px] font-medium transition-colors",
                          mode === "blur"
                            ? "border-primary/30 bg-primary/5 text-primary"
                            : "border-border text-muted-foreground hover:text-foreground",
                        )}
                      >
                        Blur
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("mask")}
                        className={cn(
                          "rounded-md border px-2 py-2 text-[10px] font-medium transition-colors",
                          mode === "mask"
                            ? "border-primary/30 bg-primary/5 text-primary"
                            : "border-border text-muted-foreground hover:text-foreground",
                        )}
                      >
                        Solid mask
                      </button>
                    </div>
                    {mode === "blur" && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[9px]">
                          <span className="text-muted-foreground">Blur strength</span>
                          <span className="font-medium">{blurStrength}px</span>
                        </div>
                        <input
                          type="range"
                          min={8}
                          max={28}
                          step={2}
                          value={blurStrength}
                          onChange={(event) =>
                            setBlurStrength(Number(event.target.value))
                          }
                          className="mt-2 h-1.5 w-full cursor-pointer accent-blue-600"
                          aria-label="Blur strength"
                        />
                      </div>
                    )}
                    <p className="mt-2 text-[9px] leading-4 text-muted-foreground">
                      {mode === "blur"
                        ? "Blur is applied locally with the browser canvas. Use a solid mask for stronger obscuring."
                        : "A solid mask fully covers each selected region in the downloaded image."}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={downloadRedacted}
                      disabled={!redactedUrl || selectedCount === 0}
                    >
                      <Download />
                      Download redacted demo
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setScanState("idle");
                        setDetections([]);
                        setSelectedIds([]);
                      }}
                    >
                      <Trash2 />
                      Clear scan
                    </Button>
                  </div>
                  <p className="text-[9px] leading-4 text-muted-foreground">
                    {source === "sample"
                      ? "The sample includes fictional personal details. Any resemblance to a real document is coincidental."
                      : "Demo detections for uploads are illustrative and do not analyze your image content. Verify every redaction manually."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {scanHistory.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recent local scans</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-1.5">
                  {scanHistory.slice(0, 3).map((historyItem) => (
                    <div
                      key={historyItem.id}
                      className="flex items-center gap-2 rounded-lg px-1 py-1.5 text-[9px]"
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                        <ImageIcon className="size-3" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          {historyItem.fileName}
                        </span>
                        <span className="text-muted-foreground">
                          {historyItem.detectionCount} regions ·{" "}
                          <RelativeTime date={historyItem.scannedAt} />
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 border-t border-border pt-2 text-[8px] text-muted-foreground">
                  Stored locally as scan metadata only. Files are never saved.
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <ShieldCheck className="size-4 text-emerald-500" />
                Local by design
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0 text-[10px] leading-4 text-muted-foreground">
              <p>
                Images are read with the browser&apos;s local file APIs and drawn to a
                canvas in this tab. No upload endpoint is called.
              </p>
              <p>
                Automated redaction is a starting point, not a guarantee. Inspect the
                final image before sharing.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>

      <DemoNotice title="No document is ever guaranteed clean" variant="warning">
        Privacy Radar is a demonstration tool. It does not use OCR on uploads, cannot
        detect every type of sensitive information, and cannot promise that a redacted
        file is safe to share. Always review the final output manually.
      </DemoNotice>

      <Dialog
        open={uploadOpen}
        onOpenChange={(open) => {
          setUploadOpen(open);
          if (!open) setPendingFile(null);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="size-4 text-primary" />
              Upload a local file
            </DialogTitle>
            <DialogDescription>
              Choose an image for the working blur and mask demo, or a PDF to preview
              the document scan workflow. Files are processed only in this tab.
            </DialogDescription>
          </DialogHeader>
          <FileDropzone
            file={pendingFile}
            onFile={setPendingFile}
            accept="image/png,image/jpeg,image/webp,application/pdf"
            maxSize={10 * 1024 * 1024}
            label="Drop an image or PDF here"
            description="PNG, JPG, WebP, or PDF · processed locally"
            onError={(message) => toast.error(message)}
          />
          <div className="flex items-start gap-2 rounded-lg border border-blue-200/70 bg-blue-50/50 p-2.5 text-[10px] leading-4 text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200">
            <Info className="mt-0.5 size-3 shrink-0" />
            For uploaded images, the demo regions are illustrative rather than
            extracted from your content. You can still use the local masking controls
            to obscure those selected areas.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button onClick={applyUpload} disabled={!pendingFile}>
              <ImageIcon />
              Use this file
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
