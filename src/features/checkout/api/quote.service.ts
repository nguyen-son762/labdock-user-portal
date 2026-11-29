import { rfqDetailSchema } from "@/features/rfqs";
import { httpClient } from "@/lib/http-client";

import {
  submitQuoteInputSchema,
  submitQuoteRequestSchema,
  type QuoteSubmission,
  type SubmitQuoteInput,
} from "../schemas/quote.schema";

export const quoteService = {
  async submit(input: SubmitQuoteInput): Promise<QuoteSubmission> {
    const { contact, itemIds } = submitQuoteInputSchema.parse(input);
    const nationalPhone = contact.phone.replace(/[\s-]/g, "").replace(/^0/, "");
    const body = submitQuoteRequestSchema.parse({
      cartItemIds: itemIds,
      message: contact.message ?? "",
      fullName: contact.fullName,
      phone: `+${contact.phoneCountry}${nationalPhone}`,
      email: contact.email,
      companyName: contact.companyName ?? "",
      region: contact.region,
    });
    const response = await httpClient.post<unknown>("/rfqs/from-cart", body);
    return rfqDetailSchema.parse(response.data);
  },
};
