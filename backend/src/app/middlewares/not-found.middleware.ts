import type { RequestHandler } from "express";
import status from "http-status";

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(status.NOT_FOUND).json({
    success: false,
    message: "API route not found",
    errorSources: [{ path: req.originalUrl, message: "The requested API route does not exist" }],
  });
};
