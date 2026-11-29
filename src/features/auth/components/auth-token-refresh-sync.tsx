"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { authTokenStore } from "@/lib/auth-token-store";

import { authSessionQueryKeys } from "../api/auth-session-query-keys";

export function AuthTokenRefreshSync() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubscribeRefresh = authTokenStore.onRefresh(() => router.refresh());
    const unsubscribeSession = authTokenStore.onSessionChange(() => {
      const sessionQuery = queryClient.getQueryCache().find({ queryKey: authSessionQueryKeys.current(), exact: true });
      queryClient.removeQueries({ predicate: (query) => query !== sessionQuery });

      const metadata = authTokenStore.getSessionMetadata();
      queryClient.setQueryData(
        authSessionQueryKeys.current(),
        metadata ? { authenticated: true, ...metadata } : { authenticated: false },
      );
      router.refresh();
    });

    return () => {
      unsubscribeRefresh();
      unsubscribeSession();
    };
  }, [queryClient, router]);

  return null;
}
