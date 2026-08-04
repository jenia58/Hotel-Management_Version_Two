import type { RequestHandler } from "express";
import status from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { RoomService } from "./room.service";
import {
  createRoomSchema,
  publicRoomListQuerySchema,
  roomIdParamSchema,
  roomListQuerySchema,
  updateRoomSchema,
} from "./room.validation";

const createRoom: RequestHandler = catchAsync(async (req, res) => {
  const data = await RoomService.createRoom(createRoomSchema.parse(req.body));
  res.status(status.CREATED).json({
    success: true,
    message: "Room created successfully",
    data,
  });
});

const getRooms: RequestHandler = catchAsync(async (req, res) => {
  const result = await RoomService.getRooms(
    roomListQuerySchema.parse(req.query),
  );
  res.status(status.OK).json({
    success: true,
    message: "Rooms retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const getRoomById: RequestHandler = catchAsync(async (req, res) => {
  const { id } = roomIdParamSchema.parse(req.params);
  const data = await RoomService.getRoomById(id);
  res.status(status.OK).json({
    success: true,
    message: "Room retrieved successfully",
    data,
  });
});

const updateRoom: RequestHandler = catchAsync(async (req, res) => {
  const { id } = roomIdParamSchema.parse(req.params);
  const data = await RoomService.updateRoom(
    id,
    updateRoomSchema.parse(req.body),
  );
  res.status(status.OK).json({
    success: true,
    message: "Room updated successfully",
    data,
  });
});

const deleteRoom: RequestHandler = catchAsync(async (req, res) => {
  const { id } = roomIdParamSchema.parse(req.params);
  const data = await RoomService.deleteRoom(id);
  res.status(status.OK).json({
    success: true,
    message: "Room deleted successfully",
    data,
  });
});

const getPublicRooms: RequestHandler = catchAsync(async (req, res) => {
  const result = await RoomService.getPublicRooms(
    publicRoomListQuerySchema.parse(req.query),
  );
  res.status(status.OK).json({
    success: true,
    message: "Rooms retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const getPublicRoomById: RequestHandler = catchAsync(async (req, res) => {
  const { id } = roomIdParamSchema.parse(req.params);
  const data = await RoomService.getPublicRoomById(id);
  res.status(status.OK).json({
    success: true,
    message: "Room retrieved successfully",
    data,
  });
});

export const RoomController = {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  getPublicRooms,
  getPublicRoomById,
};
