"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Accessibility,
  BellRing,
  CalendarDays,
  Check,
  ChevronRight,
  Database,
  Download,
  HardDrive,
  Info,
  Laptop,
  LockKeyhole,
  Moon,
  Palette,
  PanelLeft,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
  Users,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/shared/avatar";
import { DemoNotice } from "@/components/shared/demo-notice";
import { PageHeader } from "@/components/shared/page-header";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn, downloadJson } from "@/lib/utils";
import { storeDefaults, useAppStore } from "@/store/app-store";
import type { ThemeMode, UserPreferences } from "@/types";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(60, "Keep the name under 60 characters."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(120, "Keep the email under 120 characters."),
  role: z
    .string()
    .trim()
    .min(2, "Add a short role or workspace label.")
    .max(80, "Keep the role under 80 characters."),
});

type ProfileValues = z.infer<typeof profileSchema>;

const themeOptions: {
  value: ThemeMode;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: "hybrid",
    title: "Hybrid",
    description: "Light workspace with a dark navigation rail.",
    icon: Laptop,
  },
  {
    value: "light",
    title: "Light",
    description: "A bright, high-contrast workspace.",
    icon: Sun,
  },
  {
    value: "dark",
    title: "Dark",
    description: "A low-light security operations view.",
    icon: Moon,
  },
];

const settingsSections: {
  id: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: BellRing },
  { id: "privacy", label: "Privacy & data", icon: ShieldCheck },
  { id: "data", label: "Local data", icon: Database },
  { id: "about", label: "About", icon: Info },
];

