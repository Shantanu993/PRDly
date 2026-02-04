import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { AppError } from "./error.middleware";

export const validate = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync(req.body);
      next();
    } catch (error: any) {
      const message = error.errors
        ? error.errors.map((e: any) => e.message).join(", ")
        : "Validation failed";
      next(new AppError(message, 400));
    }
  };
};
