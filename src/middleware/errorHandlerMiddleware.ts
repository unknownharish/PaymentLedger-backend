import type { Request, Response, NextFunction } from "express";
import Env from "../env.js";
interface Errors extends Error {
  statusCode: number;
}

const globalErrorHandler = async (
  err: Errors,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const statusCode = err.statusCode || 500;
  const errorMessage = err.message || "Internal Server Error";
  const errorStack = err.stack || "";

    // Log the error details
  res.status(statusCode).json({ message: errorMessage });

  next();
};

export default globalErrorHandler;
