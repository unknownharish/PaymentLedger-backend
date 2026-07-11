import z from "zod";

export const createCustomerSchema = z.object({
    name: z.string().trim().min(2).max(100),

    email: z.email().toLowerCase(),
  })


export const updateCustomerSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),

    email: z.email().toLowerCase().optional(),
  })
