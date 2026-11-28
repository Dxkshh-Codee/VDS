"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Fingerprint } from "lucide-react";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 dark:bg-[#0b1220]">
      <div className="flex flex-col items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-500 shadow-lg shadow-blue-600/25">
          <Fingerprint className="size-5 text-white" strokeWidth={2.2} />
        </span>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Opening your dashboard…
        </p>
      </div>
    </main>
  );
}