function ThemePreview({ mode }: { mode: ThemeMode }) {
  const shell = mode === "dark" ? "bg-[#0b1120]" : "bg-[#f8fafc]";
  const sidebar = mode === "light" ? "bg-[#e8edf5]" : "bg-[#101827]";
  const card = mode === "dark" ? "bg-[#1e293b]" : "bg-white";
  const line = mode === "dark" ? "bg-[#334155]" : "bg-[#dbe3ee]";
  const faint = mode === "dark" ? "bg-[#263449]" : "bg-[#edf2f8]";
  const border = mode === "dark" ? "border-[#2a3a51]" : "border-[#e2e8f0]";
  const navLine = mode === "light" ? "bg-slate-400/50" : "bg-white/20";

  return (
    <div
      className={cn(
        "flex h-[92px] overflow-hidden rounded-lg border border-black/[0.06]",
        shell,
      )}
    >
      <div className={cn("flex w-10 shrink-0 flex-col gap-1.5 p-2", sidebar)}>
        <span className="size-2.5 rounded-[3px] bg-blue-500" />
        <span className={cn("h-1 w-5 rounded-full", navLine)} />
        <span className={cn("h-1 w-4 rounded-full", navLine)} />
        <span className="h-1 w-5 rounded-full bg-blue-500/80" />
        <span className={cn("h-1 w-4 rounded-full", navLine)} />
      </div>
      <div className="min-w-0 flex-1 p-2">
        <div className="mb-1.5 flex items-center justify-between">
          <span className={cn("h-1.5 w-10 rounded-full", line)} />
          <span className="size-2 rounded-full bg-violet-400/70" />
        </div>
        <div className="grid grid-cols-2 gap-1">
          <div className={cn("rounded-[4px] border p-1.5", card, border)}>
            <span className={cn("block h-1 w-5 rounded-full", line)} />
            <span className={cn("mt-1.5 block h-2.5 w-7 rounded-sm", faint)} />
          </div>
          <div className={cn("rounded-[4px] border p-1.5", card, border)}>
            <span className={cn("block h-1 w-6 rounded-full", line)} />
            <span className={cn("mt-1.5 block h-2.5 w-4 rounded-sm", faint)} />
          </div>
          <div className={cn("col-span-2 rounded-[4px] border p-1.5", card, border)}>
            <span className={cn("block h-1 w-14 rounded-full", line)} />
            <div className="mt-1.5 flex h-3 items-end gap-0.5">
              <span className="h-1.5 w-1 rounded-sm bg-blue-400/60" />
              <span className="h-2.5 w-1 rounded-sm bg-blue-400/70" />
              <span className="h-2 w-1 rounded-sm bg-violet-400/60" />
              <span className="h-3 w-1 rounded-sm bg-blue-500/80" />
              <span className="h-2 w-1 rounded-sm bg-emerald-400/60" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreferenceRow({
  id,
  title,
  description,
  checked,
  onCheckedChange,
  icon,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border p-3.5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-3.5">
          {icon}
        </span>
        <div className="min-w-0">
          <Label
            htmlFor={id}
            className="cursor-pointer text-xs font-semibold leading-5"
          >
            {title}
          </Label>
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={title}
        className="mt-0.5 shrink-0"
      />
    </div>
  );
}

export function SettingsView() {
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const profile = useAppStore((state) => state.profile);
  const updateProfile = useAppStore((state) => state.updateProfile);
  const preferences = useAppStore((state) => state.preferences);
  const updatePreferences = useAppStore((state) => state.updatePreferences);
  const sidebarCollapsed = useAppStore((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useAppStore((state) => state.setSidebarCollapsed);
  const resetDemoData = useAppStore((state) => state.resetDemoData);

  const cyberSenseHistory = useAppStore((state) => state.cyberSenseHistory);
  const radarScans = useAppStore((state) => state.radarScans);
  const monitoredProfiles = useAppStore((state) => state.monitoredProfiles);
  const impersonationMatches = useAppStore((state) => state.impersonationMatches);
  const trustContacts = useAppStore((state) => state.trustContacts);
  const verifications = useAppStore((state) => state.verifications);
  const simulatorAnswers = useAppStore((state) => state.simulatorAnswers);
  const privacyChecklist = useAppStore((state) => state.privacyChecklist);
  const threatIndicators = useAppStore((state) => state.threatIndicators);
  const notifications = useAppStore((state) => state.notifications);

  const [activeSection, setActiveSection] = useState("profile");
  const [clearOpen, setClearOpen] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
  });

  const { reset } = form;

  useEffect(() => {
    reset(profile);
  }, [profile, reset]);

  useEffect(() => {
    const elements = settingsSections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: "-96px 0px -58% 0px", threshold: [0.05, 0.2, 0.4] },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const watchedName =
    useWatch({ control: form.control, name: "name" }) || profile.name;
  const watchedEmail =
    useWatch({ control: form.control, name: "email" }) || profile.email;

  function onSaveProfile(values: ProfileValues) {
    updateProfile(values);
    toast.success("Demo profile saved locally", {
      description: "No account was created and no data left this browser.",
    });
  }

  function restoreSampleProfile() {
    reset(storeDefaults.profile);
    toast.info("Sample profile loaded into the form", {
      description: "Choose Save profile to apply it.",
    });
  }

  function setPreference<K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K],
  ) {
    updatePreferences({ [key]: value } as Partial<UserPreferences>);
  }

  function handleCompactSidebar(checked: boolean) {
    setSidebarCollapsed(checked);
    setPreference("compactSidebar", checked);
  }

  function handleExport() {
    downloadJson(
      {
        exportedAt: new Date().toISOString(),
        note:
          "Digital Doppelgänger frontend demo export. All records are fictional and were stored only in this browser.",
        profile,
        preferences,
        theme,
        notifications,
        cyberSenseHistory,
        monitoredProfiles,
        impersonationMatches,
        trustContacts,
        verifications,
        simulatorAnswers,
        privacyChecklist,
        threatIndicators,
        radarScans,
      },
      `digital-doppelganger-demo-${new Date().toISOString().slice(0, 10)}.json`,
    );
    toast.success("Demo data exported", {
      description: "A JSON file was downloaded by your browser.",
    });
  }

  function handleClearData() {
    resetDemoData();
    setClearOpen(false);
    toast.success("Demo data cleared", {
      description:
        "Local changes and activity were removed. The seeded sample workspace and your theme remain.",
    });
  }

  const dataSummary = [
    { label: "CyberSense analyses", value: cyberSenseHistory.length },
    { label: "Radar scans", value: radarScans.length },
    { label: "Monitored profiles", value: monitoredProfiles.length },
    { label: "Trusted contacts", value: trustContacts.length },
    { label: "Verification records", value: verifications.length },
    { label: "Simulator answers", value: simulatorAnswers.length },
  ];

  const appFacts = [
    {
      label: "Version",
      value: "1.0.0 · Frontend prototype",
    },
    {
      label: "Framework",
      value: "Next.js 16 · React 19 · TypeScript",
    },
    {
      label: "Interface",
      value: "Tailwind CSS · shadcn-style components",
    },
    {
      label: "Data layer",
      value: "Mock services · LocalStorage",
    },
    {
      label: "Demo network use",
      value: "No analysis or profile requests",
    },
    {
      label: "Storage key",
      value: "digital-doppelganger-store",
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="Make the workspace yours."
        description="Manage your local demo profile, appearance, preferences, and the sample data saved in this browser."
        actions={
          <Button variant="outline" onClick={handleExport}>
            <Download />
            Export demo data
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={profile.name} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-sm font-semibold">{profile.name}</p>
              <Badge variant="success" className="gap-1 px-1.5 py-0 text-[8px]">
                <ShieldCheck className="size-2.5" />
                Demo workspace
              </Badge>
            </div>
            <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
              {profile.email} · {profile.role}
            </p>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <LockKeyhole className="size-3 text-emerald-500" />
          Stored only in this browser
        </p>
      </div>

      <nav
        aria-label="Settings sections"
        className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden"
      >
        {settingsSections.map((section) => {
          const Icon = section.icon;
          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setActiveSection(section.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-medium transition-colors",
                activeSection === section.id
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              <Icon className="size-3" />
              {section.label}
            </a>
          );
        })}
      </nav>

      <div className="grid gap-5 lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-[94px] space-y-4">
            <nav
              aria-label="Settings sections"
              className="rounded-xl border border-border bg-card p-2"
            >
              <p className="px-2.5 pb-2 pt-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Workspace settings
              </p>
              <div className="space-y-0.5">
                {settingsSections.map((section) => {
                  const Icon = section.icon;
                  const active = activeSection === section.id;
                  return (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={() => setActiveSection(section.id)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium transition-colors",
                        active
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-3.5",
                          active ? "text-primary" : "text-muted-foreground",
                        )}
                      />
                      {section.label}
                      {active && (
                        <ChevronRight className="ml-auto size-3 text-muted-foreground" />
                      )}
                    </a>
                  );
                })}
              </div>
            </nav>

            <div className="rounded-xl border border-border bg-muted/25 p-3.5">
              <div className="flex items-center gap-2 text-[10px] font-semibold">
                <LockKeyhole className="size-3.5 text-emerald-500" />
                Local-only workspace
              </div>
              <p className="mt-1.5 text-[9px] leading-4 text-muted-foreground">
                This prototype does not have accounts, a database, or a backend.
                All changes stay in this browser.
              </p>
              <p className="mt-2 break-all rounded-md bg-card px-2 py-1 font-mono text-[8px] text-muted-foreground">
                digital-doppelganger-store
              </p>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <section id="profile" className="scroll-mt-24">
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300">
                      <UserRound className="size-4" />
                    </span>
                    <div>
                      <CardTitle className="text-sm">Your demo profile</CardTitle>
                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                        Used for greetings, avatar initials, and the sample
                        workspace label.
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-dashed">
                    Local only
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex items-center gap-4 rounded-xl border border-border bg-muted/20 p-4">
                  <Avatar name={watchedName} size="xl" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{watchedName}</p>
                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                      {watchedEmail}
                    </p>
                    <Badge variant="violet" className="mt-2 px-1.5 py-0 text-[8px]">
                      Fictional profile
                    </Badge>
                  </div>
                </div>

                <form
                  onSubmit={form.handleSubmit(onSaveProfile)}
                  className="space-y-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="profile-name">Display name</Label>
                      <Input
                        id="profile-name"
                        autoComplete="off"
                        {...form.register("name")}
                        aria-invalid={Boolean(form.formState.errors.name)}
                      />
                      {form.formState.errors.name && (
                        <p className="text-[10px] text-danger">
                          {form.formState.errors.name.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profile-email">Demo email</Label>
                      <Input
                        id="profile-email"
                        type="email"
                        autoComplete="off"
                        {...form.register("email")}
                        aria-invalid={Boolean(form.formState.errors.email)}
                      />
                      {form.formState.errors.email && (
                        <p className="text-[10px] text-danger">
                          {form.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profile-role">Role or workspace label</Label>
                    <Input
                      id="profile-role"
                      autoComplete="off"
                      {...form.register("role")}
                      aria-invalid={Boolean(form.formState.errors.role)}
                    />
                    {form.formState.errors.role && (
                      <p className="text-[10px] text-danger">
                        {form.formState.errors.role.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                      <Info className="size-3" />
                      Use fictional details in this prototype.
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={restoreSampleProfile}
                      >
                        <RotateCcw />
                        Restore sample
                      </Button>
                      <Button
                        type="submit"
                        loading={form.formState.isSubmitting}
                        disabled={!form.formState.isDirty}
                      >
                        <Save />
                        Save profile
                      </Button>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>
          </section>

          <section id="appearance" className="scroll-mt-24">
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300">
                      <Palette className="size-4" />
                    </span>
                    <div>
                      <CardTitle className="text-sm">Appearance</CardTitle>
                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                        Choose the workspace theme. Changes apply immediately and
                        are remembered in this browser.
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-dashed">
                    Saved automatically
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5 sm:p-6">
                <div className="grid gap-3 sm:grid-cols-3">
                  {themeOptions.map((option) => {
                    const Icon = option.icon;
                    const selected = theme === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setTheme(option.value)}
                        aria-pressed={selected}
                        className={cn(
                          "rounded-xl border p-2.5 text-left transition-all",
                          selected
                            ? "border-primary/50 bg-primary/[0.04] ring-2 ring-primary/10"
                            : "border-border hover:border-slate-300 dark:hover:border-slate-600",
                        )}
                      >
                        <ThemePreview mode={option.value} />
                        <span className="mt-3 flex items-center justify-between gap-2 px-0.5">
                          <span className="flex items-center gap-1.5 text-[11px] font-semibold">
                            <Icon className="size-3.5 text-muted-foreground" />
                            {option.title}
                          </span>
                          {selected ? (
                            <span className="grid size-4 place-items-center rounded-full bg-primary text-primary-foreground">
                              <Check className="size-2.5" />
                            </span>
                          ) : (
                            <span className="size-4 rounded-full border border-border" />
                          )}
                        </span>
                        <span className="mt-1 block px-0.5 text-[9px] leading-4 text-muted-foreground">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-muted/25 p-3">
                  <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                  <p className="text-[10px] leading-4 text-muted-foreground">
                    Hybrid is the default. Theme selection is stored in
                    LocalStorage and restored before the page finishes loading.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="notifications" className="scroll-mt-24">
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300">
                    <BellRing className="size-4" />
                  </span>
                  <div>
                    <CardTitle className="text-sm">Notifications</CardTitle>
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                      Choose which in-app demo notifications you would like to see.
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 p-5 sm:p-6">
                <PreferenceRow
                  id="preference-security-alerts"
                  title="Security alerts"
                  description="In-app notices about demo identity matches and risk findings."
                  checked={preferences.securityAlerts}
                  onCheckedChange={(checked) =>
                    setPreference("securityAlerts", checked)
                  }
                  icon={<BellRing />}
                />
                <PreferenceRow
                  id="preference-weekly-summary"
                  title="Weekly summary"
                  description="A local overview of your demo activity and learning progress."
                  checked={preferences.weeklySummary}
                  onCheckedChange={(checked) =>
                    setPreference("weeklySummary", checked)
                  }
                  icon={<CalendarDays />}
                />
                <PreferenceRow
                  id="preference-community-digest"
                  title="Community digest"
                  description="Fictional community threat highlights from the demo dataset."
                  checked={preferences.communityDigest}
                  onCheckedChange={(checked) =>
                    setPreference("communityDigest", checked)
                  }
                  icon={<Users />}
                />
                <PreferenceRow
                  id="preference-product-updates"
                  title="Product updates"
                  description="Occasional notes about new prototype features."
                  checked={preferences.productUpdates}
                  onCheckedChange={(checked) =>
                    setPreference("productUpdates", checked)
                  }
                  icon={<Sparkles />}
                />
                <DemoNotice title="No messages are sent" variant="info">
                  These preferences are stored locally for the prototype. The app
                  does not send email, SMS, or push notifications.
                </DemoNotice>
              </CardContent>
            </Card>
          </section>

          <section id="privacy" className="scroll-mt-24">
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <ShieldCheck className="size-4" />
                  </span>
                  <div>
                    <CardTitle className="text-sm">Privacy & data</CardTitle>
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                      Control local history, motion, and navigation density.
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 p-5 sm:p-6">
                <PreferenceRow
                  id="preference-save-history"
                  title="Save analysis history locally"
                  description="Keep CyberSense and Privacy Radar demo history in LocalStorage."
                  checked={preferences.saveHistoryLocally}
                  onCheckedChange={(checked) =>
                    setPreference("saveHistoryLocally", checked)
                  }
                  icon={<HardDrive />}
                />
                <PreferenceRow
                  id="preference-reduced-motion"
                  title="Reduce motion"
                  description="Minimise page transitions and non-essential animation."
                  checked={preferences.reducedMotion}
                  onCheckedChange={(checked) =>
                    setPreference("reducedMotion", checked)
                  }
                  icon={<Accessibility />}
                />
                <PreferenceRow
                  id="preference-compact-sidebar"
                  title="Compact sidebar"
                  description="Keep the desktop navigation collapsed into a slim icon rail."
                  checked={sidebarCollapsed}
                  onCheckedChange={handleCompactSidebar}
                  icon={<PanelLeft />}
                />
                <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/25 p-3">
                  <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                  <p className="text-[10px] leading-4 text-muted-foreground">
                    The prototype never sends uploaded files or analysis text to a
                    server. Browser data can still be cleared by your browser
                    settings or this page&apos;s data controls.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="data" className="scroll-mt-24">
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
                      <Database className="size-4" />
                    </span>
                    <div>
                      <CardTitle className="text-sm">Local demo data</CardTitle>
                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                        Review, export, or clear the records saved by this prototype.
                      </p>
                    </div>
                  </div>
                  <Badge variant="success" className="gap-1 px-1.5 py-0 text-[8px]">
                    <HardDrive className="size-2.5" />
                    LocalStorage
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {dataSummary.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-border bg-muted/20 p-3"
                    >
                      <p className="font-tabular text-lg font-semibold leading-none">
                        {item.value}
                      </p>
                      <p className="mt-1.5 text-[9px] leading-4 text-muted-foreground">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-md text-[10px] leading-4 text-muted-foreground">
                    Clearing restores the original seeded sample workspace. It
                    removes your local changes and history, but keeps the current
                    theme.
                  </p>
                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                    <Button variant="outline" onClick={handleExport}>
                      <Download />
                      Export JSON
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => setClearOpen(true)}
                    >
                      <Trash2 />
                      Clear demo data
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="about" className="scroll-mt-24">
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <Info className="size-4" />
                  </span>
                  <div>
                    <CardTitle className="text-sm">About this prototype</CardTitle>
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                      Version, technology, and the limits of this demonstration.
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-5 sm:p-6">
                <div className="grid gap-2 sm:grid-cols-2">
                  {appFacts.map((fact) => (
                    <div
                      key={fact.label}
                      className="rounded-lg border border-border p-3"
                    >
                      <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        {fact.label}
                      </p>
                      <p className="mt-1 break-words text-[10px] font-medium leading-4">
                        {fact.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-amber-200/70 bg-amber-50/50 p-3 dark:border-amber-900/60 dark:bg-amber-950/20">
                  <WifiOff className="mt-0.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
                  <p className="text-[10px] leading-4 text-amber-900/80 dark:text-amber-100/70">
                    Demo analyses, identity matches, app permissions, community
                    reports, and verification workflows are simulated. They are
                    not real security findings and should not be used to make
                    safety decisions.
                  </p>
                </div>

                <DemoNotice title="Known limitations" variant="simulation">
                  This is a frontend-only prototype. There is no account system,
                  real-time monitoring, server-side analysis, email delivery, or
                  external platform search. Clearing browser storage will remove
                  local demo data. A production product would need a reviewed
                  privacy model, security testing, moderation, and clear consent
                  flows.
                </DemoNotice>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>

      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="size-4 text-rose-500" />
              Clear local demo data?
            </DialogTitle>
            <DialogDescription>
              This removes your local changes and restores the original sample
              workspace. Your current theme is kept. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border border-border bg-muted/25 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              What will be cleared
            </p>
            <ul className="mt-2 space-y-1.5 text-[10px] leading-4 text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose-400" />
                CyberSense and Privacy Radar history
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose-400" />
                Added identity profiles and match decisions
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose-400" />
                Trust Circle changes and verification records
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-rose-400" />
                Simulator answers, checklist progress, and saved preferences
              </li>
            </ul>
          </div>

          <DemoNotice title="Export first if needed" variant="info" icon={<Download />}>
            The export button creates a JSON copy of the demo data in your browser.
            No data is uploaded anywhere.
          </DemoNotice>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setClearOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleClearData}>
              <Trash2 />
              Clear demo data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
