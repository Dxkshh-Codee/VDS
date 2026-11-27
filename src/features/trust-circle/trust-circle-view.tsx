"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  History,
  LockKeyhole,
  MapPin,
  MessageSquareWarning,
  MoreHorizontal,
  PauseCircle,
  Phone,
  PhoneCall,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Trash2,
  UserPlus,
  Users,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/shared/avatar";
import { DemoNotice } from "@/components/shared/demo-notice";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader, SectionHeading } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  urgentScenarioSteps,
  trustCircleDisclaimer,
} from "@/data/trust-circle";
import { mockTrustCircleService } from "@/lib/services";
import { useAppStore } from "@/store/app-store";
import { cn, formatDate, generateId } from "@/lib/utils";
import type {
  TrustedContact,
  VerificationChannel,
  VerificationRecord,
  VerificationStatus,
} from "@/types";

const contactColors = [
  { value: "#ec4899", label: "Rose" },
  { value: "#8b5cf6", label: "Violet" },
  { value: "#0ea5e9", label: "Sky" },
  { value: "#10b981", label: "Emerald" },
  { value: "#f59e0b", label: "Amber" },
];

const stepIcons = [PauseCircle, PhoneCall, CircleHelp, ClipboardCheck] as const;

const channelIcons: Record<VerificationChannel, typeof Phone> = {
  phone: Phone,
  "in person": MapPin,
  "video call": Video,
  other: CircleHelp,
};

const statusMeta: Record<
  VerificationStatus,
  {
    label: string;
    variant: "success" | "warning" | "danger";
    icon: typeof BadgeCheck;
  }
> = {
  pending: { label: "Pending", variant: "warning", icon: Clock3 },
  verified: { label: "Verified", variant: "success", icon: BadgeCheck },
  "not verified": { label: "Not verified", variant: "danger", icon: ShieldX },
};

const noLongNumber = (value: string) =>
  (value.match(/\d/g) ?? []).length <= 6;

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(60, "Keep the name under 60 characters."),
  relationship: z
    .string()
    .trim()
    .min(2, "Add how you know this person.")
    .max(40, "Keep the relationship under 40 characters."),
  verifiedMethod: z
    .string()
    .trim()
    .min(4, "Describe the independent method you will use.")
    .max(90, "Keep the method under 90 characters.")
    .refine(
      noLongNumber,
      "Do not store a full phone number. Use a hint such as “number ending 4421”.",
    ),
  methodHint: z
    .string()
    .trim()
    .min(10, "Add a short reminder for verifying safely.")
    .max(180, "Keep the hint under 180 characters.")
    .refine(
      noLongNumber,
      "Do not store a full phone number. Use a hint instead.",
    ),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, "Choose a contact colour."),
});

const requestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Add a little context so the check is useful.")
    .max(240, "Keep the reason under 240 characters."),
  channel: z.enum(["phone", "in person", "video call", "other"]),
});

type ContactValues = z.infer<typeof contactSchema>;
type RequestValues = z.infer<typeof requestSchema>;
type HistoryFilter = "all" | "pending" | "resolved";

const contactDefaults: ContactValues = {
  name: "",
  relationship: "",
  verifiedMethod: "",
  methodHint: "",
  color: "#ec4899",
};

const requestDefaults: RequestValues = {
  reason: "",
  channel: "phone",
};

