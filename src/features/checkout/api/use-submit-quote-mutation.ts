import { useMutation, useQueryClient } from "@tanstack/react-query";

import { rfqKeys } from "@/features/rfqs";

import { cartQueryKeys } from "./cart-query-keys";
import { quoteService } from "./quote.service";

export function useSubmitQuoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: quoteService.submit,
    retry: false,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rfqKeys.all });
      void queryClient.invalidateQueries({ queryKey: cartQueryKeys.detail() });
    },
  });
}
