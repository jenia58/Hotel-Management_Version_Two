import { Prisma } from "../../../generated/prisma/client";
import { prisma } from "../../config/prisma";
import {
  escapeLikePattern,
  PUBLIC_ROOM_SORT,
  publicRoomProjection,
  roomProjection,
} from "./room.constant";
import {
  roomAlreadyDeletedError,
  roomDeletedError,
  roomNotFoundError,
  roomNumberAlreadyExistsError,
} from "./room.error";
import type {
  RoomListResult,
  RoomProjection,
  RoomResponse,
  PublicRoomListResult,
  PublicRoomRecord,
  PublicRoomResponse,
} from "./room.interface";
import type {
  CreateRoomInput,
  PublicRoomListQuery,
  RoomListQuery,
  UpdateRoomInput,
} from "./room.validation";

type RoomClient = Pick<Prisma.TransactionClient, "room">;

const serializeRoom = (room: RoomProjection): RoomResponse => ({
  id: room.id,
  roomNumber: room.roomNumber,
  name: room.name,
  type: room.type,
  description: room.description,
  pricePerNight: room.pricePerNight.toFixed(2),
  currency: room.currency,
  capacity: room.capacity,
  beds: room.beds,
  amenities: room.amenities,
  imageUrl: room.imageUrl,
  status: room.status,
  isDeleted: room.isDeleted,
  deletedAt: room.deletedAt,
  createdAt: room.createdAt,
  updatedAt: room.updatedAt,
});

const serializePublicRoom = (room: PublicRoomRecord): PublicRoomResponse => ({
  id: room.id,
  roomNumber: room.roomNumber,
  name: room.name,
  type: room.type,
  description: room.description,
  pricePerNight: room.pricePerNight.toFixed(2),
  currency: room.currency,
  capacity: room.capacity,
  beds: room.beds,
  amenities: room.amenities,
  imageUrl: room.imageUrl,
  status: room.status,
});

const publicRoomWhere = {
  isDeleted: false,
} satisfies Prisma.RoomWhereInput;

const isRoomNumberConflict = (error: unknown): boolean => {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== "P2002"
  ) {
    return false;
  }

  const target = error.meta?.target;
  const targetText = (
    Array.isArray(target) ? target.map(String).join(",") : String(target ?? "")
  ).toLowerCase();

  return targetText.includes("roomnumber");
};

