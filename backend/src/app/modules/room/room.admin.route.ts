import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requireRole,
} from "../../middlewares/auth.middleware";
import { RoomController } from "./room.controller";

const adminRoomRouter = Router();

adminRoomRouter.use(requireAuth, requireActiveUser, requireRole("ADMIN"));

adminRoomRouter.post("/", RoomController.createRoom);
adminRoomRouter.get("/", RoomController.getRooms);
adminRoomRouter.get("/:id", RoomController.getRoomById);
adminRoomRouter.patch("/:id", RoomController.updateRoom);
adminRoomRouter.delete("/:id", RoomController.deleteRoom);

export default adminRoomRouter;
