"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { Progress } from "@/components/ui/progress";
import { NAVIGATION_PROGRESS_EVENT, startNavigationProgress } from "@/lib/navigation-progress";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const route = `${pathname}?${searchParams.toString()}`;
  const committedRoute = useRef(route);
  const [phase, setPhase] = useState<"idle" | "loading" | "complete">("idle");
  const [value, setValue] = useState(8);
  const interval = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const clearTimers = useCallback(() => {
    clearInterval(interval.current);
    clearTimeout(timeout.current);
  }, []);

  const complete = useCallback(() => {
    clearTimers();
    setValue(100);
    setPhase((current) => (current === "idle" ? current : "complete"));
    timeout.current = setTimeout(() => setPhase("idle"), 400);
  }, [clearTimers]);

  useEffect(() => {
    if (committedRoute.current !== route) {
      committedRoute.current = route;
      complete();
    }
  }, [route, complete]);

  useEffect(() => {
    const start = () => {
      clearTimers();
      setValue(8);
      setPhase("loading");
      interval.current = setInterval(() => setValue((current) => current + (94 - current) * 0.12), 250);
      // Recover if a navigation is cancelled or fails without committing a new URL.
      timeout.current = setTimeout(complete, 30_000);
    };
    let pointerStart: { x: number; y: number } | null = null;
    let isDragging = false;
    const handlePointerDown = (event: PointerEvent) => {
      pointerStart = { x: event.clientX, y: event.clientY };
      isDragging = false;
    };
    const handlePointerMove = (event: PointerEvent) => {
      if (pointerStart && Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 5) {
        isDragging = true;
      }
    };
    const handlePointerEnd = () => {
      pointerStart = null;
    };
    const handleClick = (event: MouseEvent) => {
      if (
        (isDragging && event.detail !== 0) ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;
      startNavigationProgress(anchor.href);
    };
    const handlePopState = () => {
      if (`${window.location.pathname}?${window.location.search.slice(1)}` !== committedRoute.current) start();
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("pointermove", handlePointerMove, true);
    document.addEventListener("pointerup", handlePointerEnd, true);
    document.addEventListener("pointercancel", handlePointerEnd, true);
    document.addEventListener("click", handleClick, true);
    window.addEventListener(NAVIGATION_PROGRESS_EVENT, start);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("pageshow", complete);
    return () => {
      clearTimers();
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("pointermove", handlePointerMove, true);
      document.removeEventListener("pointerup", handlePointerEnd, true);
      document.removeEventListener("pointercancel", handlePointerEnd, true);
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener(NAVIGATION_PROGRESS_EVENT, start);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("pageshow", complete);
    };
  }, [clearTimers, complete]);

  if (phase === "idle") return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[100] transition-opacity duration-200 motion-reduce:transition-none ${phase === "complete" ? "opacity-0 delay-200" : "opacity-100"}`}
    >
      <Progress
        value={value}
        className="h-0.5 rounded-none bg-transparent [&>div]:bg-primary [&>div]:duration-300 [&>div]:ease-out motion-reduce:[&>div]:transition-none"
      />
    </div>
  );
}
