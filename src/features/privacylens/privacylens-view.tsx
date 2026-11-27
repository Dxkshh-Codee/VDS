"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Eye,
  Info,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Checkbox, NativeSelect } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DemoNotice } from "@/components/shared/demo-notice";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { DynamicIcon } from "@/components/layout/icon-map";
import {
  fictionalApps,
  permissionDefinitions,
  privacyChecklist,
  privacyLensDisclaimer,
} from "@/data/privacylens";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
import type { FictionalApp, PermissionDefinition, PermissionId } from "@/types";

type AppFilter = "all" | "attention" | "minimal";

const accessLabel = {
  allowed: "Allowed",
  limited: "Limited",
  denied: "Denied",
  ask: "Ask each time",
};

function unnecessaryCount(app: FictionalApp) {
  return app.permissions.filter(
    (permission) =>
      !permission.necessary &&
      (permission.access === "allowed" || permission.access === "limited"),
  ).length;
}

export function PrivacyLensView() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AppFilter>("all");
  const [selectedApp, setSelectedApp] = useState<FictionalApp | null>(null);
  const [selectedPermission, setSelectedPermission] =
    useState<PermissionDefinition | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guidePlatform, setGuidePlatform] = useState<"ios" | "android">("ios");

  const checklist = useAppStore((state) => state.privacyChecklist);
  const toggleChecklist = useAppStore((state) => state.togglePrivacyChecklistItem);

  const totalUnnecessary = fictionalApps.reduce(
    (total, app) => total + unnecessaryCount(app),
    0,
  );
  const grantedPermissions = fictionalApps.reduce(
    (total, app) =>
      total +
      app.permissions.filter(
        (permission) =>
          permission.access === "allowed" || permission.access === "limited",
      ).length,
    0,
  );
  const privacyScore = Math.max(
    35,
    100 - totalUnnecessary * 6 - (grantedPermissions - 12) * 1,
  );
  const checklistProgress = (checklist.length / privacyChecklist.length) * 100;

  const filteredApps = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return fictionalApps.filter((app) => {
      const matchesQuery =
        !normalized ||
        `${app.name} ${app.category} ${app.observation}`
          .toLowerCase()
          .includes(normalized);
      const matchesFilter =
        filter === "all"
          ? true
          : filter === "attention"
            ? unnecessaryCount(app) > 0
            : unnecessaryCount(app) === 0;
      return matchesQuery && matchesFilter;
    });
  }, [query, filter]);

  function openPermission(permissionId: PermissionId) {
    const definition = permissionDefinitions.find(
      (item) => item.id === permissionId,
    );
    if (definition) setSelectedPermission(definition);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="PrivacyLens"
        title="Your apps know more than you think."
        description="Explore a fictional app catalog to learn how permissions map to real device access — and how to review them in your own settings."
        sample
        actions={
          <>
            <Button variant="outline" asChild>
              <a href="#privacy-checklist">
                <CheckCircle2 />
                Privacy checklist
              </a>
            </Button>
            <Button onClick={() => setGuideOpen(true)}>
              <Smartphone />
              Open device guide
            </Button>
          </>
        }
      />

      <DemoNotice title="Fictional catalog — not a device scan" variant="simulation">
        Every app and permission below is invented sample data. PrivacyLens does not
        inspect your phone, read installed apps, or detect your real permissions.{" "}
        <button
          type="button"
          className="font-semibold underline decoration-violet-400/50 underline-offset-2"
          onClick={() => setGuideOpen(true)}
        >
          Use the device guide
        </button>{" "}
        for a real review.
      </DemoNotice>

      <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="relative overflow-hidden border-transparent bg-[#101827] text-white">
          <div className="pointer-events-none absolute inset-0 sidebar-glow opacity-70" />
          <CardContent className="relative p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                <Eye className="size-3.5" />
                Sample privacy score
              </span>
              <Badge variant="navy">Demo</Badge>
            </div>
            <div className="mt-6 flex items-end gap-2">
              <span className="font-tabular text-[56px] font-semibold leading-none tracking-[-0.06em]">
                {privacyScore}
              </span>
              <span className="mb-1.5 text-sm text-slate-500">/ 100</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              A fictional score based on unnecessary access in the sample app set.
            </p>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                style={{ width: `${privacyScore}%` }}
              />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div>
                <p className="font-tabular text-xl font-semibold">{fictionalApps.length}</p>
                <p className="text-[10px] text-slate-500">sample apps</p>
              </div>
              <div>
                <p className="font-tabular text-xl font-semibold">{totalUnnecessary}</p>
                <p className="text-[10px] text-slate-500">unnecessary grants</p>
              </div>
            </div>
            <p className="mt-4 flex items-start gap-1.5 text-[9px] leading-4 text-slate-500">
              <Info className="mt-0.5 size-3 shrink-0" />
              Not a real privacy rating of your device.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3 pb-3">
            <div>
              <CardTitle>Permission categories</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Select a category to learn what the access can reveal
              </p>
            </div>
            <Badge variant="outline" className="border-dashed">
              7 categories
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              {permissionDefinitions.map((permission) => {
                const grantedApps = fictionalApps.filter((app) =>
                  app.permissions.some(
                    (item) =>
                      item.permission === permission.id &&
                      (item.access === "allowed" || item.access === "limited"),
                  ),
                ).length;
                const unnecessary = fictionalApps.filter((app) =>
                  app.permissions.some(
                    (item) =>
                      item.permission === permission.id &&
                      !item.necessary &&
                      (item.access === "allowed" || item.access === "limited"),
                  ),
                ).length;
                return (
                  <button
                    key={permission.id}
                    type="button"
                    onClick={() => setSelectedPermission(permission)}
                    className="group rounded-xl border border-border bg-muted/15 p-3 text-left transition-all hover:border-slate-300 hover:bg-card hover:shadow-sm dark:hover:border-slate-600"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-8 place-items-center rounded-lg bg-card text-muted-foreground shadow-xs transition-colors group-hover:text-primary [&_svg]:size-4">
                        <DynamicIcon name={permission.icon} />
                      </span>
                      {unnecessary > 0 ? (
                        <Badge variant="warning" className="px-1.5 py-0 text-[8px]">
                          {unnecessary} unnecessary
                        </Badge>
                      ) : (
                        <Badge variant="success" className="px-1.5 py-0 text-[8px]">
                          focused
                        </Badge>
                      )}
                    </div>
                    <p className="mt-2.5 text-[11px] font-medium">{permission.name}</p>
                    <p className="mt-0.5 text-[9px] text-muted-foreground">
                      Used by {grantedApps} sample app{grantedApps === 1 ? "" : "s"}
                    </p>
                    <span className="mt-2 flex items-center gap-1 text-[9px] font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      What it reveals <ChevronRight className="size-2.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader className="gap-4 pb-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Sample app catalog</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Fictional apps with illustrative permission data
                  </p>
                </div>
                <Badge variant="outline" className="border-dashed">
                  Not detected from your device
                </Badge>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search fictional apps…"
                    className="h-9 pl-9 text-xs"
                    aria-label="Search sample apps"
                  />
                </div>
                <NativeSelect
                  value={filter}
                  onChange={(event) => setFilter(event.target.value as AppFilter)}
                  aria-label="Filter apps by privacy concern"
                  className="h-9 w-full text-xs sm:w-44"
                >
                  <option value="all">All sample apps</option>
                  <option value="attention">Needs attention</option>
                  <option value="minimal">Minimal concern</option>
                </NativeSelect>
              </div>
            </CardHeader>
            <CardContent>
              {filteredApps.length === 0 ? (
                <EmptyState
                  icon={<Search />}
                  title="No sample apps match"
                  description="Try another app name or switch the privacy filter."
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setQuery("");
                        setFilter("all");
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-3 lg:grid-cols-2">
                  {filteredApps.map((app) => {
                    const unnecessary = unnecessaryCount(app);
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="group flex flex-col rounded-xl border border-border p-4 text-left transition-all hover:border-slate-300 hover:shadow-sm dark:hover:border-slate-600"
                      >
                        <div className="flex w-full items-start gap-3">
                          <span
                            className="grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-sm [&_svg]:size-5"
                            style={{ backgroundColor: app.color }}
                          >
                            <DynamicIcon name={app.icon} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-xs font-semibold">{app.name}</p>
                              <Badge
                                variant={unnecessary > 0 ? "warning" : "success"}
                                className="shrink-0 px-1.5 py-0 text-[8px]"
                              >
                                {unnecessary > 0
                                  ? `${unnecessary} to review`
                                  : "Low concern"}
                              </Badge>
                            </div>
                            <p className="mt-0.5 text-[10px] text-muted-foreground">
                              {app.category} · Last used {app.lastUsed.toLowerCase()}
                            </p>
                          </div>
                          <ChevronRight className="mt-1 size-3.5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1">
                          {app.permissions
                            .filter(
                              (permission) =>
                                permission.access === "allowed" ||
                                permission.access === "limited",
                            )
                            .slice(0, 4)
                            .map((permission) => {
                              const definition = permissionDefinitions.find(
                                (item) => item.id === permission.permission,
                              );
                              return (
                                <span
                                  key={permission.permission}
                                  className={cn(
                                    "rounded-md border px-1.5 py-0.5 text-[9px]",
                                    permission.necessary
                                      ? "border-border bg-muted/40 text-muted-foreground"
                                      : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300",
                                  )}
                                >
                                  {definition?.name ?? permission.permission}
                                </span>
                              );
                            })}
                          {app.permissions.filter(
                            (permission) =>
                              permission.access === "allowed" ||
                              permission.access === "limited",
                          ).length > 4 && (
                            <span className="rounded-md border border-border bg-muted/40 px-1.5 py-0.5 text-[9px] text-muted-foreground">
                              + more
                            </span>
                          )}
                        </div>
                        <p className="mt-3 line-clamp-2 text-[10px] leading-4 text-muted-foreground">
                          {app.observation}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <DemoNotice title="Why fictional examples?" icon={<Sparkles />}>
            {privacyLensDisclaimer}
          </DemoNotice>
        </div>

        <aside id="privacy-checklist" className="scroll-mt-24">
          <Card className="xl:sticky xl:top-[94px]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="size-4 text-emerald-500" />
                  Guided privacy checklist
                </CardTitle>
                <Badge variant="secondary">
                  {checklist.length}/{privacyChecklist.length}
                </Badge>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">
                Review your real device settings. These checks are stored locally.
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              <Progress
                value={checklistProgress}
                indicatorClassName="bg-emerald-500"
                className="mb-4 h-1.5"
              />
              <div className="space-y-2">
                {privacyChecklist.map((item, index) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-transparent p-2 transition-colors hover:border-border hover:bg-muted/40"
                  >
                    <Checkbox
                      checked={checklist.includes(item.id)}
                      onChange={() => toggleChecklist(item.id)}
                      className="mt-0.5"
                    />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-[10px] font-medium leading-4">
                        <span className="grid size-4 shrink-0 place-items-center rounded-full bg-muted text-[8px] text-muted-foreground">
                          {index + 1}
                        </span>
                        {item.title}
                      </span>
                      <span className="mt-0.5 block pl-[22px] text-[9px] leading-4 text-muted-foreground">
                        {item.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              {checklist.length === privacyChecklist.length ? (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5 text-[10px] leading-4 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                  Checklist complete. Revisit permissions periodically as apps change.
                </div>
              ) : (
                <p className="mt-3 border-t border-border pt-3 text-[9px] leading-4 text-muted-foreground">
                  This checklist does not change your real device. It is a guide for
                  you to use in your operating system settings.
                </p>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      <AppDetailsDialog
        app={selectedApp}
        onClose={() => setSelectedApp(null)}
        onPermissionClick={openPermission}
        onOpenGuide={() => {
          setSelectedApp(null);
          setGuideOpen(true);
        }}
      />

      <PermissionDialog
        permission={selectedPermission}
        onClose={() => setSelectedPermission(null)}
      />

      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="size-4 text-primary" />
              Device permission review guide
            </DialogTitle>
            <DialogDescription>
              These are general instructions for reviewing permissions on your own
              device. Exact menu names vary by operating system version and manufacturer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
            <button
              type="button"
              onClick={() => setGuidePlatform("ios")}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                guidePlatform === "ios"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground",
              )}
            >
              iPhone / iPad
            </button>
            <button
              type="button"
              onClick={() => setGuidePlatform("android")}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                guidePlatform === "android"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground",
              )}
            >
              Android
            </button>
          </div>
          <ol className="space-y-3">
            {(guidePlatform === "ios"
              ? [
                  "Open Settings → Privacy & Security.",
                  "Tap a category such as Camera, Microphone, or Contacts.",
                  "Review the apps listed. Turn off access for anything that does not need it.",
                  "Open Settings → Apps → [App] → Photos to choose selected photos.",
                  "Return to Settings → Notifications to reduce non-essential alerts.",
                  "Delete apps you no longer use.",
                ]
              : [
                  "Open Settings → Privacy → Permission manager.",
                  "Choose a permission such as Location or Contacts.",
                  "Review which apps have access and remove unnecessary grants.",
                  "Open an app's settings to switch location to approximate where possible.",
                  "Use Settings → Notifications to turn off promotional alerts.",
                  "Uninstall unused apps from Settings → Apps.",
                ]
            ).map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-xs leading-5">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 text-[9px] font-semibold text-primary">
                  {index + 1}
                </span>
                <span className="text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
          <DemoNotice title="This guide does not change anything automatically" variant="info">
            Digital Doppelgänger cannot access your device settings in this prototype.
            You are always in control of the changes you make.
          </DemoNotice>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGuideOpen(false)}>
              Close guide
            </Button>
            <Button
              onClick={() => {
                setGuideOpen(false);
                document
                  .getElementById("privacy-checklist")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Go to checklist
              <ArrowRight />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PermissionDialog({
  permission,
  onClose,
}: {
  permission: PermissionDefinition | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={Boolean(permission)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {permission && (
          <>
            <DialogHeader>
              <span className="mb-2 grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
                <DynamicIcon name={permission.icon} className="size-5" />
              </span>
              <DialogTitle>{permission.name} permission</DialogTitle>
              <DialogDescription>{permission.description}</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="rounded-lg border border-amber-200/70 bg-amber-50/60 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-800 dark:text-amber-300">
                  <TriangleAlert className="size-3" />
                  What it can reveal
                </p>
                <p className="mt-1.5 text-xs leading-5 text-amber-900/80 dark:text-amber-100/80">
                  {permission.risk}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200/70 bg-emerald-50/60 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-800 dark:text-emerald-300">
                  <ShieldCheck className="size-3" />
                  Practical guidance
                </p>
                <p className="mt-1.5 text-xs leading-5 text-emerald-900/80 dark:text-emerald-100/80">
                  {permission.guidance}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function AppDetailsDialog({
  app,
  onClose,
  onPermissionClick,
  onOpenGuide,
}: {
  app: FictionalApp | null;
  onClose: () => void;
  onPermissionClick: (permission: PermissionId) => void;
  onOpenGuide: () => void;
}) {
  return (
    <Dialog open={Boolean(app)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        {app && (
          <>
            <DialogHeader>
              <div className="mb-2 flex items-center gap-3">
                <span
                  className="grid size-11 place-items-center rounded-xl text-white shadow-sm [&_svg]:size-5"
                  style={{ backgroundColor: app.color }}
                >
                  <DynamicIcon name={app.icon} />
                </span>
                <div>
                  <DialogTitle>{app.name}</DialogTitle>
                  <p className="text-[11px] text-muted-foreground">{app.category}</p>
                </div>
              </div>
              <DialogDescription>
                Fictional app profile. The permissions below are invented for this
                demonstration and do not reflect your device.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2 sm:grid-cols-2">
              {app.permissions.map((permission) => {
                const definition = permissionDefinitions.find(
                  (item) => item.id === permission.permission,
                );
                return (
                  <button
                    key={permission.permission}
                    type="button"
                    onClick={() => onPermissionClick(permission.permission)}
                    className="group rounded-lg border border-border p-3 text-left transition-colors hover:bg-muted/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[11px] font-medium">
                        <DynamicIcon
                          name={definition?.icon ?? "Shield"}
                          className="size-3.5 text-muted-foreground"
                        />
                        {definition?.name}
                      </span>
                      <Badge
                        variant={
                          permission.access === "denied"
                            ? "success"
                            : permission.access === "ask"
                              ? "secondary"
                              : permission.necessary
                                ? "outline"
                                : "warning"
                        }
                        className="px-1.5 py-0 text-[8px]"
                      >
                        {accessLabel[permission.access]}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">
                      {permission.note}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1 text-[9px] font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      Permission details <ChevronRight className="size-2.5" />
                    </p>
                  </button>
                );
              })}
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                Privacy observation
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {app.observation}
              </p>
            </div>
            <div className="rounded-lg border border-blue-200/70 bg-blue-50/50 p-3 dark:border-blue-900/50 dark:bg-blue-950/30">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-blue-800 dark:text-blue-300">
                Suggested action
              </p>
              <p className="mt-1 text-xs leading-5 text-blue-900/80 dark:text-blue-100/80">
                {app.suggestedAction}
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button onClick={onOpenGuide}>
                <Smartphone />
                Review on my device
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
