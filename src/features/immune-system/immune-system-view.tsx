"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  BadgeCheck,
  Copy,
  Fingerprint,
  Globe2,
  LockKeyhole,
  MessageSquareWarning,
  Network,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox, NativeSelect } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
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
import { StatCard } from "@/components/shared/stat-card";
import {
  communityStats,
  contributionBreakdown,
  immuneSystemDisclaimer,
  initialThreatIndicators,
  threatActivity,
  threatCategoryData,
} from "@/data/immune-system";
import { mockThreatIntelligenceService } from "@/lib/services";
import { useAppStore } from "@/store/app-store";
import { RelativeTime } from "@/components/shared/relative-time";
import { cn, formatDate } from "@/lib/utils";
import type { ThreatCategory, ThreatIndicator, ThreatStatus } from "@/types";

const submitSchema = z.object({
  domain: z
    .string()
    .trim()
    .min(4, "Enter a domain such as lookalike.example.")
    .max(253, "Domains must be 253 characters or fewer.")
    .refine(
      (value) =>
        /^(?!-)(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(value) &&
        !value.includes("://") &&
        !value.includes("/"),
      "Enter a bare domain without http://, paths, or spaces.",
    ),
  category: z.enum([
    "Phishing",
    "Impersonation",
    "Investment scam",
    "Malware",
    "Fake store",
    "Account takeover",
  ]),
  description: z
    .string()
    .trim()
    .min(20, "Add at least 20 characters of context.")
    .max(500, "Keep the description under 500 characters."),
  confirm: z
    .boolean()
    .refine(
      (value) => value,
      "Confirm that the indicator is minimal and does not contain personal information.",
    ),
});

type SubmitValues = z.infer<typeof submitSchema>;

const statusStyles: Record<
  ThreatStatus,
  { variant: "success" | "warning" | "outline"; label: string }
> = {
  verified: { variant: "success", label: "Verified" },
  "under review": { variant: "warning", label: "Under review" },
  "community flag": { variant: "outline", label: "Community flag" },
};

const categoryLabels: ThreatCategory[] = [
  "Phishing",
  "Impersonation",
  "Investment scam",
  "Malware",
  "Fake store",
  "Account takeover",
];

type StatusFilter = ThreatStatus | "all";

export function ImmuneSystemView() {
  const indicators = useAppStore((state) => state.threatIndicators);
  const addIndicator = useAppStore((state) => state.addThreatIndicator);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selected, setSelected] = useState<ThreatIndicator | null>(null);

  const form = useForm<SubmitValues>({
    resolver: zodResolver(submitSchema),
    defaultValues: {
      domain: "",
      category: "Phishing",
      description: "",
      confirm: false,
    },
  });

  const newSubmissions = Math.max(0, indicators.length - initialThreatIndicators.length);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return indicators.filter((indicator) => {
      const matchesQuery =
        !normalized ||
        `${indicator.domain} ${indicator.category} ${indicator.description}`
          .toLowerCase()
          .includes(normalized);
      const matchesStatus =
        statusFilter === "all" ? true : indicator.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [indicators, query, statusFilter]);

  async function onSubmit(values: SubmitValues) {
    const created = await mockThreatIntelligenceService.submitIndicator({
      domain: values.domain.toLowerCase(),
      category: values.category,
      description: values.description,
      status: "community flag",
    });
    addIndicator(created);
    form.reset();
    setSubmitOpen(false);
    toast.success("Demo indicator submitted for community review", {
      description: "No real network submission occurred. It was added to local demo data.",
    });
  }

  function copyDomain(domain: string) {
    void navigator.clipboard
      .writeText(domain)
      .then(() => toast.success("Domain copied"))
      .catch(() => toast.error("Clipboard access is not available."));
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Digital Immune System"
        title="One signal. Shared protection."
        description="Explore how a privacy-preserving community could share minimal threat indicators. All domains and reports in this prototype are fictional."
        sample
        actions={
          <Button onClick={() => setSubmitOpen(true)}>
            <Plus />
            Submit indicator
          </Button>
        }
      />

      <DemoNotice title="Fictional community data" variant="simulation">
        {immuneSystemDisclaimer}
      </DemoNotice>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Fictional threat indicators"
          value={(communityStats.totalIndicators + newSubmissions).toLocaleString()}
          detail="Illustrative community signal count"
          icon={<Network />}
          trend="+148 this month"
          accent="blue"
        />
        <StatCard
          label="Suspicious domains reported"
          value="318"
          detail="Sample count; domains use .example"
          icon={<Globe2 />}
          trend="+24 this month"
          accent="violet"
        />
        <StatCard
          label="Verified indicators"
          value={communityStats.verifiedIndicators.toLocaleString()}
          detail="72% of fictional signals reviewed"
          icon={<BadgeCheck />}
          trend="+102 this week"
          accent="emerald"
        />
        <StatCard
          label="Community contributors"
          value={communityStats.activeContributors}
          detail="Anonymized demo contributors"
          icon={<Users />}
          trend="+18 this month"
          accent="amber"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-start justify-between gap-3 pb-2">
            <div>
              <CardTitle>Threat activity</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Fictional reports and verified indicators over eight weeks
              </p>
            </div>
            <div className="flex items-center gap-3 text-[9px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-blue-500" /> Reports
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-teal-500" /> Verified
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={threatActivity}
                  margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
                  barGap={4}
                >
                  <CartesianGrid
                    strokeDasharray="3 5"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="week"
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
                    }}
                    cursor={{ fill: "var(--muted)", opacity: 0.5 }}
                  />
                  <Bar
                    dataKey="reports"
                    name="Reports"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="verified"
                    name="Verified"
                    fill="#14b8a6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Threat categories</CardTitle>
            <p className="text-xs text-muted-foreground">
              Distribution in the fictional community
            </p>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {threatCategoryData.map((category) => (
              <div key={category.name}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px]">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    {category.name}
                  </span>
                  <span className="font-tabular font-medium">{category.value}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${category.value}%`,
                      backgroundColor: category.color,
                    }}
                  />
                </div>
              </div>
            ))}
            <div className="rounded-lg border border-border bg-muted/30 p-2.5">
              <p className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                <ShieldCheck className="size-3 text-teal-500" />
                Categories help reviewers triage reports, not determine guilt.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
        <Card className="min-w-0">
          <CardHeader className="gap-3 pb-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>Recent community reports</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Fictional domains and review states · all use the reserved .example namespace
                </p>
              </div>
              <Badge variant="outline" className="border-dashed">
                {indicators.length} sample rows
              </Badge>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search fictional domains or categories…"
                  className="h-9 pl-9 text-xs"
                  aria-label="Search threat indicators"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {(["all", "verified", "under review", "community flag"] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[9px] font-medium transition-colors",
                        statusFilter === status
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {status === "all" ? "All" : statusStyles[status].label}
                    </button>
                  ),
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filtered.length === 0 ? (
              <EmptyState
                icon={<Search />}
                title="No indicators match"
                description="Try a different search term or review status."
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setQuery("");
                      setStatusFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-border text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                      <th className="pb-2.5 pr-3 font-medium">Domain</th>
                      <th className="pb-2.5 pr-3 font-medium">Category</th>
                      <th className="pb-2.5 pr-3 font-medium">First reported</th>
                      <th className="pb-2.5 pr-3 font-medium">Reports</th>
                      <th className="pb-2.5 pr-3 font-medium">Confidence</th>
                      <th className="pb-2.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((indicator) => {
                      const status = statusStyles[indicator.status];
                      return (
                        <tr
                          key={indicator.id}
                          className="group cursor-pointer border-b border-border/70 text-xs last:border-0 hover:bg-muted/30"
                          onClick={() => setSelected(indicator)}
                        >
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-2">
                              <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                                <Globe2 className="size-3" />
                              </span>
                              <span className="font-medium">{indicator.domain}</span>
                            </div>
                          </td>
                          <td className="py-3 pr-3 text-[10px] text-muted-foreground">
                            {indicator.category}
                          </td>
                          <td className="py-3 pr-3 text-[10px] text-muted-foreground">
                            {formatDate(indicator.firstReported, {
                              month: "short",
                              day: "numeric",
                            })}
                          </td>
                          <td className="py-3 pr-3 font-tabular text-[10px]">
                            {indicator.reports}
                          </td>
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-1.5">
                              <Progress
                                value={indicator.confidence}
                                className="h-1 w-12"
                                indicatorClassName="bg-teal-500"
                              />
                              <span className="font-tabular text-[9px] text-muted-foreground">
                                {indicator.confidence}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3">
                            <Badge
                              variant={status.variant}
                              className="px-1.5 py-0 text-[8px]"
                            >
                              {status.label}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-[9px] leading-4 text-muted-foreground">
              Select a row for details. A community flag is not proof of malicious
              intent; fictional indicators would require review in a production system.
            </p>
          </CardContent>
        </Card>

        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Community contribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[10px]">
                  <span className="text-muted-foreground">Review completion</span>
                  <span className="font-medium">72%</span>
                </div>
                <Progress value={72} className="h-1.5" indicatorClassName="bg-teal-500" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "This month", value: communityStats.reportsThisMonth + newSubmissions },
                  { label: "Contributors", value: communityStats.activeContributors },
                  { label: "Verified", value: "926" },
                  { label: "Personal data", value: "0" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg border border-border p-2.5">
                    <p className="font-tabular text-lg font-semibold">{stat.value}</p>
                    <p className="text-[9px] text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 border-t border-border pt-3">
                {contributionBreakdown.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between text-[9px]"
                  >
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-medium">{item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-teal-200/60 dark:border-teal-900/50">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <LockKeyhole className="size-4 text-teal-600 dark:text-teal-400" />
                Privacy by design
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              {[
                "Domains and minimal context only.",
                "No private messages, files, or screenshots.",
                "No contributor names shown publicly.",
                "Human review before an indicator is trusted.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-[10px] leading-4 text-muted-foreground">
                  <ShieldCheck className="mt-0.5 size-3 shrink-0 text-teal-500" />
                  {item}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setSubmitOpen(true)}
                className="mt-1 flex items-center gap-1 text-[10px] font-medium text-teal-700 hover:underline dark:text-teal-300"
              >
                Submit a minimal indicator
                <ArrowRight className="size-3" />
              </button>
            </CardContent>
          </Card>

          <DemoNotice title="Anonymization explanation" variant="simulation" icon={<Fingerprint />}>
            In a future production system, only approved indicators such as a domain,
            category, and first-seen date would be shared. Contributor identity would
            be separated from the public indicator, and no message content would be
            collected. This prototype never transmits data.
          </DemoNotice>
        </aside>
      </div>

      <Dialog open={submitOpen} onOpenChange={setSubmitOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Network className="size-4 text-teal-500" />
              Submit a demo threat indicator
            </DialogTitle>
            <DialogDescription>
              This adds a fictional indicator to your local browser demo. Nothing is
              transmitted, and no real domain reputation check is performed.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="threat-domain">Domain</Label>
                <Input
                  id="threat-domain"
                  placeholder="lookalike-domain.example"
                  {...form.register("domain")}
                  aria-invalid={Boolean(form.formState.errors.domain)}
                />
                {form.formState.errors.domain && (
                  <p className="text-[10px] text-danger">
                    {form.formState.errors.domain.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="threat-category">Category</Label>
                <NativeSelect id="threat-category" {...form.register("category")}>
                  {categoryLabels.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="threat-description">What did you observe?</Label>
              <Textarea
                id="threat-description"
                placeholder="Describe the suspicious behavior using fictional or minimal details. Do not include private messages or personal information."
                {...form.register("description")}
                aria-invalid={Boolean(form.formState.errors.description)}
                className="min-h-28"
              />
              {form.formState.errors.description && (
                <p className="text-[10px] text-danger">
                  {form.formState.errors.description.message}
                </p>
              )}
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
              <Checkbox
                className="mt-0.5"
                {...form.register("confirm")}
              />
              <span className="text-[10px] leading-4 text-muted-foreground">
                I confirm this is a fictional or minimal indicator with no personal
                messages, contact details, or private files. I understand this demo
                does not send a report.
              </span>
            </label>
            {form.formState.errors.confirm && (
              <p className="text-[10px] text-danger">
                {form.formState.errors.confirm.message}
              </p>
            )}
            <DemoNotice title="Production privacy model" variant="info" icon={<LockKeyhole />}>
              A real system would require consent, moderation, and a clear data
              retention policy. Only approved minimal indicators would be shared —
              never message bodies or screenshots.
            </DemoNotice>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSubmitOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={form.formState.isSubmitting}
                disabled={form.formState.isSubmitting}
              >
                <Plus />
                Submit to local demo
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <div className="mb-1 flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <Globe2 className="size-4" />
                  </span>
                  <div>
                    <DialogTitle className="break-all text-base">
                      {selected.domain}
                    </DialogTitle>
                    <p className="text-[10px] text-muted-foreground">
                      {selected.category} · fictional indicator
                    </p>
                  </div>
                </div>
                <DialogDescription>{selected.description}</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    label: "Status",
                    value: statusStyles[selected.status].label,
                  },
                  { label: "Reports", value: selected.reports },
                  { label: "Confidence", value: `${selected.confidence}%` },
                  {
                    label: "First reported",
                    value: formatDate(selected.firstReported, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }),
                  },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-border p-2.5">
                    <p className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-xs font-medium">{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-medium">
                  <MessageSquareWarning className="size-3.5 text-muted-foreground" />
                  Review context
                </p>
                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                  Submitted by {selected.submittedBy}. A community flag is not proof of
                  malicious intent. In a production system, reviewers would validate
                  the indicator and remove personal data before publishing.
                </p>
                <p className="mt-2 text-[9px] text-muted-foreground">
                  Added <RelativeTime date={selected.firstReported} />
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelected(null)}>
                  Close
                </Button>
                <Button onClick={() => copyDomain(selected.domain)}>
                  <Copy />
                  Copy domain
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
