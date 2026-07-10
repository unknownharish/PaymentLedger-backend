import { ZodError,ZodType, ZodObject } from "zod";
import type { Request, Response, NextFunction, RequestHandler } from "express";


export const validate =
  (
    schema: ZodType<any> | ZodObject<any>,
    dataSource: "body" | "query" | "params" | "combined" = "body"
  ): RequestHandler =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      let data: any;

      switch (dataSource) {
        case "body":
          data = req.body;
          break;
        case "query":
          data = req.query;
          break;
        case "params":
          data = req.params;
          break;
        case "combined":
          data = {
            ...req.body,
            ...req.query,
            ...req.params,
          };
          break;
        default:
          data = req.body;
      }
      await schema.parseAsync(data);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = formatZodError(error);
        res.status(422).json({
          status: false,
          errors,
        });
        return;
      }
      next(error);
    }
  };



  
export const formatZodError = (
  error: any,
  options: any = {
    fieldKey: "field",
    messageKey: "message",
  }
): { [key: string]: string }[] => {
  // Return an array of objects
  const { fieldKey = "field", messageKey = "message" } = options;
  const formattedErrors: { [key: string]: string }[] = []; // Store array of field-message objects

  try {
    // If it's a ZodError
    if (error instanceof ZodError) {
      error.issues.forEach((issue) => {
        if (issue.path?.[0]) {
          formattedErrors.push({
            [fieldKey]: issue.path[0].toString(),
            [messageKey]: issue.message,
          });
        } else if (
          issue.code === "unrecognized_keys" &&
          Array.isArray(issue.keys)
        ) {
          issue.keys.forEach((key) => {
            formattedErrors.push({
              [fieldKey]: key,
              [messageKey]: `'${key}' is not a valid field`,
            });
          });
        }
      });
      const uniqueErrors = Array.from(
        new Set(formattedErrors.map((error) => JSON.stringify(error)))
      ).map((errorString) => JSON.parse(errorString));
      return uniqueErrors;
    }

    // If it's an array of ErrorItems
    if (Array.isArray(error)) {
      error.forEach((item) => {
        const field = item[fieldKey];
        const message = item[messageKey];
        if (field && message) {
          formattedErrors.push({
            [fieldKey]: field,
            [messageKey]: message,
          });
        }
      });
      const uniqueErrors = Array.from(
        new Set(formattedErrors.map((error) => JSON.stringify(error)))
      ).map((errorString) => JSON.parse(errorString));
      return uniqueErrors;
    }

    // If it's an object with key-value pairs of errors
    if (error && typeof error === "object" && !("errors" in error)) {
      Object.entries(error).forEach(([field, message]) => {
        if (typeof message === "string") {
          formattedErrors.push({
            [fieldKey]: field,
            [messageKey]: message,
          });
        }
      });
      return formattedErrors;
    }

    // If it's a simple string error
    if (typeof error === "string") {
      formattedErrors.push({
        [fieldKey]: "error",
        [messageKey]: error,
      });
      return formattedErrors;
    }

    // If it's a standard Error object
    if (error instanceof Error) {
      formattedErrors.push({
        [fieldKey]: "error",
        [messageKey]: error.message,
      });
      return formattedErrors;
    }

    return formattedErrors;
  } catch {
    // Fallback for any unexpected error formats
    formattedErrors.push({
      [fieldKey]: "error",
      [messageKey]: "An unexpected error occurred",
    });
    return formattedErrors;
  }
};
