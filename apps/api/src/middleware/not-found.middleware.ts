import { Request, Response } from "express";
import { logger } from "../utils/logger.util";
import type { RequestWithId } from "./request-id.middleware";

export const notFoundHandler = (req: Request, res: Response) => {
  const requestId = (req as RequestWithId).requestId;

  logger.warn("route_not_found", {
    requestId,
    path: req.originalUrl,
    method: req.method,
  });

  res.status(404).json({
    status: "error",
    message: `Route ${req.originalUrl} not found`,
    requestId,
  });
};
