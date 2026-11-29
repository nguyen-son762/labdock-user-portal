"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { refreshAuthSession } from "@/lib/http-client";
import { authTokenStore } from "@/lib/auth-token-store";

import { authSessionQueryKeys } from "../api/auth-session-query-keys";

export function AuthTokenRefreshSync() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    let refreshTimeout: ReturnType<typeof setTimeout> | undefined;
    let lastAttemptedExpiry: string | null = null;

    const scheduleRefresh = () => {
      if (refreshTimeout) clearTimeout(refreshTimeout);

      const metadata = authTokenStore.getSessionMetadata();
      if (!metadata || metadata.expiresAt === lastAttemptedExpiry) return;

      const refreshAt = Date.parse(metadata.expiresAt) - 30_000;
      const delay = Math.min(Math.max(0, refreshAt - Date.now()), 2_147_000_000);
      refreshTimeout = setTimeout(() => {
        lastAttemptedExpiry = metadata.expiresAt;
        void refreshAuthSession().catch(() => undefined);
      }, delay);
    };

    const unsubscribeRefresh = authTokenStore.onRefresh(() => {
      scheduleRefresh();
      router.refresh();
    });
    const unsubscribeSession = authTokenStore.onSessionChange(() => {
      lastAttemptedExpiry = null;
      scheduleRefresh();
      const sessionQuery = queryClient.getQueryCache().find({ queryKey: authSessionQueryKeys.current(), exact: true });
      queryClient.removeQueries({ predicate: (query) => query !== sessionQuery });

      const metadata = authTokenStore.getSessionMetadata();
      queryClient.setQueryData(
        authSessionQueryKeys.current(),
        metadata ? { authenticated: true, ...metadata } : { authenticated: false },
      );
      router.refresh();
    });

    scheduleRefresh();

    return () => {
      if (refreshTimeout) clearTimeout(refreshTimeout);
      unsubscribeRefresh();
      unsubscribeSession();
    };
  }, [queryClient, router]);

  return null;
}
