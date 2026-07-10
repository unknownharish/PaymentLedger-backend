import { z } from "zod";

export const createPaymentSchema = z.object({
  body: z.object({
    invoiceId: z.uuid("Invalid invoice id."),

    accountId: z.uuid("Invalid account id."),

    amountCents: z
      .number()
      .int()
      .positive("Amount must be greater than zero."),

    paymentReference: z
      .string()
      .trim()
      .min(1)
      .max(100),
  }),
});