"use client";

import { useLocale } from "next-intl";
import { createNavigation } from "next-intl/navigation";
import { useMemo } from "react";

import { startNavigationProgress } from "@/lib/navigation-progress";

import { routing } from "./routing";

const { useRouter: useIntlRouter, getPathname } = createNavigation(routing);

export function useRouter() {
  const router = useIntlRouter();
  const locale = useLocale();

  return useMemo(
    () => ({
      ...router,
      push(...args: Parameters<typeof router.push>) {
        startNavigationProgress(getPathname({ href: args[0], locale: args[1]?.locale ?? locale }));
        return router.push(...args);
      },
      replace(...args: Parameters<typeof router.replace>) {
        startNavigationProgress(getPathname({ href: args[0], locale: args[1]?.locale ?? locale }));
        return router.replace(...args);
      },
    }),
    [router, locale],
  );
}
