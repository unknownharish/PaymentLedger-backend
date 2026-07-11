import { z } from "zod";

export const createInvoiceSchema = z.object({
  customerId: z.uuid("Invalid customer id."),
  accountId: z.uuid("Invalid account id."),

  issueDate: z.coerce.date(),

  dueDate: z.coerce.date(),

  items: z
    .array(
      z.object({
        description: z
          .string()
          .trim()
          .min(1, "Description is required.")
          .max(255),

        quantity: z.number().int().positive("Quantity must be greater than 0."),

        unitPriceCents: z
          .number()
          .int()
          .nonnegative("Unit price cannot be negative."),
      }),
    )
    .min(1, "Invoice must contain at least one item."),
});

export const updateInvoiceSchema = z.object({
  dueDate: z.coerce.date().optional(),

  status: z.enum(["DRAFT", "SENT", "PAID", "OVERDUE"]).optional(),
});
