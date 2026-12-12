"use client";

import { useIsMutating } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { Button } from "@/components/ui/button";

import { rfqKeys } from "../api/rfq-query-keys";
import { useRespondRfqMutation } from "../api/use-respond-rfq-mutation";
import type { RfqSummary } from "../schemas/rfq.schema";

export function RfqQuoteActions({ rfq }: { rfq: RfqSummary }) {
  const t = useTranslations("Rfqs");
  const mutation = useRespondRfqMutation();
  const isResponding = useIsMutating({ mutationKey: [...rfqKeys.all, "respond"] }) > 0;
  const submitting = useRef(false);

  if (rfq.status !== "Quoted") return null;

  function respond(action: "accept" | "decline") {
    if (submitting.current || isResponding) return;
    submitting.current = true;
    mutation.mutate(
      { id: rfq.id, action },
      {
        onSettled: () => {
          submitting.current = false;
        },
      },
    );
  }

  return (
    <div
      className="flex w-max flex-nowrap items-center gap-2"
      role="group"
      aria-label={`${t("action")} #${rfq.rfqNumber}`}
      aria-busy={mutation.isPending}
    >
      <Button type="button" size="sm" disabled={isResponding || mutation.isPending} onClick={() => respond("accept")}>
        {t("accept")}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isResponding || mutation.isPending}
        onClick={() => respond("decline")}
      >
        {t("decline")}
      </Button>
    </div>
  );
}
