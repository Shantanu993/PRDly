import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.util";
import type { RequestWithId } from "./request-id.middleware";

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const requestId = (req as RequestWithId).requestId;
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const isProd = process.env.NODE_ENV === "production";

  if (err instanceof AppError) {
    logger.warn("Handled application error", {
      requestId,
      statusCode,
      path: req.originalUrl,
      method: req.method,
    });

    return res.status(statusCode).json({
      status: "error",
      message: err.message,
      requestId,
    });
  }

  logger.error("Unhandled server error", {
    requestId,
    statusCode,
    path: req.originalUrl,
    method: req.method,
    stack: isProd ? undefined : err.stack,
  });

  return res.status(500).json({
    status: "error",
    message: "Internal server error",
    requestId,
  });
};
