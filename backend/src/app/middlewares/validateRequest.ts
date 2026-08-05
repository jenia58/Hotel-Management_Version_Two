import type { RequestHandler } from "express";
import type { z } from "zod";
import { catchAsync } from "../utils/catchAsync";

export const validateRequest = (schema: z.ZodTypeAny): RequestHandler =>
  catchAsync(async (req, _res, next) => {
    await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
      cookies: req.cookies,
    });
    next();
  });
