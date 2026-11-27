"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";
import { useAppStore } from "@/store/app-store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useAppStore((state) => state.theme);
  const reducedMotion = useAppStore((state) => state.preferences.reducedMotion);

  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;
    root.style.colorScheme = theme === "dark" ? "dark" : "light";
    root.dataset.reducedMotion = reducedMotion ? "true" : "false";
  }, [theme, reducedMotion]);

  return (
    <>
      {children}
      <Toaster
        theme={theme === "dark" ? "dark" : "light"}
        position="bottom-right"
        closeButton
        richColors
        toastOptions={{
          classNames: {
            toast:
              "!rounded-xl !border-border !bg-card !text-card-foreground !shadow-xl",
            description: "!text-muted-foreground",
            actionButton: "!bg-primary !text-primary-foreground",
          },
        }}
      />
    </>
  );
}
