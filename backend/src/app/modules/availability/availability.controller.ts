import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { roomIdParamSchema } from "../room/room.validation";
import { AvailabilityService } from "./availability.service";
import { availabilityQuerySchema } from "./availability.validation";

const checkAvailability: RequestHandler = catchAsync(async (req, res) => {
  const { id } = roomIdParamSchema.parse(req.params);
  const query = availabilityQuerySchema.parse(req.query);
  const data = await AvailabilityService.checkAvailability(id, query);

  res.status(status.OK).json({
    success: true,
    message: "Room availability checked successfully",
    data,
  });
});

export const AvailabilityController = { checkAvailability };
