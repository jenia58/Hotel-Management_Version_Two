import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.middleware";
import { RoomController } from "./room.controller";

const roomRouter = Router();

roomRouter.use(requireAuth, requireActiveUser, requireRole("ADMIN"));

roomRouter.post("/", RoomController.createRoom);
roomRouter.get("/", RoomController.getRooms);
roomRouter.get("/:id", RoomController.getRoomById);
roomRouter.patch("/:id", RoomController.updateRoom);
roomRouter.delete("/:id", RoomController.deleteRoom);

export default roomRouter;
