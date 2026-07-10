
import { z } from "zod";


export const nameValidationSchema = z
  .string({ error: "Please Provide Name" })
  .trim()
  .min(3)
  .max(190);

// Reusable Schemas
export const stringField = (min: number, errorMsg: string) =>
  z.string({ error: errorMsg }).trim().min(min, { message: errorMsg });

export const passwordCheck = z
  .string({ message: "Password is required" })
  .regex(/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/, {
    message:
      "Password must be at least 6 characters long and include at least one uppercase letter, one number, and one special character.",
  });

export const emailField = z
  .string({ error: "Email is required" })
  .email({ message: "Please enter a valid email address" })
  .refine((val) => val === val.toLowerCase(), {
    message: "Email must be in lowercase",
  });

  
// ******** Base User Schema *******
const baseUserSchema = z.object({
  name: stringField(3, "Name must be at least 3 characters long"),
  email: emailField,
  password: passwordCheck,
  confirm_password: z.string(),
});

// ******** Registration Schema *******
export const registrationSchema = baseUserSchema.refine(
  (data) => data.password === data.confirm_password,
  {
    message: "Passwords do not match",
    path: ["confirm_password"],
  }
);

// ******** Create User Schema *******
export const createUserSchema = z.object({
  name: nameValidationSchema,
  email: emailField,
});

// ******** Login Schema *******
export const loginSchema = z.object({
  email: emailField,
  password: stringField(5, "Password is required  ").trim(),
  meta_data: z.object({}).optional(),
});
