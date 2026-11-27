"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Fingerprint,
  KeyRound,
  MessageSquareWarning,
  Network,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Swords,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { DemoNotice } from "@/components/shared/demo-notice";
import { useAppStore } from "@/store/app-store";
import {
  dashboardStats,
  recommendations,
  recentActivity,
  securityEvents,
  threatCategories,
  weeklyActivity,
} from "@/data/dashboard";
import { DynamicIcon, getIcon } from "@/components/layout/icon-map";
import { ClientDate, RelativeTime } from "@/components/shared/relative-time";
import { cn } from "@/lib/utils";
import type { ActivityEvent } from "@/types";

const quickActions = [
  {
    title: "Analyze a suspicious message",
    description: "Check a text, email, link, or screenshot for warning signs.",
    href: "/cybersense",
    icon: MessageSquareWarning,
    className: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300",
  },
  {
    title: "Scan an image",
    description: "Find and redact sensitive details before sharing.",
    href: "/privacy-radar",
    icon: ScanSearch,
    className: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  {
    title: "Check identity monitoring",
    description: "Review fictional similarity matches on your profiles.",
    href: "/identity",
    icon: Fingerprint,
    className: "bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300",
  },
  {
    title: "Start a security simulation",
    description: "Practice a safer decision in a fictional scenario.",
    href: "/simulator",
    icon: Swords,
    className: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300",
  },
];

const monthlyActivity = [
  { day: "Week 1", analyses: 68, scans: 22, reviews: 18 },
  { day: "Week 2", analyses: 86, scans: 31, reviews: 24 },
  { day: "Week 3", analyses: 74, scans: 27, reviews: 29 },
  { day: "Week 4", analyses: 112, scans: 39, reviews: 34 },
];

const recIcons: Record<string, LucideIcon> = {
  KeyRound,
  Eye: getIcon("Eye"),
  ShieldCheck,
  Users,
};

export function DashboardView() {
  const [range, setRange] = useState<"7d" | "4w">("7d");
  const cyberSenseHistory = useAppStore((state) => state.cyberSenseHistory);
  const monitoredProfiles = useAppStore((state) => state.monitoredProfiles);
  const impersonationMatches = useAppStore((state) => state.impersonationMatches);
  const radarScans = useAppStore((state) => state.radarScans);
  const simulatorAnswers = useAppStore((state) => state.simulatorAnswers);
  const verifications = useAppStore((state) => state.verifications);
  const profile = useAppStore((state) => state.profile);
  const privacyChecklist = useAppStore((state) => state.privacyChecklist);

  const newMatches = impersonationMatches.filter((match) => match.status === "new").length;
  const learningPoints = simulatorAnswers.reduce((sum, answer) => sum + answer.points, 0);
  const learningScore = Math.min(1000, dashboardStats.learningBase + learningPoints);
  const completedScenarios = new Set(simulatorAnswers.map((answer) => answer.scenarioId)).size;
  const firstName = profile.name.split(" ")[0];

  const activityFeed = useMemo(() => {
    const dynamic: ActivityEvent[] = [
      ...cyberSenseHistory.slice(0, 2).map((analysis) => ({
        id: analysis.id,
        title: "CyberSense analysis completed",
        description: `${analysis.title} · ${analysis.riskLevel} risk demo result`,
        time: "",
        timestamp: analysis.analyzedAt,
        type: "analysis" as const,
        href: "/cybersense",
      })),
      ...radarScans.slice(0, 1).map((scan) => ({
        id: scan.id,
        title: "Privacy Radar scan completed",
        description: `${scan.detectionCount} demo regions marked in ${scan.fileName}`,
        time: "",
        timestamp: scan.scannedAt,
        type: "scan" as const,
        href: "/privacy-radar",
      })),
      ...verifications.slice(0, 1).map((verification) => ({
        id: verification.id,
        title: `Trust Circle request ${verification.status}`,
        description: `${verification.contactName} · ${verification.channel}`,
        time: "",
        timestamp: verification.resolvedAt ?? verification.requestedAt,
        type: "verification" as const,
        href: "/trust-circle",
      })),
    ];
    return [...dynamic, ...recentActivity].slice(0, 5);
  }, [cyberSenseHistory, radarScans, verifications]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-[#0c1424] text-white shadow-[0_18px_50px_-24px_rgba(15,23,42,0.55)]">
        <div className="subtle-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[55%] bg-[radial-gradient(circle_at_72%_45%,rgba(59,130,246,0.18),transparent_58%)]" />
        <div className="pointer-events-none absolute -right-24 top-1/2 hidden -translate-y-1/2 md:block">
          <div className="relative size-[340px] rounded-full border border-white/[0.06]">
            <div className="absolute inset-10 rounded-full border border-white/[0.06]" />
            <div className="absolute inset-24 rounded-full border border-white/[0.08]" />
            <div className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/80 shadow-[0_0_20px_rgba(96,165,250,0.7)]" />
            <div className="absolute left-[27%] top-[29%] size-1.5 rounded-full bg-violet-400" />
            <div className="absolute bottom-[22%] right-[18%] size-1.5 rounded-full bg-blue-300" />
            <div className="absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-transparent via-white/[0.08] to-transparent" />
            <div className="absolute left-0 top-1/2 h-px w-full bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
          </div>
        </div>

        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_320px] lg:items-end lg:p-9">
          <div>
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-blue-200">
                <ClientDate />
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-slate-400">
                Demo workspace
              </span>
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              {firstName}&apos;s security overview
            </p>
            <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.04em] sm:text-[42px]">
              Welcome back.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Your digital world deserves better protection. Here&apos;s what the
              fictional demo workspace found this week.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button asChild variant="secondary" className="bg-white text-slate-900 hover:bg-blue-50">
                <Link href="/identity">
                  Review {newMatches} new {newMatches === 1 ? "match" : "matches"}
                  <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="border border-white/10 text-slate-200 hover:bg-white/[0.06] hover:text-white"
              >
                <Link href="/cybersense">
                  <MessageSquareWarning />
                  Analyze a message
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative rounded-xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[11px] font-medium text-slate-300">
                <Sparkles className="size-3.5 text-violet-300" />
                This week&apos;s demo focus
              </span>
              <Badge variant="navy">Sample</Badge>
            </div>
            <p className="mt-3 text-sm font-medium leading-5 text-white">
              Verify unusual financial requests through an independent channel.
            </p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-[10px] text-slate-500">
                {privacyChecklist.length}/7 privacy checklist steps completed
              </span>
              <Link
                href="/trust-circle"
                className="flex items-center gap-1 text-[10px] font-semibold text-blue-300 hover:text-blue-200"
              >
                Open Trust Circle
                <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          Overview values combine seeded demo data with activity from this browser.
        </p>
        <Badge variant="outline" className="hidden border-dashed sm:inline-flex">
          Sample statistics
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Threats analyzed"
          value={dashboardStats.threatsAnalyzed + cyberSenseHistory.length}
          detail="Simulated message and link checks"
          icon={<ShieldCheck />}
          trend="+18% vs last week"
          accent="blue"
        />
        <StatCard
          label="Identity profiles monitored"
          value={monitoredProfiles.length}
          detail={`${newMatches} sample match${newMatches === 1 ? "" : "es"} to review`}
          icon={<Fingerprint />}
          trend={`${newMatches} new`}
          trendDirection="neutral"
          accent="violet"
        />
        <StatCard
          label="Privacy scans"
          value={dashboardStats.privacyScans + radarScans.length}
          detail="All processing happens locally"
          icon={<ScanSearch />}
          trend="+6 this month"
          accent="emerald"
        />
        <StatCard
          label="Security learning score"
          value={learningScore.toLocaleString()}
          detail={`${completedScenarios}/6 scenarios practiced · of 1,000`}
          icon={<Swords />}
          trend={`${learningPoints} pts earned`}
          accent="amber"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 pb-2">
            <div>
              <CardTitle>Security activity</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Demo analyses, scans, and reviews over time
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
              <button
                type="button"
                onClick={() => setRange("7d")}
                className={cn(
                  "rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors",
                  range === "7d"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                7 days
              </button>
              <button
                type="button"
                onClick={() => setRange("4w")}
                className={cn(
                  "rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors",
                  range === "4w"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                4 weeks
              </button>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="mb-4 flex flex-wrap items-center gap-4 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-blue-500" /> Analyses
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-emerald-500" /> Privacy scans
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-violet-500" /> Reviews
              </span>
            </div>
            <div className="h-[264px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={range === "7d" ? weeklyActivity : monthlyActivity}
                  margin={{ top: 6, right: 6, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="analysesFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="scansFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.14} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 5"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                    width={40}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: 10,
                      fontSize: 11,
                      color: "var(--foreground)",
                      boxShadow: "0 8px 24px rgba(15,23,42,0.12)",
                    }}
                    labelStyle={{ color: "var(--muted-foreground)", fontSize: 10 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="analyses"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="url(#analysesFill)"
                    activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="scans"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#scansFill)"
                    activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="reviews"
                    stroke="#8b5cf6"
                    strokeWidth={1.75}
                    fill="transparent"
                    activeDot={{ r: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-0">
            <CardTitle>Threat mix</CardTitle>
            <p className="text-xs text-muted-foreground">
              Categories in this sample workspace
            </p>
          </CardHeader>
          <CardContent>
            <div className="relative mx-auto h-[188px] max-w-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={threatCategories}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {threatCategories.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: 10,
                      fontSize: 11,
                      color: "var(--foreground)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-tabular text-2xl font-semibold tracking-[-0.04em]">
                  100
                </span>
                <span className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                  demo events
                </span>
              </div>
            </div>
            <div className="mt-2 space-y-2.5">
              {threatCategories.map((category) => (
                <div key={category.name} className="flex items-center gap-2 text-xs">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="flex-1 text-muted-foreground">{category.name}</span>
                  <span className="font-tabular font-medium">{category.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Quick actions</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Jump into the demo workflow that matters now
                </p>
              </div>
              <Badge variant="outline" className="hidden border-dashed sm:inline-flex">
                4 shortcuts
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex items-start gap-3 rounded-xl border border-border bg-muted/15 p-3.5 transition-all hover:border-slate-300 hover:bg-card hover:shadow-sm dark:hover:border-slate-600"
                  >
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-lg [&_svg]:size-4",
                        action.className,
                      )}
                    >
                      <Icon />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium">{action.title}</span>
                      <span className="mt-1 block text-[11px] leading-4 text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                    <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>Security recommendations</CardTitle>
              <ShieldCheck className="size-4 text-emerald-500" />
            </div>
            <p className="text-xs text-muted-foreground">
              General guidance, not a live security status
            </p>
          </CardHeader>
          <CardContent className="space-y-1">
            {recommendations.map((recommendation) => {
              const Icon = recIcons[recommendation.icon] ?? ShieldCheck;
              return (
                <Link
                  key={recommendation.id}
                  href={recommendation.href}
                  className="group flex items-start gap-2.5 rounded-lg px-1 py-2.5 transition-colors hover:bg-muted/60"
                >
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground [&_svg]:size-3.5">
                    <Icon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-[11px] font-medium leading-4">
                        {recommendation.title}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-4 text-muted-foreground">
                      {recommendation.description}
                    </span>
                  </span>
                  <ArrowUpRight className="mt-0.5 size-3 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-foreground" />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Recent activity</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Fictional events from this demo workspace
              </p>
            </div>
            <Activity className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-border">
              {activityFeed.map((event) => (
                <Link
                  key={event.id}
                  href={event.href}
                  className="group flex items-center gap-3 py-3 transition-colors first:pt-0 last:pb-0"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:text-primary">
                    {event.type === "identity" ? (
                      <Fingerprint className="size-3.5" />
                    ) : event.type === "scan" ? (
                      <ScanSearch className="size-3.5" />
                    ) : event.type === "learning" ? (
                      <Swords className="size-3.5" />
                    ) : event.type === "verification" ? (
                      <Users className="size-3.5" />
                    ) : event.type === "community" ? (
                      <Network className="size-3.5" />
                    ) : (
                      <ShieldCheck className="size-3.5" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">{event.title}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                      {event.description}
                    </span>
                  </span>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {event.timestamp ? (
                      <RelativeTime date={event.timestamp} />
                    ) : (
                      event.time
                    )}
                  </span>
                  <ArrowRight className="size-3 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Security events</CardTitle>
            <p className="text-xs text-muted-foreground">Sample workspace signals</p>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {securityEvents.map((event) => {
              return (
                <Link
                  key={event.id}
                  href={event.href}
                  className="flex items-start gap-3 rounded-lg border border-border/70 p-3 transition-colors hover:bg-muted/50"
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg [&_svg]:size-3.5",
                      event.tone === "warning"
                        ? "bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300"
                        : event.tone === "success"
                          ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300",
                    )}
                  >
                    <DynamicIcon name={event.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-medium leading-4">{event.title}</span>
                    <span className="mt-0.5 block text-[10px] leading-4 text-muted-foreground">
                      {event.description}
                    </span>
                  </span>
                  <span className="shrink-0 text-[9px] text-muted-foreground">{event.time}</span>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <DemoNotice title="About these dashboard numbers" variant="simulation">
        All dashboard values, charts, notifications, and events are seeded sample data
        or results generated locally by this frontend prototype. Digital Doppelgänger
        does not connect to real accounts, perform live monitoring, or provide a real
        security guarantee.
      </DemoNotice>
    </div>
  );
}
