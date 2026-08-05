import { prisma } from "../../config/prisma";

const getDashboardStats = async () => {
  const [totalBookings, revenueAggregate, roomsOccupied, registeredGuests, recentBookings] =
    await Promise.all([
      prisma.booking.count(),
      prisma.booking.aggregate({
        _sum: {
          depositAmount: true,
        },
        where: {
          paymentStatus: "PAID",
        },
      }),
      prisma.room.count({
        where: {
          status: {
            not: "AVAILABLE",
          },
        },
      }),
      prisma.user.count({
        where: {
          role: "USER",
        },
      }),
      prisma.booking.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          totalAmount: true,
          depositAmount: true,
          currency: true,
          bookingStatus: true,
          paymentStatus: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          room: {
            select: {
              name: true,
              roomNumber: true,
            },
          },
        },
      }),
    ]);

  const totalRevenue = revenueAggregate._sum.depositAmount
    ? Number(revenueAggregate._sum.depositAmount)
    : 0;

  return {
    totalBookings,
    totalRevenue,
    roomsOccupied,
    registeredGuests,
    recentBookings,
  };
};

export const AdminDashboardService = { getDashboardStats };
