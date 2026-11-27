"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AudioLines,
  FileText,
  Image as ImageIcon,
  RotateCcw,
  UploadCloud,
  Video,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatFileSize } from "@/lib/utils";

function matchesAccept(file: File, accept: string) {
  if (!accept) return true;
  return accept.split(",").some((entry) => {
    const token = entry.trim().toLowerCase();
    if (token.endsWith("/*")) {
      return file.type.toLowerCase().startsWith(token.replace("*", ""));
    }
    if (token.startsWith(".")) {
      return file.name.toLowerCase().endsWith(token);
    }
    return file.type.toLowerCase() === token;
  });
}

export function FileDropzone({
  file,
  onFile,
  accept,
  maxSize,
  label = "Drag and drop a file",
  description = "or click to browse from your device",
  onError,
  className,
  previewClassName,
  disabled = false,
}: {
  file: File | null;
  onFile: (file: File | null) => void;
  accept: string;
  maxSize: number;
  label?: string;
  description?: string;
  onError?: (message: string) => void;
  className?: string;
  previewClassName?: string;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(
    null,
  );
  const inputId = useId();

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (cancelled || typeof reader.result !== "string") return;
      setPreview({ file, url: reader.result });
    };
    reader.onerror = () => {
      if (!cancelled) setPreview(null);
    };
    reader.readAsDataURL(file);
    return () => {
      cancelled = true;
    };
  }, [file]);

  const previewUrl = preview?.file === file ? preview.url : null;

  function validateAndSet(nextFile: File | undefined) {
    if (!nextFile) return;
    if (!matchesAccept(nextFile, accept)) {
      onError?.("That file type is not supported. Please choose a supported file.");
      return;
    }
    if (nextFile.size > maxSize) {
      onError?.(`That file is too large. The limit is ${formatFileSize(maxSize)}.`);
      return;
    }
    onFile(nextFile);
  }

  function openPicker() {
    if (!disabled) inputRef.current?.click();
  }

  function previewIcon() {
    if (!file) return <UploadCloud />;
    if (file.type.startsWith("image/")) return <ImageIcon />;
    if (file.type.startsWith("audio/")) return <AudioLines />;
    if (file.type.startsWith("video/")) return <Video />;
    return <FileText />;
  }

  return (
    <div className={cn("w-full", className)}>
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          validateAndSet(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {file ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className={cn("relative bg-muted/40 p-3", previewClassName)}>
            {file.type.startsWith("image/") && previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt={`Preview of ${file.name}`}
                className="mx-auto max-h-64 w-auto rounded-lg object-contain"
              />
            ) : file.type.startsWith("video/") && previewUrl ? (
              <video
                src={previewUrl}
                controls
                className="mx-auto max-h-64 w-full rounded-lg bg-black object-contain"
              >
                Your browser does not support video previews.
              </video>
            ) : file.type.startsWith("audio/") && previewUrl ? (
              <div className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card px-4 py-6">
                <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300">
                  <AudioLines className="size-5" />
                </span>
                <audio src={previewUrl} controls className="h-9 w-full max-w-sm">
                  Your browser does not support audio previews.
                </audio>
              </div>
            ) : (
              <div className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card px-4 py-6">
                <span className="grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground">
                  <FileText className="size-5" />
                </span>
                <p className="text-xs font-medium">{file.name}</p>
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Remove file"
              className="absolute right-3 top-3 bg-card/90 backdrop-blur"
              onClick={() => onFile(null)}
            >
              <X />
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3.5 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="text-muted-foreground [&_svg]:size-4">{previewIcon()}</span>
              <span className="truncate text-xs font-medium">{file.name}</span>
              <span className="shrink-0 text-[11px] text-muted-foreground">
                {formatFileSize(file.size)}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={openPicker}
              disabled={disabled}
            >
              <RotateCcw className="size-3.5" />
              Replace
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            validateAndSet(event.dataTransfer.files?.[0]);
          }}
          className={cn(
            "group flex min-h-52 w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-muted/25 px-6 py-8 text-center transition-all hover:border-primary/50 hover:bg-primary/[0.025] dark:border-slate-700",
            dragging && "border-primary bg-primary/5 ring-2 ring-primary/15",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          <span className="grid size-12 place-items-center rounded-2xl border border-border bg-card text-muted-foreground shadow-sm transition-all group-hover:scale-105 group-hover:text-primary [&_svg]:size-5">
            <UploadCloud />
          </span>
          <span className="mt-4 text-sm font-medium">{label}</span>
          <span className="mt-1 text-xs text-muted-foreground">{description}</span>
          <span className="mt-4 rounded-md border border-border bg-card px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
            {accept.replaceAll("image/", "").replaceAll("audio/", "").replaceAll("video/", "").toUpperCase()} · up to {formatFileSize(maxSize)}
          </span>
        </button>
      )}
    </div>
  );
}
