"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Command,
  Search,
  Zap,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { navModules, searchItems } from "@/data/navigation";
import { DynamicIcon } from "./icon-map";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return searchItems.filter(
        (item) => item.category === "Module" || item.category === "Quick action",
      ).slice(0, 9);
    }
    return searchItems.filter((item) =>
      `${item.title} ${item.description} ${item.keywords}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [query]);

  function selectResult(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open global search"
        className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-0 text-left text-xs text-muted-foreground shadow-xs transition-colors hover:border-slate-300 hover:text-foreground sm:w-full sm:max-w-[280px] sm:justify-start sm:px-3 lg:max-w-[320px] dark:hover:border-slate-600"
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden truncate sm:inline">
          Search modules and demo activity…
        </span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground sm:flex">
          <Command className="size-2.5" />K
        </span>
      </button>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) setQuery("");
        }}
      >
        <DialogContent className="max-w-xl gap-0 overflow-hidden p-0" hideClose>
          <DialogHeader className="sr-only">
            <DialogTitle>Global search</DialogTitle>
            <DialogDescription>
              Search application modules, quick actions, and demo activity.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search modules and demo activity…"
              className="h-14 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded border border-border bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground hover:text-foreground"
            >
              ESC
            </button>
          </div>
          <div className="max-h-[420px] overflow-y-auto p-2">
            {results.length > 0 ? (
              <>
                <p className="px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {query ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Suggested"}
                </p>
                <div className="space-y-0.5">
                  {results.map((item) => {
                    const matchedModule = navModules.find(
                      (entry) => entry.href === item.href,
                    );
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectResult(item.href)}
                        className="group flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-muted"
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground shadow-xs [&_svg]:size-4 group-hover:text-primary">
                          {item.category === "Quick action" ? (
                            <Zap />
                          ) : item.category === "Demo activity" ? (
                            <Activity />
                          ) : (
                            <DynamicIcon name={matchedModule?.icon ?? "Sparkles"} />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-xs font-medium text-foreground">
                              {item.title}
                            </span>
                            <span className="shrink-0 text-[9px] font-medium uppercase tracking-wider text-muted-foreground/70">
                              {item.category}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                            {item.description}
                          </span>
                        </span>
                        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex min-h-48 flex-col items-center justify-center px-6 text-center">
                <span className="grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground">
                  <Search className="size-5" />
                </span>
                <p className="mt-3 text-sm font-medium">No results for “{query}”</p>
                <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                  Try a module name such as CyberSense, or an action like “redact image”.
                </p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-2.5 text-[10px] text-muted-foreground">
            <span>Local prototype search</span>
            <span className="flex items-center gap-1">
              <Command className="size-2.5" />K to open · Esc to close
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
