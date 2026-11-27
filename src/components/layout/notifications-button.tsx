"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  Fingerprint,
  Info,
  Network,
  ShieldCheck,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
import type { NotificationType } from "@/types";

const typeStyles: Record<
  NotificationType,
  { icon: typeof Bell; className: string }
> = {
  alert: {
    icon: Fingerprint,
    className: "bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300",
  },
  info: {
    icon: Info,
    className: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300",
  },
  success: {
    icon: ShieldCheck,
    className: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  community: {
    icon: Network,
    className: "bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-300",
  },
};

export function NotificationsButton() {
  const [open, setOpen] = useState(false);
  const notifications = useAppStore((state) => state.notifications);
  const markRead = useAppStore((state) => state.markNotificationRead);
  const markAllRead = useAppStore((state) => state.markAllNotificationsRead);
  const router = useRouter();
  const unread = notifications.filter((notification) => !notification.read).length;

  function handleOpen(notification: (typeof notifications)[number]) {
    markRead(notification.id);
    setOpen(false);
    router.push(notification.href);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          className="relative grid size-9 place-items-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-card hover:text-foreground"
        >
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-danger text-[8px] font-bold leading-none text-white ring-2 ring-background">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[calc(100vw-2rem)] max-w-[380px] p-0"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-[10px] text-muted-foreground">
              {unread > 0 ? `${unread} unread demo alert${unread === 1 ? "" : "s"}` : "All caught up"}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={markAllRead}
            disabled={unread === 0}
            className="h-7 px-2 text-[10px]"
          >
            <CheckCheck className="size-3" />
            Mark all read
          </Button>
        </div>
        <div className="max-h-[380px] overflow-y-auto p-1.5">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <Bell className="size-5 text-muted-foreground" />
              <p className="mt-2 text-xs font-medium">No notifications</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Demo alerts will appear here.
              </p>
            </div>
          ) : (
            notifications.map((notification) => {
              const style = typeStyles[notification.type];
              const Icon = style.icon;
              return (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => handleOpen(notification)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-lg px-2.5 py-3 text-left transition-colors hover:bg-muted",
                    !notification.read && "bg-primary/[0.025]",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-3.5",
                      style.className,
                    )}
                  >
                    <Icon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start gap-2">
                      <span className="flex-1 text-xs font-medium leading-5 text-foreground">
                        {notification.title}
                      </span>
                      {!notification.read && (
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                      )}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                      {notification.description}
                    </span>
                    <span className="mt-1 block text-[9px] text-muted-foreground/70">
                      {notification.time}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
        <div className="border-t border-border bg-muted/30 px-4 py-2 text-[9px] text-muted-foreground">
          Fictional alerts for demonstration only.
        </div>
      </PopoverContent>
    </Popover>
  );
}
