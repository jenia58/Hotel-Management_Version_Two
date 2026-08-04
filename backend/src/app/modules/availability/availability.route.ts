import { Router } from "express";
import { AvailabilityController } from "./availability.controller";

const availabilityRouter = Router();

availabilityRouter.get(
  "/:id/availability",
  AvailabilityController.checkAvailability,
);

export default availabilityRouter;
