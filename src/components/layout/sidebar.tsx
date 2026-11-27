"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { navModules, settingsNav } from "@/data/navigation";
import { useAppStore } from "@/store/app-store";
import { Logo } from "@/components/shared/logo";
import { Avatar } from "@/components/shared/avatar";
import { DynamicIcon } from "./icon-map";
import { Button } from "@/components/ui/button";

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobile = false,
  onNavigate,
  onClose,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  mobile?: boolean;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const profile = useAppStore((state) => state.profile);
  const unreadMatches = useAppStore(
    (state) =>
      state.impersonationMatches.filter((match) => match.status === "new").length,
  );
  const isCollapsed = mobile ? false : collapsed;

  return (
    <aside
      className={cn(
        "relative flex h-full flex-col border-r border-white/[0.06] bg-sidebar text-slate-300",
        mobile ? "w-[286px]" : isCollapsed ? "w-[84px]" : "w-[268px]",
      )}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden sidebar-glow" />
      <div className="relative flex h-[78px] shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] px-4">
        <Logo collapsed={isCollapsed} />
        {mobile ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close navigation"
            className="text-slate-400 hover:bg-white/[0.06] hover:text-white"
          >
            <X />
          </Button>
        ) : (
          !isCollapsed && (
            <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              Demo
            </span>
          )
        )}
      </div>

      <nav
        aria-label="Main navigation"
        className={cn(
          "relative flex-1 overflow-y-auto px-3 py-4",
          isCollapsed && "px-2.5",
        )}
      >
        <div className="space-y-1">
          {navModules.slice(0, 1).map((item) => (
            <SidebarLink
              key={item.id}
              item={item}
              active={pathname === item.href}
              collapsed={isCollapsed}
              onClick={onNavigate}
            />
          ))}
        </div>

        <div className={cn("my-4 h-px bg-white/[0.06]", isCollapsed && "mx-2")} />
        {!isCollapsed && (
          <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-600">
            Protection modules
          </p>
        )}

        <div className="space-y-1">
          {navModules.slice(1).map((item) => (
            <SidebarLink
              key={item.id}
              item={item}
              active={pathname === item.href}
              collapsed={isCollapsed}
              onClick={onNavigate}
              badge={item.id === "identity" && unreadMatches > 0 ? unreadMatches : undefined}
            />
          ))}
        </div>

        <div className={cn("my-4 h-px bg-white/[0.06]", isCollapsed && "mx-2")} />

        <SidebarLink
          item={{
            id: settingsNav.id,
            title: settingsNav.title,
            shortTitle: settingsNav.title,
            href: settingsNav.href,
            description: settingsNav.description,
            icon: settingsNav.icon,
          }}
          active={pathname === settingsNav.href}
          collapsed={isCollapsed}
          onClick={onNavigate}
        />

        {!isCollapsed && (
          <div className="mt-5 rounded-xl border border-blue-400/10 bg-blue-500/[0.06] p-3">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-blue-200">
              <Sparkles className="size-3.5" />
              Frontend prototype
            </div>
            <p className="mt-1.5 text-[10px] leading-4 text-slate-500">
              All analyses and community data are fictional demonstrations.
            </p>
          </div>
        )}
      </nav>

      <div className="relative shrink-0 border-t border-white/[0.06] p-3">
        <Link
          href="/settings"
          onClick={onNavigate}
          title={isCollapsed ? `${profile.name} — profile settings` : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.05]",
            isCollapsed && "justify-center",
          )}
        >
          <Avatar name={profile.name} size="md" />
          {!isCollapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-white">
                  {profile.name}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                  Demo workspace
                </span>
              </span>
              <ChevronRight className="size-3.5 text-slate-600" />
            </>
          )}
        </Link>

        {!mobile && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className={cn(
              "mt-2 flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-[11px] text-slate-500 transition-colors hover:bg-white/[0.04] hover:text-slate-300",
              isCollapsed && "justify-center",
            )}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <>
                <PanelLeftClose className="size-4" />
                Collapse sidebar
                <span className="ml-auto flex items-center text-slate-600">
                  <ChevronLeft className="size-3" />
                </span>
              </>
            )}
          </button>
        )}
      </div>
    </aside>
  );
}

function SidebarLink({
  item,
  active,
  collapsed,
  onClick,
  badge,
}: {
  item: {
    id: string;
    title: string;
    shortTitle: string;
    href: string;
    icon: string;
    description: string;
  };
  active: boolean;
  collapsed: boolean;
  onClick?: () => void;
  badge?: number;
}) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      title={collapsed ? item.title : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-[12.5px] font-medium transition-all duration-150",
        active
          ? "bg-white/[0.075] text-white shadow-sm ring-1 ring-white/[0.07]"
          : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100",
        collapsed && "justify-center px-0",
      )}
    >
      {active && (
        <span className="absolute -left-0.5 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-blue-400" />
      )}
      <DynamicIcon
        name={item.icon}
        className={cn(
          "size-[17px] shrink-0 transition-colors",
          active
            ? "text-blue-300"
            : "text-slate-500 group-hover:text-slate-300",
        )}
        strokeWidth={1.9}
      />
      {!collapsed && (
        <>
          <span className="truncate">{item.title}</span>
          {badge !== undefined && (
            <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-violet-300 ring-1 ring-violet-400/20">
              {badge}
            </span>
          )}
        </>
      )}
      {collapsed && badge !== undefined && (
        <span className="absolute right-2 top-2 size-1.5 rounded-full bg-violet-400 ring-2 ring-sidebar" />
      )}
    </Link>
  );
}