export function TrustCircleView() {
  const contacts = useAppStore((state) => state.trustContacts);
  const verifications = useAppStore((state) => state.verifications);
  const addContact = useAppStore((state) => state.addTrustContact);
  const removeContact = useAppStore((state) => state.removeTrustContact);
  const addVerification = useAppStore((state) => state.addVerification);
  const resolveVerification = useAppStore((state) => state.resolveVerification);

  const [addOpen, setAddOpen] = useState(false);
  const [requestFor, setRequestFor] = useState<TrustedContact | null>(null);
  const [removing, setRemoving] = useState<TrustedContact | null>(null);
  const [resolving, setResolving] = useState<VerificationRecord | null>(null);
  const [outcome, setOutcome] = useState<Exclude<VerificationStatus, "pending">>(
    "verified",
  );
  const [outcomeNote, setOutcomeNote] = useState("");
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [checkStep, setCheckStep] = useState(0);
  const [checkComplete, setCheckComplete] = useState(false);

  const contactForm = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: contactDefaults,
  });

  const requestForm = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: requestDefaults,
  });

  const pending = verifications.filter((record) => record.status === "pending");
  const verified = verifications.filter((record) => record.status === "verified");
  const notVerified = verifications.filter(
    (record) => record.status === "not verified",
  );

  const filteredHistory = useMemo(() => {
    return verifications.filter((record) => {
      if (historyFilter === "pending") return record.status === "pending";
      if (historyFilter === "resolved") return record.status !== "pending";
      return true;
    });
  }, [historyFilter, verifications]);

  const currentStep = urgentScenarioSteps[checkStep];
  const CurrentStepIcon = stepIcons[checkStep];
  const stepProgress = ((checkStep + 1) / urgentScenarioSteps.length) * 100;

  function openAddContact() {
    contactForm.reset(contactDefaults);
    setAddOpen(true);
  }

  function openRequest(contact: TrustedContact) {
    requestForm.reset(requestDefaults);
    setRequestFor(contact);
  }

  function openResolve(record: VerificationRecord) {
    setResolving(record);
    setOutcome("verified");
    setOutcomeNote("");
  }

  function onCreateContact(values: ContactValues) {
    addContact({
      id: generateId("contact"),
      name: values.name,
      relationship: values.relationship,
      verifiedMethod: values.verifiedMethod,
      methodHint: values.methodHint,
      color: values.color,
      addedAt: new Date().toISOString(),
    });
    setAddOpen(false);
    contactForm.reset(contactDefaults);
    toast.success(`${values.name} added to your Trust Circle`, {
      description: "Saved only in this browser. No invitation was sent.",
    });
  }

  async function onRequestVerification(values: RequestValues) {
    if (!requestFor) return;
    const draft = await mockTrustCircleService.requestVerification({
      contactName: requestFor.name,
      reason: values.reason,
      channel: values.channel,
    });
    addVerification({
      ...draft,
      contactId: requestFor.id,
    });
    setRequestFor(null);
    requestForm.reset(requestDefaults);
    toast.success(`Check logged for ${requestFor.name}`, {
      description:
        "Now contact them independently. This demo does not send any message or call.",
    });
  }

  function onConfirmRemove() {
    if (!removing) return;
    removeContact(removing.id);
    toast.success(`${removing.name} removed from your Trust Circle`, {
      description: "Existing verification history has been kept locally.",
    });
    setRemoving(null);
  }

  function onResolve() {
    if (!resolving) return;
    resolveVerification(resolving.id, outcome, outcomeNote.trim() || undefined);
    toast.success(
      outcome === "verified"
        ? "Verified outcome saved locally"
        : "Unverified outcome saved locally",
      {
        description:
          "Only save an outcome after you have checked through a trusted channel.",
      },
    );
    setResolving(null);
  }

  function advanceCheck() {
    if (checkStep === urgentScenarioSteps.length - 1) {
      setCheckComplete(true);
      return;
    }
    setCheckStep((step) => step + 1);
  }

  function restartCheck() {
    setCheckStep(0);
    setCheckComplete(false);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Trust Circle"
        title="Trust the person. Verify the request."
        description="A calm, guided way to double-check urgent messages with people you trust. Contacts and verification records stay in this browser."
        sample
        actions={
          <>
            <Button variant="outline" asChild>
              <a href="#urgent-check">
                <PauseCircle />
                Urgent check
              </a>
            </Button>
            <Button onClick={openAddContact}>
              <UserPlus />
              Add trusted contact
            </Button>
          </>
        }
      />

      <DemoNotice title="A local demonstration workflow" variant="simulation">
        {trustCircleDisclaimer}
      </DemoNotice>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Trusted contacts"
          value={contacts.length}
          detail="People saved in this browser"
          icon={<Users />}
          accent="violet"
        />
        <StatCard
          label="Checks awaiting you"
          value={pending.length}
          detail="Follow up independently"
          icon={<Clock3 />}
          accent="amber"
        />
        <StatCard
          label="Verified outcomes"
          value={verified.length}
          detail="Confirmed through another channel"
          icon={<BadgeCheck />}
          accent="emerald"
        />
        <StatCard
          label="All checks logged"
          value={verifications.length}
          detail={`${notVerified.length} marked not verified`}
          icon={<History />}
          accent="blue"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section
          id="urgent-check"
          className="relative scroll-mt-24 overflow-hidden rounded-2xl bg-[#0c1424] text-white shadow-[0_18px_50px_-28px_rgba(15,23,42,0.65)] xl:col-span-2"
        >
          <div className="subtle-grid pointer-events-none absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,rgba(236,72,153,0.18),transparent_68%)]" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 size-80 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.14),transparent_70%)]" />

          <div className="relative grid gap-8 p-6 sm:p-7 lg:grid-cols-[minmax(0,1fr)_210px]">
            <div className="flex min-h-[330px] flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-rose-200">
                  Guided urgent check
                </span>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] text-slate-500">
                  Demo checklist
                </span>
              </div>

              {checkComplete ? (
                <div className="my-auto py-8">
                  <span className="grid size-12 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-300/20">
                    <CheckCircle2 className="size-6" />
                  </span>
                  <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                    Checklist complete
                  </p>
                  <h2 className="mt-2 max-w-lg text-2xl font-semibold tracking-[-0.035em] text-white sm:text-[28px]">
                    You paused. That is the protection.
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                    No message was sent, no money moved, and no call was placed.
                    If the request is still unresolved, reach the person using a
                    channel you trusted before the message arrived.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={restartCheck}
                      className="bg-white text-slate-900 hover:bg-rose-50"
                    >
                      <RotateCcw />
                      Run the check again
                    </Button>
                    <Button
                      asChild
                      variant="ghost"
                      className="border border-white/10 text-slate-200 hover:bg-white/[0.06] hover:text-white"
                    >
                      <Link href="/cybersense">
                        <MessageSquareWarning />
                        Analyze the message
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mt-7">
                    <div className="mb-2 flex items-center justify-between text-[10px]">
                      <span className="font-medium text-slate-300">
                        Step {checkStep + 1} of {urgentScenarioSteps.length}
                      </span>
                      <span className="font-tabular text-slate-500">
                        {Math.round(stepProgress)}%
                      </span>
                    </div>
                    <Progress
                      value={stepProgress}
                      className="h-1 bg-white/[0.08]"
                      indicatorClassName="bg-gradient-to-r from-rose-400 to-violet-400"
                    />
                  </div>

                  <div className="mt-7 flex items-start gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.055] text-rose-200">
                      <CurrentStepIcon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl">
                        {currentStep.title}
                      </h2>
                      <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                        {currentStep.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-8">
                    {checkStep > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setCheckStep((step) => step - 1)}
                        className="border border-white/10 text-slate-300 hover:bg-white/[0.06] hover:text-white"
                      >
                        <ChevronLeft />
                        Back
                      </Button>
                    )}
                    <Button
                      type="button"
                      onClick={advanceCheck}
                      className="bg-white text-slate-900 hover:bg-rose-50"
                    >
                      {checkStep === urgentScenarioSteps.length - 1
                        ? "Finish check"
                        : "Mark done & continue"}
                      <ArrowRight />
                    </Button>
                    <p className="ml-auto hidden text-[9px] text-slate-600 sm:block">
                      Nothing is recorded or sent
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="hidden border-l border-white/[0.07] pl-6 lg:block">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Your pause plan
              </p>
              <ol className="mt-4 space-y-5">
                {urgentScenarioSteps.map((step, index) => {
                  const StepIcon = stepIcons[index];
                  const done = checkComplete || index < checkStep;
                  const active = !checkComplete && index === checkStep;
                  return (
                    <li key={step.id} className="flex gap-3">
                      <span
                        className={cn(
                          "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border text-[9px] transition-colors",
                          done
                            ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-300"
                            : active
                              ? "border-rose-300/30 bg-rose-400/10 text-rose-200"
                              : "border-white/10 text-slate-600",
                        )}
                      >
                        {done ? <Check className="size-3" /> : <StepIcon className="size-3" />}
                      </span>
                      <div>
                        <p
                          className={cn(
                            "text-[10px] font-medium leading-4",
                            active || done ? "text-slate-200" : "text-slate-600",
                          )}
                        >
                          {step.title}
                        </p>
                        <p className="mt-0.5 text-[9px] leading-4 text-slate-600">
                          {done ? "Complete" : active ? "You are here" : "Next"}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        <Card className="flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-sm">Checks awaiting you</CardTitle>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  Follow up outside this app, then record what happened.
                </p>
              </div>
              <Badge variant="warning">{pending.length} pending</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col">
            {pending.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                <span className="grid size-10 place-items-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <ShieldCheck className="size-5" />
                </span>
                <p className="mt-3 text-xs font-semibold">No pending checks</p>
                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                  When a request feels unusual, log a check with someone you
                  trust.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {pending.slice(0, 3).map((record) => {
                  const Icon = channelIcons[record.channel];
                  return (
                    <button
                      key={record.id}
                      type="button"
                      onClick={() => openResolve(record)}
                      className="group flex w-full items-start gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-amber-300/70 hover:bg-amber-50/40 dark:hover:border-amber-900 dark:hover:bg-amber-950/20"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300">
                        <Icon className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] font-semibold">
                            {record.contactName}
                          </span>
                          <ArrowRight className="size-3 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                        </span>
                        <span className="mt-1 block line-clamp-2 text-[10px] leading-4 text-muted-foreground">
                          {record.reason}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="mt-auto pt-4">
              <a
                href="#history"
                className="flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
              >
                View verification history
                <ArrowRight className="size-3" />
              </a>
            </div>
          </CardContent>
        </Card>
      </div>

      <section id="contacts" className="scroll-mt-24 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHeading
            title="People you can check with"
            description="A short list works best. Save how you already reach each person, not a new number from a suspicious message."
          />
          <Button variant="outline" size="sm" onClick={openAddContact}>
            <Plus />
            Add contact
          </Button>
        </div>

        {contacts.length === 0 ? (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon={<Users />}
                title="Your Trust Circle is empty"
                description="Add one or two people you can reach through a known number, a video call, or in person."
                action={
                  <Button onClick={openAddContact}>
                    <UserPlus />
                    Add your first contact
                  </Button>
                }
              />
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {contacts.map((contact) => (
              <Card
                key={contact.id}
                className="group relative overflow-hidden transition-colors hover:border-slate-300 dark:hover:border-slate-700"
              >
                <span
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{
                    background: `linear-gradient(90deg, ${contact.color}, ${contact.color}33)`,
                  }}
                />
                <CardHeader className="flex-row items-start gap-3 pb-3">
                  <Avatar name={contact.name} size="lg" color={contact.color} />
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate text-sm">{contact.name}</CardTitle>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {contact.relationship}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[9px] text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="size-2.5" />
                      Trusted contact
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Actions for ${contact.name}`}
                        className="shrink-0 text-muted-foreground"
                      >
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => openRequest(contact)}>
                        <PhoneCall />
                        Request a check
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        destructive
                        onSelect={() => setRemoving(contact)}
                      >
                        <Trash2 />
                        Remove contact
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  <div className="rounded-lg border border-border bg-muted/25 p-3">
                    <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      Verification method
                    </p>
                    <p className="mt-1 text-[11px] font-medium leading-4">
                      {contact.verifiedMethod}
                    </p>
                    <p className="mt-1.5 text-[9px] leading-4 text-muted-foreground">
                      {contact.methodHint}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1 text-[9px] text-muted-foreground">
                      <CalendarDays className="size-2.5" />
                      Added {formatDate(contact.addedAt, { month: "short", day: "numeric" })}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openRequest(contact)}
                      className="h-7 px-2.5 text-[10px]"
                    >
                      Request check
                      <ArrowRight />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <div
        id="history"
        className="grid scroll-mt-24 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]"
      >
        <Card>
          <CardHeader className="gap-3 pb-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle>Verification history</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  A local record of checks you have logged in this demo.
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { value: "all", label: "All", count: verifications.length },
                    { value: "pending", label: "Pending", count: pending.length },
                    {
                      value: "resolved",
                      label: "Resolved",
                      count: verified.length + notVerified.length,
                    },
                  ] as const
                ).map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setHistoryFilter(filter.value)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[9px] font-medium transition-colors",
                      historyFilter === filter.value
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {filter.label} · {filter.count}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredHistory.length === 0 ? (
              <EmptyState
                icon={<History />}
                title="No checks in this view"
                description="Log a check from a contact card, or choose another filter."
                action={
                  historyFilter !== "all" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setHistoryFilter("all")}
                    >
                      Show all checks
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={openAddContact}>
                      <UserPlus />
                      Add a contact
                    </Button>
                  )
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {filteredHistory.map((record) => {
                  const meta = statusMeta[record.status];
                  const StatusIcon = meta.icon;
                  const ChannelIcon = channelIcons[record.channel];
                  return (
                    <div
                      key={record.id}
                      className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg",
                          record.status === "pending"
                            ? "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300"
                            : record.status === "verified"
                              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300"
                              : "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300",
                        )}
                      >
                        <ChannelIcon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-xs font-semibold">
                            {record.contactName}
                          </p>
                          <Badge
                            variant={meta.variant}
                            className="gap-1 px-1.5 py-0 text-[8px]"
                          >
                            <StatusIcon className="size-2.5" />
                            {meta.label}
                          </Badge>
                          <span className="text-[9px] text-muted-foreground">
                            {formatDate(record.requestedAt, {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                          {record.reason}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[9px] text-muted-foreground">
                          <span className="capitalize">{record.channel}</span>
                          {record.resolvedAt && (
                            <>
                              <span className="size-0.5 rounded-full bg-muted-foreground/50" />
                              <span>
                                Resolved{" "}
                                {formatDate(record.resolvedAt, {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            </>
                          )}
                        </div>
                        {record.note && (
                          <p className="mt-2 rounded-md border border-border bg-muted/30 px-2.5 py-1.5 text-[10px] leading-4 text-muted-foreground">
                            {record.note}
                          </p>
                        )}
                        {record.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="mt-2.5 h-7 px-2.5 text-[10px]"
                            onClick={() => openResolve(record)}
                          >
                            <ClipboardCheck />
                            Record outcome
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <ShieldAlert className="size-4 text-amber-500" />
                Pause on these signals
              </CardTitle>
              <p className="text-[11px] leading-5 text-muted-foreground">
                Urgency, secrecy, and payment requests are a risky combination.
              </p>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {[
                {
                  title: "A sudden deadline",
                  description: "Pressure to act now is designed to stop you checking.",
                },
                {
                  title: "A new number or account",
                  description: "The message may come from a copied or spoofed profile.",
                },
                {
                  title: "Codes, passwords, or payment",
                  description: "A real contact will not need your one-time codes.",
                },
                {
                  title: "A request for secrecy",
                  description: "Pause especially if you are told not to tell anyone.",
                },
              ].map((signal) => (
                <div key={signal.title} className="flex items-start gap-2.5">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-amber-400" />
                  <div>
                    <p className="text-[11px] font-medium">{signal.title}</p>
                    <p className="mt-0.5 text-[9px] leading-4 text-muted-foreground">
                      {signal.description}
                    </p>
                  </div>
                </div>
              ))}
              <Link
                href="/cybersense"
                className="mt-1 flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
              >
                <MessageSquareWarning className="size-3" />
                Analyze the message first
                <ArrowRight className="size-3" />
              </Link>
            </CardContent>
          </Card>

          <Card className="border-violet-200/70 bg-violet-50/30 dark:border-violet-900/60 dark:bg-violet-950/15">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <LockKeyhole className="size-4 text-violet-600 dark:text-violet-300" />
                What this demo never does
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-0">
              {[
                "It does not call, text, email, or message anyone.",
                "It does not verify an identity automatically.",
                "It does not ask for passwords or one-time codes.",
                "It stores contacts only in this browser.",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2 text-[10px] leading-4 text-muted-foreground"
                >
                  <ShieldCheck className="mt-0.5 size-3 shrink-0 text-violet-500" />
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>

      <Dialog
        open={addOpen}
        onOpenChange={(open) => {
          setAddOpen(open);
          if (!open) contactForm.reset(contactDefaults);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="size-4 text-rose-500" />
              Add a trusted contact
            </DialogTitle>
            <DialogDescription>
              Save a person and a way to verify them that does not depend on the
              message you are checking. This stays in your browser only.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={contactForm.handleSubmit(onCreateContact)}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name</Label>
                <Input
                  id="contact-name"
                  placeholder="e.g. Meera Mehta"
                  {...contactForm.register("name")}
                  aria-invalid={Boolean(contactForm.formState.errors.name)}
                />
                {contactForm.formState.errors.name && (
                  <p className="text-[10px] text-danger">
                    {contactForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-relationship">Relationship</Label>
                <Input
                  id="contact-relationship"
                  placeholder="e.g. Sister, roommate, colleague"
                  {...contactForm.register("relationship")}
                  aria-invalid={Boolean(
                    contactForm.formState.errors.relationship,
                  )}
                />
                {contactForm.formState.errors.relationship && (
                  <p className="text-[10px] text-danger">
                    {contactForm.formState.errors.relationship.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-method">Independent verification method</Label>
              <Input
                id="contact-method"
                placeholder="e.g. Saved mobile number ending 4421"
                {...contactForm.register("verifiedMethod")}
                aria-invalid={Boolean(
                  contactForm.formState.errors.verifiedMethod,
                )}
              />
              {contactForm.formState.errors.verifiedMethod && (
                <p className="text-[10px] text-danger">
                  {contactForm.formState.errors.verifiedMethod.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-hint">Safety reminder</Label>
              <Textarea
                id="contact-hint"
                placeholder="e.g. Call the saved number — never the number included in the suspicious message."
                className="min-h-20"
                {...contactForm.register("methodHint")}
                aria-invalid={Boolean(contactForm.formState.errors.methodHint)}
              />
              {contactForm.formState.errors.methodHint && (
                <p className="text-[10px] text-danger">
                  {contactForm.formState.errors.methodHint.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Contact colour</Label>
              <div className="flex flex-wrap gap-2">
                {contactColors.map((color) => (
                  <label
                    key={color.value}
                    className="cursor-pointer"
                    title={color.label}
                  >
                    <input
                      type="radio"
                      value={color.value}
                      className="peer sr-only"
                      {...contactForm.register("color")}
                    />
                    <span
                      className="grid size-7 place-items-center rounded-full ring-offset-2 ring-offset-card transition-shadow peer-checked:ring-2 peer-checked:ring-slate-900 peer-focus-visible:ring-2 peer-focus-visible:ring-ring [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100 dark:peer-checked:ring-white"
                      style={{ backgroundColor: color.value }}
                    >
                      <Check className="size-3.5 text-white" />
                    </span>
                    <span className="sr-only">{color.label}</span>
                  </label>
                ))}
              </div>
              {contactForm.formState.errors.color && (
                <p className="text-[10px] text-danger">
                  {contactForm.formState.errors.color.message}
                </p>
              )}
            </div>

            <DemoNotice
              title="Privacy reminder"
              variant="info"
              icon={<LockKeyhole />}
            >
              Never save a full phone number, password, one-time code, or private
              document here. Use a recognisable hint instead.
            </DemoNotice>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                <UserPlus />
                Add to Trust Circle
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(requestFor)}
        onOpenChange={(open) => {
          if (!open) {
            setRequestFor(null);
            requestForm.reset(requestDefaults);
          }
        }}
      >
        <DialogContent>
          {requestFor && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <PhoneCall className="size-4 text-rose-500" />
                  Request a check
                </DialogTitle>
                <DialogDescription>
                  Log a local reminder to verify this with {requestFor.name}. No
                  request is sent by this prototype.
                </DialogDescription>
              </DialogHeader>

              <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/25 p-3">
                <Avatar
                  name={requestFor.name}
                  size="md"
                  color={requestFor.color}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold">{requestFor.name}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    Use {requestFor.verifiedMethod.toLowerCase()} — not the
                    details in the suspicious request.
                  </p>
                </div>
              </div>

              <form
                onSubmit={requestForm.handleSubmit(onRequestVerification)}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="request-reason">What are you checking?</Label>
                  <Textarea
                    id="request-reason"
                    placeholder="e.g. An unexpected message asked me to pay a deposit for a family emergency."
                    className="min-h-24"
                    {...requestForm.register("reason")}
                    aria-invalid={Boolean(
                      requestForm.formState.errors.reason,
                    )}
                  />
                  {requestForm.formState.errors.reason && (
                    <p className="text-[10px] text-danger">
                      {requestForm.formState.errors.reason.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="request-channel">Independent channel</Label>
                  <NativeSelect
                    id="request-channel"
                    {...requestForm.register("channel")}
                  >
                    <option value="phone">Saved phone number</option>
                    <option value="video call">Video call</option>
                    <option value="in person">In person</option>
                    <option value="other">Another previously known channel</option>
                  </NativeSelect>
                </div>

                <DemoNotice
                  title="You are still in control"
                  variant="warning"
                  icon={<ShieldAlert />}
                >
                  This only creates a pending record in your browser. Contact the
                  person yourself through a channel you already trust.
                </DemoNotice>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setRequestFor(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    loading={requestForm.formState.isSubmitting}
                    disabled={requestForm.formState.isSubmitting}
                  >
                    <Send />
                    Log check request
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(resolving)}
        onOpenChange={(open) => !open && setResolving(null)}
      >
        <DialogContent>
          {resolving && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <ClipboardCheck className="size-4 text-rose-500" />
                  Record the outcome
                </DialogTitle>
                <DialogDescription>
                  Only record an outcome after checking with{" "}
                  {resolving.contactName} through a channel you already trust.
                  This demo cannot verify the request for you.
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setOutcome("verified")}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors",
                    outcome === "verified"
                      ? "border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/25"
                      : "border-border hover:bg-muted/30",
                  )}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <BadgeCheck className="size-4 text-emerald-600 dark:text-emerald-300" />
                    Request was genuine
                  </span>
                  <span className="mt-1 block text-[10px] leading-4 text-muted-foreground">
                    You confirmed it with the real person.
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setOutcome("not verified")}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors",
                    outcome === "not verified"
                      ? "border-rose-300 bg-rose-50/60 dark:border-rose-900 dark:bg-rose-950/25"
                      : "border-border hover:bg-muted/30",
                  )}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <ShieldX className="size-4 text-rose-600 dark:text-rose-300" />
                    Request was not genuine
                  </span>
                  <span className="mt-1 block text-[10px] leading-4 text-muted-foreground">
                    Do not act on it. Report or block if appropriate.
                  </span>
                </button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="outcome-note">Private note (optional)</Label>
                <Textarea
                  id="outcome-note"
                  value={outcomeNote}
                  onChange={(event) => setOutcomeNote(event.target.value)}
                  placeholder="e.g. Called the saved number. The message was not from them."
                  className="min-h-20"
                  maxLength={240}
                />
                <p className="text-[9px] text-muted-foreground">
                  Stored locally in this browser only.
                </p>
              </div>

              <DemoNotice
                title="No automatic verification"
                variant="simulation"
                icon={<ShieldCheck />}
              >
                A status in this prototype reflects only what you choose to
                record. It is not proof of identity and does not contact anyone.
              </DemoNotice>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setResolving(null)}
                >
                  Cancel
                </Button>
                <Button type="button" onClick={onResolve}>
                  <ClipboardCheck />
                  Save local outcome
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
      >
        <DialogContent>
          {removing && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Trash2 className="size-4 text-rose-500" />
                  Remove {removing.name}?
                </DialogTitle>
                <DialogDescription>
                  This removes the contact from your local Trust Circle. Existing
                  verification history will be kept.
                </DialogDescription>
              </DialogHeader>
              <DemoNotice title="Local-only action" variant="info">
                This does not notify {removing.name} and cannot be undone from the
                app. You can add the contact again at any time.
              </DemoNotice>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRemoving(null)}
                >
                  Cancel
                </Button>
                <Button type="button" variant="destructive" onClick={onConfirmRemove}>
                  <Trash2 />
                  Remove contact
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
