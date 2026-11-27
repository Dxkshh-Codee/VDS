"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowRight,
  AtSign,
  BadgeCheck,
  BriefcaseBusiness,
  Camera,
  CheckCircle2,
  Eye,
  Fingerprint,
  Globe,
  History,
  Info,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  UserRoundSearch,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { Avatar } from "@/components/shared/avatar";
import { DemoNotice } from "@/components/shared/demo-notice";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NativeSelect } from "@/components/ui/select";
import {
  confidenceCopy,
  identityDisclaimer,
  identityReportingGuides,
} from "@/data/identity";
import { useAppStore } from "@/store/app-store";
import { RelativeTime } from "@/components/shared/relative-time";
import { cn, generateId, sleep } from "@/lib/utils";
import type {
  IdentityPlatform,
  ImpersonationMatch,
  MatchConfidence,
  MatchStatus,
  MonitoredProfile,
} from "@/types";

const profileSchema = z.object({
  username: z
    .string()
    .min(2, "Enter at least 2 characters.")
    .max(40, "Keep the username under 40 characters."),
  platform: z.enum([
    "Instagram",
    "X",
    "Facebook",
    "LinkedIn",
    "TikTok",
    "Threads",
    "Other",
  ]),
  profileUrl: z.string().refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a full public profile URL including https://"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const platformMeta: Record<
  IdentityPlatform,
  { icon: typeof Camera; color: string; short: string }
> = {
  Instagram: { icon: Camera, color: "#ec4899", short: "IG" },
  X: { icon: AtSign, color: "#111827", short: "X" },
  Facebook: { icon: Globe, color: "#1877f2", short: "FB" },
  LinkedIn: { icon: BriefcaseBusiness, color: "#0a66c2", short: "in" },
  TikTok: { icon: Camera, color: "#0f172a", short: "TT" },
  Threads: { icon: AtSign, color: "#111827", short: "@" },
  Other: { icon: Globe, color: "#64748b", short: "•" },
};

const statusMeta: Record<
  MatchStatus,
  { label: string; variant: "default" | "success" | "warning" | "outline" | "danger" }
> = {
  new: { label: "New", variant: "default" },
  reviewing: { label: "Reviewing", variant: "warning" },
  dismissed: { label: "Dismissed", variant: "outline" },
  reported: { label: "Reported", variant: "success" },
};

const confidenceMeta: Record<MatchConfidence, { variant: "danger" | "warning" | "outline"; bar: string }> = {
  high: { variant: "danger", bar: "bg-rose-500" },
  medium: { variant: "warning", bar: "bg-amber-500" },
  low: { variant: "outline", bar: "bg-slate-400" },
};

const matchFilters: { value: MatchStatus | "all"; label: string }[] = [
  { value: "all", label: "All matches" },
  { value: "new", label: "New" },
  { value: "reviewing", label: "Reviewing" },
  { value: "reported", label: "Reported" },
  { value: "dismissed", label: "Dismissed" },
];

export function IdentityView() {
  const profiles = useAppStore((state) => state.monitoredProfiles);
  const matches = useAppStore((state) => state.impersonationMatches);
  const addProfile = useAppStore((state) => state.addMonitoredProfile);
  const updateProfile = useAppStore((state) => state.updateMonitoredProfile);
  const removeProfile = useAppStore((state) => state.removeMonitoredProfile);
  const updateMatchStatus = useAppStore((state) => state.updateMatchStatus);
  const user = useAppStore((state) => state.profile);

  const [addOpen, setAddOpen] = useState(false);
  const [referencePhoto, setReferencePhoto] = useState<File | null>(null);
  const [scanning, setScanning] = useState(false);
  const [matchFilter, setMatchFilter] = useState<MatchStatus | "all">("all");
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [reportGuideFor, setReportGuideFor] = useState<ImpersonationMatch | null>(null);
  const [removeProfileTarget, setRemoveProfileTarget] = useState<MonitoredProfile | null>(
    null,
  );

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: "",
      platform: "Instagram",
      profileUrl: "",
    },
  });

  const selectedMatch = matches.find((match) => match.id === selectedMatchId) ?? null;
  const newMatches = matches.filter((match) => match.status === "new").length;
  const reviewedMatches = matches.filter((match) => match.status !== "new").length;
  const filteredMatches =
    matchFilter === "all"
      ? matches
      : matches.filter((match) => match.status === matchFilter);

  const history = useMemo(() => {
    const entries = [
      ...profiles.map((profile) => ({
        id: `added-${profile.id}`,
        title: `Started monitoring @${profile.username}`,
        description: `${profile.platform} · fictional profile`,
        time: profile.addedAt,
        icon: Plus,
      })),
      ...profiles.map((profile) => ({
        id: `check-${profile.id}`,
        title: `Demo check completed for @${profile.username}`,
        description: `${profile.platform} · local simulation, no live lookup`,
        time: profile.lastCheckedAt,
        icon: RefreshCw,
      })),
      ...matches.map((match) => ({
        id: `match-${match.id}`,
        title: `Similar username detected: ${match.similarUsername}`,
        description: `${match.platform} · ${confidenceCopy[match.confidence].label} · ${match.similarity}%`,
        time: match.detectedAt,
        icon: UserRoundSearch,
      })),
      ...matches
        .filter((match) => match.reviewedAt)
        .map((match) => ({
          id: `review-${match.id}`,
          title: `Match marked ${statusMeta[match.status].label.toLowerCase()}`,
          description: match.similarUsername,
          time: match.reviewedAt!,
          icon: statusMeta[match.status].variant === "success" ? CheckCircle2 : Eye,
        })),
    ];
    return entries
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 7);
  }, [profiles, matches]);

  function handleAddOpenChange(open: boolean) {
    setAddOpen(open);
    if (open) {
      setReferencePhoto(null);
      form.reset();
    }
  }

  function onAddProfile(values: ProfileFormValues) {
    const profile: MonitoredProfile = {
      id: generateId("profile"),
      username: values.username.replace(/^@/, "").trim(),
      platform: values.platform,
      profileUrl: values.profileUrl,
      addedAt: new Date().toISOString(),
      lastCheckedAt: new Date().toISOString(),
      status: "monitoring",
      matches: 0,
      referencePhotoName: referencePhoto?.name,
    };
    addProfile(profile);
    setAddOpen(false);
    toast.success("Sample profile added to the demo monitor", {
      description: referencePhoto
        ? "The reference photo preview stays in this session only and is not stored."
        : "No live lookup is performed. You can now run a demo check.",
    });
  }

  async function runDemoScan() {
    if (profiles.length === 0) {
      toast.error("Add a monitored profile first.");
      return;
    }
    setScanning(true);
    await sleep(1300);
    const now = new Date().toISOString();
    profiles.forEach((profile) => {
      updateProfile(profile.id, {
        lastCheckedAt: now,
        status: profile.status,
      });
    });
    setScanning(false);
    toast.success("Demo identity check completed", {
      description: `${profiles.length} fictional profile${profiles.length === 1 ? "" : "s"} checked locally. No live platform search occurred.`,
    });
  }

  function changeMatchStatus(match: ImpersonationMatch, status: MatchStatus) {
    updateMatchStatus(match.id, status);
    toast.success(`Match marked ${statusMeta[status].label.toLowerCase()}`, {
      description: "This status is stored locally in the demo workspace.",
    });
  }

  const activeProfiles = profiles.filter((profile) => profile.status === "monitoring").length;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Digital Doppelgänger"
        title="Your identity, under watch."
        description="Track the public usernames you choose and review fictional similarity matches. This is an awareness workflow, not a live search of social platforms."
        sample
        actions={
          <>
            <Button variant="outline" onClick={runDemoScan} loading={scanning}>
              {!scanning && <RefreshCw />}
              {scanning ? "Checking demo…" : "Run demo check"}
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <Plus />
              Add monitored profile
            </Button>
          </>
        }
      />

      <section className="relative overflow-hidden rounded-2xl bg-[#0c1424] text-white">
        <div className="subtle-grid pointer-events-none absolute inset-0 opacity-35" />
        <div className="pointer-events-none absolute right-0 top-0 h-full w-[48%] bg-[radial-gradient(circle_at_65%_45%,rgba(139,92,246,0.2),transparent_60%)]" />
        <div className="pointer-events-none absolute -right-20 -top-24 size-[360px] rounded-full border border-white/[0.06]" />
        <div className="pointer-events-none absolute right-12 top-10 size-[200px] rounded-full border border-white/[0.06]" />
        <div className="relative grid gap-7 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="navy" className="gap-1.5">
                <span className="size-1.5 rounded-full bg-violet-300" />
                Demo monitor active
              </Badge>
              <span className="text-[10px] text-slate-500">
                Fictional results · no live platform access
              </span>
            </div>
            <div className="mt-5 flex items-start gap-4">
              <span className="hidden size-14 shrink-0 place-items-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-300 sm:grid">
                <Fingerprint className="size-7" />
              </span>
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  {profiles.length} public {profiles.length === 1 ? "identity" : "identities"} monitored.
                </h2>
                <p className="mt-2 max-w-xl text-xs leading-5 text-slate-400">
                  {newMatches > 0
                    ? `${newMatches} fictional similarity ${newMatches === 1 ? "match needs" : "matches need"} review. Similarity is a prompt to look closer — not proof of impersonation.`
                    : "No new fictional matches in this demo workspace. You can still review your monitoring history and profiles."}
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="bg-white text-slate-900 hover:bg-violet-50"
                onClick={() =>
                  document
                    .getElementById("identity-matches")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Review matches
                <ArrowRight />
              </Button>
              <Button
                asChild
                size="sm"
                variant="ghost"
                className="border border-white/10 text-slate-200 hover:bg-white/[0.06] hover:text-white"
              >
                <a href="#identity-history">
                  <History />
                  Monitoring history
                </a>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 lg:w-[330px]">
            {[
              { label: "Profiles", value: profiles.length, detail: `${activeProfiles} active` },
              { label: "New matches", value: newMatches, detail: "Needs review" },
              { label: "Reviewed", value: reviewedMatches, detail: "Local status" },
            ].map((stat) => (
              <div key={stat.label} className="bg-[#0c1424]/90 p-4">
                <p className="font-tabular text-2xl font-semibold">{stat.value}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">{stat.label}</p>
                <p className="mt-2 text-[9px] text-slate-600">{stat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader className="flex-row items-center justify-between gap-3 pb-3">
              <div>
                <CardTitle>Monitored profiles</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Usernames you have added to this local demonstration
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setAddOpen(true)}>
                <Plus />
                Add
              </Button>
            </CardHeader>
            <CardContent>
              {profiles.length === 0 ? (
                <EmptyState
                  icon={<Fingerprint />}
                  title="No profiles monitored"
                  description="Add a public username and profile URL to demonstrate the identity monitoring workflow."
                  action={
                    <Button size="sm" onClick={() => setAddOpen(true)}>
                      <Plus />
                      Add a profile
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {profiles.map((profile) => {
                    const meta = platformMeta[profile.platform];
                    const PlatformIcon = meta.icon;
                    const profileMatches = matches.filter(
                      (match) => match.monitoredProfileId === profile.id,
                    );
                    return (
                      <div
                        key={profile.id}
                        className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-slate-300 dark:hover:border-slate-600"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="grid size-9 shrink-0 place-items-center rounded-xl text-white [&_svg]:size-4"
                              style={{ backgroundColor: meta.color }}
                            >
                              <PlatformIcon />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold">
                                @{profile.username}
                              </p>
                              <p className="text-[10px] text-muted-foreground">
                                {profile.platform}
                              </p>
                            </div>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                type="button"
                                aria-label={`Manage ${profile.username}`}
                                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                              >
                                <MoreHorizontal className="size-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onSelect={() =>
                                  updateProfile(profile.id, {
                                    status:
                                      profile.status === "monitoring"
                                        ? "paused"
                                        : "monitoring",
                                  })
                                }
                              >
                                {profile.status === "monitoring" ? (
                                  <>
                                    <Pause />
                                    Pause monitoring
                                  </>
                                ) : (
                                  <>
                                    <Play />
                                    Resume monitoring
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => {
                                  updateProfile(profile.id, {
                                    lastCheckedAt: new Date().toISOString(),
                                  });
                                  toast.success("Demo check timestamp updated");
                                }}
                              >
                                <RefreshCw />
                                Check now (demo)
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                destructive
                                onSelect={() => setRemoveProfileTarget(profile)}
                              >
                                <Trash2 />
                                Remove profile
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={profile.status === "monitoring" ? "success" : "outline"}
                            className="px-1.5 py-0 text-[8px]"
                          >
                            {profile.status === "monitoring" ? "Monitoring" : "Paused"}
                          </Badge>
                          <Badge variant="secondary" className="px-1.5 py-0 text-[8px]">
                            {profileMatches.length} match
                            {profileMatches.length === 1 ? "" : "es"}
                          </Badge>
                          {profile.referencePhotoName && (
                            <Badge variant="violet" className="px-1.5 py-0 text-[8px]">
                              Photo ref
                            </Badge>
                          )}
                        </div>
                        <p className="mt-2.5 truncate text-[9px] text-muted-foreground">
                          {profile.profileUrl}
                        </p>
                        <p className="mt-2 text-[9px] text-muted-foreground">
                          Last demo check{" "}
                          <RelativeTime date={profile.lastCheckedAt} />
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            document
                              .getElementById("identity-matches")
                              ?.scrollIntoView({ behavior: "smooth" })
                          }
                          className="mt-3 flex items-center gap-1 text-[9px] font-medium text-primary opacity-70 transition-opacity hover:opacity-100"
                        >
                          View sample matches <ArrowRight className="size-2.5" />
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setAddOpen(true)}
                    className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/15 p-4 text-center transition-colors hover:border-primary/40 hover:bg-primary/[0.025]"
                  >
                    <span className="grid size-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground">
                      <Plus className="size-4" />
                    </span>
                    <span className="text-[10px] font-medium">Add another profile</span>
                    <span className="max-w-[160px] text-[9px] leading-4 text-muted-foreground">
                      Public username, URL, and optional reference photo
                    </span>
                  </button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card id="identity-matches" className="scroll-mt-24">
            <CardHeader className="gap-3 pb-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>Similarity matches</CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Fictional detection results for review practice
                  </p>
                </div>
                <Badge variant="outline" className="border-dashed">
                  Not live platform data
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchFilters.map((item) => {
                  const count =
                    item.value === "all"
                      ? matches.length
                      : matches.filter((match) => match.status === item.value).length;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setMatchFilter(item.value)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[9px] font-medium transition-colors",
                        matchFilter === item.value
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                      <span className="ml-1 opacity-60">{count}</span>
                    </button>
                  );
                })}
              </div>
            </CardHeader>
            <CardContent>
              {filteredMatches.length === 0 ? (
                <EmptyState
                  icon={<Search />}
                  title="No matches in this view"
                  description="Try another status filter, or run the demo check to update profile timestamps. This prototype does not query live platforms."
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setMatchFilter("all")}
                    >
                      Show all matches
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-3 lg:grid-cols-2">
                  {filteredMatches.map((match) => {
                    const profile = profiles.find(
                      (item) => item.id === match.monitoredProfileId,
                    );
                    const meta = platformMeta[match.platform];
                    const PlatformIcon = meta.icon;
                    const confidence = confidenceCopy[match.confidence];
                    const status = statusMeta[match.status];
                    return (
                      <div
                        key={match.id}
                        className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-slate-300 dark:hover:border-slate-600"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="grid size-9 shrink-0 place-items-center rounded-full text-white [&_svg]:size-4"
                              style={{ backgroundColor: meta.color }}
                            >
                              <PlatformIcon />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold">
                                {match.similarUsername}
                              </p>
                              <p className="text-[9px] text-muted-foreground">
                                {match.platform} · compared with @
                                {profile?.username ?? "profile"}
                              </p>
                            </div>
                          </div>
                          <Badge variant={status.variant} className="shrink-0 px-1.5 py-0 text-[8px]">
                            {status.label}
                          </Badge>
                        </div>

                        <div className="mt-4 space-y-2">
                          <div className="flex items-center justify-between text-[9px]">
                            <span className="text-muted-foreground">Username similarity</span>
                            <span className="font-semibold">{match.similarity}%</span>
                          </div>
                          <Progress
                            value={match.similarity}
                            className="h-1"
                            indicatorClassName={confidenceMeta[match.confidence].bar}
                          />
                          <div className="flex items-center justify-between text-[9px]">
                            <span className="text-muted-foreground">Photo similarity</span>
                            <span className="font-semibold">{match.photoSimilarity}%</span>
                          </div>
                          <Progress
                            value={match.photoSimilarity}
                            className="h-1"
                            indicatorClassName="bg-violet-400"
                          />
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={confidenceMeta[match.confidence].variant}
                            className="px-1.5 py-0 text-[8px]"
                          >
                            {confidence.label}
                          </Badge>
                          <span className="text-[9px] text-muted-foreground">
                            <RelativeTime date={match.detectedAt} />
                          </span>
                        </div>

                        <p className="mt-2.5 line-clamp-2 text-[10px] leading-4 text-muted-foreground">
                          {match.indicators[0]}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                          <button
                            type="button"
                            onClick={() => setSelectedMatchId(match.id)}
                            className="flex items-center gap-1 text-[9px] font-semibold text-primary hover:underline"
                          >
                            Review evidence
                            <ArrowRight className="size-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setReportGuideFor(match)}
                            className="flex items-center gap-1 text-[9px] font-medium text-muted-foreground hover:text-foreground"
                          >
                            <ShieldAlert className="size-2.5" />
                            Reporting guide
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-[94px] xl:self-start">
          <Card id="identity-history" className="scroll-mt-24">
            <CardHeader className="flex-row items-center justify-between gap-2 pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <History className="size-4 text-violet-500" />
                Monitoring history
              </CardTitle>
              <Badge variant="secondary">Local</Badge>
            </CardHeader>
            <CardContent className="pt-0">
              {history.length === 0 ? (
                <p className="py-6 text-center text-[10px] text-muted-foreground">
                  Monitoring events will appear here.
                </p>
              ) : (
                <div className="relative space-y-0">
                  <div className="absolute bottom-2 left-[11px] top-2 w-px bg-border" />
                  {history.map((entry) => {
                    const Icon = entry.icon;
                    return (
                      <div key={entry.id} className="relative flex gap-3 py-2">
                        <span className="relative z-10 grid size-[23px] shrink-0 place-items-center rounded-full border border-border bg-card text-muted-foreground [&_svg]:size-3">
                          <Icon />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-medium leading-4">{entry.title}</p>
                          <p className="mt-0.5 text-[9px] leading-4 text-muted-foreground">
                            {entry.description}
                          </p>
                          <p className="mt-0.5 text-[8px] text-muted-foreground/60">
                            <RelativeTime date={entry.time} />
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="mt-2 border-t border-border pt-2.5 text-[9px] leading-4 text-muted-foreground">
                History is derived from local demo actions in this browser.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Info className="size-4 text-blue-500" />
                Before you report
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              {[
                "Check whether the account is a parody, fan, or business account.",
                "Look for copied bio text, links, and profile photos.",
                "Record the profile URL and relevant timestamps.",
                "Use the platform's official reporting flow.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-[10px] leading-4 text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-emerald-500" />
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>

          <DemoNotice title="Similarity is not proof" variant="warning">
            {identityDisclaimer}
          </DemoNotice>
        </aside>
      </div>

      <AddProfileDialog
        open={addOpen}
        onOpenChange={handleAddOpenChange}
        form={form}
        referencePhoto={referencePhoto}
        setReferencePhoto={setReferencePhoto}
        onSubmit={onAddProfile}
      />

      <MatchReviewDialog
        match={selectedMatch}
        profileName={user.name}
        onClose={() => setSelectedMatchId(null)}
        onChangeStatus={changeMatchStatus}
        onOpenReportGuide={(match) => {
          setSelectedMatchId(null);
          setReportGuideFor(match);
        }}
      />

      <ReportGuideDialog
        match={reportGuideFor}
        onClose={() => setReportGuideFor(null)}
        onMarkReported={(match) => {
          changeMatchStatus(match, "reported");
          setReportGuideFor(null);
        }}
      />

      <Dialog
        open={Boolean(removeProfileTarget)}
        onOpenChange={(open) => !open && setRemoveProfileTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove monitored profile?</DialogTitle>
            <DialogDescription>
              This removes @{removeProfileTarget?.username} and its sample matches
              from local demo storage. It does not affect any real account.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveProfileTarget(null)}>
              Keep profile
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!removeProfileTarget) return;
                removeProfile(removeProfileTarget.id);
                toast.success("Monitored profile removed from the demo");
                setRemoveProfileTarget(null);
              }}
            >
              <Trash2 />
              Remove profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AddProfileDialog({
  open,
  onOpenChange,
  form,
  referencePhoto,
  setReferencePhoto,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: ReturnType<typeof useForm<ProfileFormValues>>;
  referencePhoto: File | null;
  setReferencePhoto: (file: File | null) => void;
  onSubmit: (values: ProfileFormValues) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Fingerprint className="size-4 text-violet-500" />
            Add a monitored profile
          </DialogTitle>
          <DialogDescription>
            Add a public username and URL to this fictional monitoring workspace.
            No live lookup is performed and no profile is contacted.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="identity-username">Public username</Label>
              <Input
                id="identity-username"
                placeholder="your.public.handle"
                {...register("username")}
                aria-invalid={Boolean(errors.username)}
              />
              {errors.username && (
                <p className="text-[10px] text-danger">{errors.username.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="identity-platform">Platform</Label>
              <NativeSelect id="identity-platform" {...register("platform")}>
                {Object.keys(platformMeta).map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="identity-url">Public profile URL</Label>
            <Input
              id="identity-url"
              placeholder="https://example.com/@your.handle"
              {...register("profileUrl")}
              aria-invalid={Boolean(errors.profileUrl)}
            />
            {errors.profileUrl ? (
              <p className="text-[10px] text-danger">{errors.profileUrl.message}</p>
            ) : (
              <p className="text-[9px] leading-4 text-muted-foreground">
                Use a public URL. The prototype stores it locally but never opens or
                fetches it.
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Reference profile photograph (optional)</Label>
            <FileDropzone
              file={referencePhoto}
              onFile={setReferencePhoto}
              accept="image/png,image/jpeg,image/webp"
              maxSize={5 * 1024 * 1024}
              label="Drop a reference photo"
              description="Preview only — the image is not stored or uploaded"
              onError={(message) => toast.error(message)}
            />
            <p className="flex items-start gap-1.5 text-[9px] leading-4 text-muted-foreground">
              <Info className="mt-0.5 size-3 shrink-0" />
              For privacy, the demo stores only the file name. The image itself stays
              in memory for this session and is never sent anywhere.
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <Plus />
              Add to demo monitor
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function MatchReviewDialog({
  match,
  profileName,
  onClose,
  onChangeStatus,
  onOpenReportGuide,
}: {
  match: ImpersonationMatch | null;
  profileName: string;
  onClose: () => void;
  onChangeStatus: (match: ImpersonationMatch, status: MatchStatus) => void;
  onOpenReportGuide: (match: ImpersonationMatch) => void;
}) {
  return (
    <Dialog open={Boolean(match)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        {match && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserRoundSearch className="size-4 text-violet-500" />
                Review similarity match
              </DialogTitle>
              <DialogDescription>
                Fictional evidence for review practice. Similarity is not proof of
                impersonation.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div className="rounded-xl border border-border p-3 text-center">
                <div className="mx-auto w-fit">
                  <Avatar name={profileName} size="lg" />
                </div>
                <p className="mt-2 text-xs font-semibold">{profileName}</p>
                <p className="text-[9px] text-muted-foreground">Your reference profile</p>
                <Badge variant="secondary" className="mt-2 px-1.5 py-0 text-[8px]">
                  Monitored
                </Badge>
              </div>
              <div className="flex items-center justify-center">
                <div className="flex size-10 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-semibold text-muted-foreground">
                  {match.similarity}%
                </div>
              </div>
              <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-3 text-center dark:border-amber-900/50 dark:bg-amber-950/20">
                <div className="mx-auto w-fit">
                  <Avatar
                    name={match.similarUsername}
                    size="lg"
                    color={platformMeta[match.platform].color}
                  />
                </div>
                <p className="mt-2 truncate text-xs font-semibold">{match.similarUsername}</p>
                <p className="text-[9px] text-muted-foreground">{match.platform} · sample</p>
                <Badge variant="warning" className="mt-2 px-1.5 py-0 text-[8px]">
                  {confidenceCopy[match.confidence].label}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-border p-3">
                <p className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                  Username similarity
                </p>
                <p className="mt-1 font-tabular text-lg font-semibold">{match.similarity}%</p>
                <Progress
                  value={match.similarity}
                  className="mt-2 h-1"
                  indicatorClassName={confidenceMeta[match.confidence].bar}
                />
              </div>
              <div className="rounded-lg border border-border p-3">
                <p className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                  Photo similarity
                </p>
                <p className="mt-1 font-tabular text-lg font-semibold">
                  {match.photoSimilarity}%
                </p>
                <Progress
                  value={match.photoSimilarity}
                  className="mt-2 h-1"
                  indicatorClassName="bg-violet-400"
                />
              </div>
            </div>

            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                Demo indicators
              </p>
              <div className="space-y-1.5">
                {match.indicators.map((indicator) => (
                  <div
                    key={indicator}
                    className="flex items-start gap-2 rounded-lg border border-border p-2.5 text-[10px] leading-4 text-muted-foreground"
                  >
                    <AlertTriangle className="mt-0.5 size-3 shrink-0 text-amber-500" />
                    {indicator}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-3 text-[10px] leading-4 text-muted-foreground">
              <p className="font-medium text-foreground">Recommended next steps</p>
              <p className="mt-1">
                Check the profile in context, ask people who know you whether they
                recognize it, save evidence, and use the platform&apos;s official
                reporting flow if needed. Do not confront the account.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={() => onChangeStatus(match, "dismissed")}
              >
                Dismiss match
              </Button>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => onOpenReportGuide(match)}>
                  <ShieldAlert />
                  Reporting guide
                </Button>
                {match.status === "new" && (
                  <Button
                    size="sm"
                    onClick={() => onChangeStatus(match, "reviewing")}
                  >
                    <Eye />
                    Mark reviewing
                  </Button>
                )}
                {match.status !== "reported" && match.status !== "dismissed" && (
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => {
                      onChangeStatus(match, "reported");
                      onClose();
                    }}
                  >
                    <BadgeCheck />
                    Mark reported
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ReportGuideDialog({
  match,
  onClose,
  onMarkReported,
}: {
  match: ImpersonationMatch | null;
  onClose: () => void;
  onMarkReported: (match: ImpersonationMatch) => void;
}) {
  const guide =
    identityReportingGuides.find((item) => item.platform === match?.platform) ??
    identityReportingGuides[0];

  return (
    <Dialog open={Boolean(match)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {match && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShieldAlert className="size-4 text-amber-500" />
                Reporting guidance · {match.platform}
              </DialogTitle>
              <DialogDescription>
                General instructions for the platform&apos;s own reporting flow. This
                prototype cannot submit a report for you.
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                Sample account
              </p>
              <p className="mt-1 text-xs font-medium">{match.similarUsername}</p>
              <p className="mt-0.5 break-all text-[9px] text-muted-foreground">
                {match.profileUrl}
              </p>
            </div>
            <ol className="space-y-3">
              {guide.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-xs leading-5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary/10 text-[9px] font-semibold text-primary">
                    {index + 1}
                  </span>
                  <span className="text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
            <DemoNotice title="No report is sent by this prototype">
              Platform menus and requirements can change. Confirm the current process
              in the platform&apos;s help center. Never share passwords or one-time
              codes with anyone who offers to &ldquo;help&rdquo; with a report.
            </DemoNotice>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="success"
                onClick={() => onMarkReported(match)}
              >
                <CheckCircle2 />
                Record as reported
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