const findRoomNumberOwner = async (
  client: RoomClient,
  roomNumber: string,
  excludedRoomId?: string,
) =>
  client.room.findFirst({
    where: {
      ...(excludedRoomId ? { id: { not: excludedRoomId } } : {}),
      roomNumber: {
        equals: roomNumber,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

const createRoom = async (input: CreateRoomInput): Promise<RoomResponse> => {
  const existingRoom = await findRoomNumberOwner(prisma, input.roomNumber);
  if (existingRoom) throw roomNumberAlreadyExistsError();

  try {
    const room = await prisma.room.create({
      data: {
        ...input,
        pricePerNight: new Prisma.Decimal(input.pricePerNight),
      },
      select: roomProjection,
    });

    return serializeRoom(room);
  } catch (error) {
    if (isRoomNumberConflict(error)) throw roomNumberAlreadyExistsError();
    throw error;
  }
};

const getRooms = async (query: RoomListQuery): Promise<RoomListResult> => {
  const search = query.search ? escapeLikePattern(query.search) : undefined;
  const where: Prisma.RoomWhereInput = {
    isDeleted: query.isDeleted,
    ...(query.status ? { status: query.status } : {}),
    ...(search
      ? {
          OR: [
            { roomNumber: { contains: search, mode: "insensitive" } },
            { name: { contains: search, mode: "insensitive" } },
            { type: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [rooms, total] = await Promise.all([
    prisma.room.findMany({
      where,
      select: roomProjection,
      skip: query.skip,
      take: query.limit,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
    prisma.room.count({ where }),
  ]);

  return {
    data: rooms.map(serializeRoom),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
    },
  };
};

const getRoomById = async (roomId: string): Promise<RoomResponse> => {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
    select: roomProjection,
  });

  if (!room) throw roomNotFoundError();
  return serializeRoom(room);
};

const getPublicRooms = async (
  query: PublicRoomListQuery,
): Promise<PublicRoomListResult> => {
  const [rooms, total] = await Promise.all([
    prisma.room.findMany({
      where: publicRoomWhere,
      select: publicRoomProjection,
      skip: query.skip,
      take: query.limit,
      orderBy: PUBLIC_ROOM_SORT[query.sort],
    }),
    prisma.room.count({ where: publicRoomWhere }),
  ]);

  return {
    data: rooms.map(serializePublicRoom),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
    },
  };
};

const getPublicRoomById = async (
  roomId: string,
): Promise<PublicRoomResponse> => {
  const room = await prisma.room.findFirst({
    where: { id: roomId, isDeleted: false },
    select: publicRoomProjection,
  });

  if (!room) throw roomNotFoundError();
  return serializePublicRoom(room);
};

const updateRoom = async (
  roomId: string,
  input: UpdateRoomInput,
): Promise<RoomResponse> => {
  try {
    const room = await prisma.$transaction(async (tx) => {
      const currentRoom = await tx.room.findUnique({
        where: { id: roomId },
        select: { id: true, roomNumber: true, isDeleted: true },
      });

      if (!currentRoom) throw roomNotFoundError();
      if (currentRoom.isDeleted) throw roomDeletedError();

      if (input.roomNumber && input.roomNumber !== currentRoom.roomNumber) {
        const owner = await findRoomNumberOwner(tx, input.roomNumber, roomId);
        if (owner) throw roomNumberAlreadyExistsError();
      }

      const data: Prisma.RoomUpdateManyMutationInput = {
        ...input,
        ...(input.pricePerNight
          ? { pricePerNight: new Prisma.Decimal(input.pricePerNight) }
          : {}),
      };

      const mutation = await tx.room.updateMany({
        where: { id: roomId, isDeleted: false },
        data,
      });

      if (mutation.count === 0) {
        const latestRoom = await tx.room.findUnique({
          where: { id: roomId },
          select: { id: true, isDeleted: true },
        });
        if (!latestRoom) throw roomNotFoundError();
        if (latestRoom.isDeleted) throw roomDeletedError();
        throw new Error("Room update could not be completed");
      }

      const updatedRoom = await tx.room.findUnique({
        where: { id: roomId },
        select: roomProjection,
      });
      if (!updatedRoom) throw roomNotFoundError();
      return updatedRoom;
    });

    return serializeRoom(room);
  } catch (error) {
    if (isRoomNumberConflict(error)) throw roomNumberAlreadyExistsError();
    throw error;
  }
};

const deleteRoom = async (roomId: string): Promise<RoomResponse> => {
  const now = new Date();
  const room = await prisma.$transaction(async (tx) => {
    const mutation = await tx.room.updateMany({
      where: { id: roomId, isDeleted: false },
      data: {
        isDeleted: true,
        deletedAt: now,
        status: "UNAVAILABLE",
      },
    });

    if (mutation.count === 0) {
      const existingRoom = await tx.room.findUnique({
        where: { id: roomId },
        select: { id: true, isDeleted: true },
      });
      if (!existingRoom) throw roomNotFoundError();
      if (existingRoom.isDeleted) throw roomAlreadyDeletedError();
      throw new Error("Room deletion could not be completed");
    }

    const deletedRoom = await tx.room.findUnique({
      where: { id: roomId },
      select: roomProjection,
    });
    if (!deletedRoom) throw roomNotFoundError();
    return deletedRoom;
  });

  return serializeRoom(room);
};

export const RoomService = {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  getPublicRooms,
  getPublicRoomById,
};
