"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { STEPS } from "@/lib/listing";
import { HUB_ROUTES } from "@/lib/nav";

// All pages are small and static, so we prefetch them once the app is idle.
// Every later click is served from the client cache with no network wait.
const ROUTES = [
  ...HUB_ROUTES, "/sign-in", "/sign-in/help", "/sign-up",
  "/list-property", "/list-property/count", "/list-property/confirm", ...STEPS.map((s) => s.path),
];

export default function PrefetchRoutes() {
  const router = useRouter();
  useEffect(() => {
    const run = () => ROUTES.forEach((r) => router.prefetch(r));
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(run);
    else setTimeout(run, 300);
  }, [router]);
  return null;
}
