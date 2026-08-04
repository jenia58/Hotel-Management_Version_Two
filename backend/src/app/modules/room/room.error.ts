import status from "http-status";
import AppError from "../../errors/AppError";

export const roomNotFoundError = () =>
  new AppError(status.NOT_FOUND, "Room not found", "ROOM_NOT_FOUND");

export const roomNumberAlreadyExistsError = () =>
  new AppError(
    status.CONFLICT,
    "A room with this room number already exists",
    "ROOM_NUMBER_ALREADY_EXISTS"
  );

export const roomDeletedError = () =>
  new AppError(status.CONFLICT, "Deleted rooms cannot be modified", "ROOM_DELETED");

export const roomAlreadyDeletedError = () =>
  new AppError(status.CONFLICT, "Room is already deleted", "ROOM_ALREADY_DELETED");
