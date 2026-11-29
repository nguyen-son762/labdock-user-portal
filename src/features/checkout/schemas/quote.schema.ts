import { z } from "zod";

import { defaultValidationTranslator, type ValidationTranslator } from "@/i18n/validation";
import type { RfqDetail } from "@/features/rfqs";

import { cartApiItemSchema } from "./cart.schema";

export function createQuoteContactSchema(t: ValidationTranslator = defaultValidationTranslator) {
  return z.object({
    fullName: z.string().trim().min(2, t("fullNameRequired")),
    phoneCountry: z.string().min(1, t("countryCodeRequired")),
    phone: z
      .string()
      .trim()
      .regex(/^\d[\d\s-]{6,18}$/, t("phoneInvalid")),
    email: z.email(t("emailInvalid")),
    companyName: z
      .string()
      .trim()
      .max(100, t("companyMaxLength", { max: 100 }))
      .optional(),
    region: z.string().trim().min(1, t("regionRequired")),
    message: z.string().trim().optional(),
  });
}

export const quoteContactSchema = createQuoteContactSchema();

export const submitQuoteInputSchema = z.object({
  contact: quoteContactSchema,
  itemIds: z.array(cartApiItemSchema.shape.id).min(1),
});

export const submitQuoteRequestSchema = z.object({
  cartItemIds: submitQuoteInputSchema.shape.itemIds,
  message: z.string().trim(),
  fullName: z.string().trim().min(2),
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/),
  email: z.email(),
  companyName: z.string().trim(),
  region: z.string().trim().min(1),
});

export type QuoteContactValues = z.infer<typeof quoteContactSchema>;
export type SubmitQuoteInput = z.infer<typeof submitQuoteInputSchema>;
export type QuoteSubmission = RfqDetail;
