import { useMutation, useQueryClient } from "@tanstack/react-query";

import { currentUserQueryOptions } from "@/features/profile";

import { authService } from "./auth.service";
import { authSessionQueryKeys } from "./auth-session-query-keys";

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Parameters<typeof authService.login>[0]) => {
      const session = await authService.login(input);
      await queryClient.cancelQueries();
      // Keep the mounted header's session observer subscribed when login does not navigate away.
      const sessionQuery = queryClient.getQueryCache().find({ queryKey: authSessionQueryKeys.current(), exact: true });
      queryClient.removeQueries({ predicate: (query) => query !== sessionQuery });
      queryClient.getMutationCache().clear();
      void queryClient.prefetchQuery(currentUserQueryOptions());
      return session;
    },
    retry: false,
    onSuccess: (session) => {
      queryClient.setQueryData(authSessionQueryKeys.current(), session);
    },
  });
}
