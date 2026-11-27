"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  Laptop,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import { navModules, settingsNav } from "@/data/navigation";
import { useAppStore } from "@/store/app-store";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GlobalSearch } from "./global-search";
import { NotificationsButton } from "./notifications-button";
import type { ThemeMode } from "@/types";

const themeOptions: {
  value: ThemeMode;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  {
    value: "hybrid",
    label: "Hybrid",
    description: "Light workspace, dark navigation",
    icon: Laptop,
  },
  {
    value: "light",
    label: "Light",
    description: "Bright, high-contrast workspace",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Low-light security operations",
    icon: Moon,
  },
];

export function Topbar({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const profile = useAppStore((state) => state.profile);
  const current =
    navModules.find((module) => module.href === pathname) ??
    (pathname === settingsNav.href ? settingsNav : undefined);
  const currentTheme = themeOptions.find((option) => option.value === theme) ?? themeOptions[0];
  const ThemeIcon = currentTheme.icon;

  return (
    <header className="sticky top-0 z-30 flex h-[70px] shrink-0 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        className="shrink-0 lg:hidden"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
      >
        <Menu />
      </Button>

      <div className="hidden min-w-0 items-center gap-2 text-xs sm:flex">
        <Link
          href="/dashboard"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          Workspace
        </Link>
        <ChevronRight className="size-3 text-muted-foreground/50" />
        <span className="truncate font-medium text-foreground">
          {current?.title ?? "Digital Doppelgänger"}
        </span>
      </div>

      <div className="min-w-0 sm:hidden">
        <p className="truncate text-sm font-semibold">
          {current?.title ?? "Digital Doppelgänger"}
        </p>
        <p className="text-[10px] text-muted-foreground">Demo workspace</p>
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <GlobalSearch />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Theme: ${currentTheme.label}. Change appearance`}
              className="grid size-9 place-items-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-card hover:text-foreground"
            >
              <ThemeIcon className="size-[18px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>Appearance</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={theme}
              onValueChange={(value) => setTheme(value as ThemeMode)}
            >
              {themeOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <DropdownMenuRadioItem
                    key={option.value}
                    value={option.value}
                    className="items-start py-2.5"
                  >
                    <span className="flex flex-col gap-0.5 pr-2">
                      <span className="flex items-center gap-2 text-xs font-medium">
                        <Icon className="size-3.5 text-muted-foreground" />
                        {option.label}
                      </span>
                      <span className="pl-5 text-[10px] text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                  </DropdownMenuRadioItem>
                );
              })}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/settings")}>
              <SlidersHorizontal />
              All appearance settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <NotificationsButton />

        <span className="mx-1 hidden h-5 w-px bg-border sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Open profile menu"
              className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-muted"
            >
              <Avatar name={profile.name} size="sm" />
              <span className="hidden max-w-28 truncate text-left text-[11px] font-medium xl:block">
                {profile.name}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <div className="flex items-center gap-3 px-2.5 py-2">
              <Avatar name={profile.name} size="md" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{profile.name}</p>
                <p className="truncate text-[10px] text-muted-foreground">{profile.email}</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-1.5">
              <ShieldCheck className="size-3" />
              Local demo workspace
            </DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => router.push("/settings")}>
                <Settings />
                Account & profile
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push("/settings#appearance")}>
                <Sun />
                Appearance & theme
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => router.push("/settings#data")}>
                <SlidersHorizontal />
                Data controls
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <div className="px-2.5 py-2 text-[10px] leading-4 text-muted-foreground">
              This is a frontend prototype. No real account is signed in.
            </div>
            <DropdownMenuItem onSelect={() => router.push("/dashboard")}>
              <LogOut className="rotate-180" />
              Return to dashboard
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
