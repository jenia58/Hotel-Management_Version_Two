import { Router } from "express";
import { RoomController } from "./room.controller";

const publicRoomRouter = Router();

publicRoomRouter.get("/", RoomController.getPublicRooms);
publicRoomRouter.get("/:id", RoomController.getPublicRoomById);

export default publicRoomRouter;
