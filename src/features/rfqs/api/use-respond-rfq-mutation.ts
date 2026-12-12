import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api-error";

import { rfqKeys } from "./rfq-query-keys";
import { rfqsService } from "./rfqs.service";

export function useRespondRfqMutation() {
  const queryClient = useQueryClient();
  const t = useTranslations("Rfqs");
  const tErrors = useTranslations("ApiErrors");

  return useMutation({
    mutationKey: [...rfqKeys.all, "respond"],
    mutationFn: ({ id, action }: { id: string; action: "accept" | "decline" }) => rfqsService.respond(id, action),
    retry: false,
    onError: (error) => toast.error(getApiErrorMessage(error, tErrors, { preferDetail: true })),
    onSuccess: async (rfq, { action }) => {
      await queryClient.cancelQueries({ queryKey: rfqKeys.detail(rfq.id), exact: true });
      queryClient.setQueryData(rfqKeys.detail(rfq.id), rfq);
      toast.success(t(action === "accept" ? "acceptSuccess" : "declineSuccess", { number: rfq.rfqNumber }));
      await queryClient.invalidateQueries({ queryKey: rfqKeys.lists });
    },
  });
}
