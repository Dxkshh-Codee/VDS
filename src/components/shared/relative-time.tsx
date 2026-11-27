"use client";

import { useSyncExternalStore } from "react";
import { formatDate, formatRelativeTime } from "@/lib/utils";

const subscribeToHydration = () => () => {};

function useHydrated() {
  return useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
}

/**
 * Renders the current date only after hydration. The server and the first
 * client render agree on a stable placeholder, so statically generated pages
 * never hydrate with a date baked in at build time.
 */
export function ClientDate({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const label = hydrated
    ? new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(new Date())
    : "Today";

  return <span className={className}>{label}</span>;
}

function subscribeToMinute(callback: () => void) {
  const timer = window.setInterval(callback, 60_000);
  return () => window.clearInterval(timer);
}

function getMinuteSnapshot() {
  return Math.floor(Date.now() / 60_000);
}

function getServerMinuteSnapshot() {
  return null;
}

/**
 * Hydration-safe relative timestamp. Static HTML and the first client render
 * show a stable absolute date; after hydration the label becomes relative and
 * refreshes once a minute.
 */
export function RelativeTime({ date }: { date: string | number | Date }) {
  const minute = useSyncExternalStore(
    subscribeToMinute,
    getMinuteSnapshot,
    getServerMinuteSnapshot,
  );

  if (minute === null) {
    return (
      <>
        {formatDate(date, { month: "short", day: "numeric", timeZone: "UTC" })}
      </>
    );
  }

  return <>{formatRelativeTime(date)}</>;
}
