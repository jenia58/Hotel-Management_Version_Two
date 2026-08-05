import { Router } from "express";
import userRouter from "../modules/user/user.route";
import phoneOtpRouter from "../modules/phone-otp/phone-otp.route";
import identityRouter from "../modules/identity/identity.route";
import adminRoomRouter from "../modules/room/room.admin.route";
import publicRoomRouter from "../modules/room/room.public.route";
import availabilityRouter from "../modules/availability/availability.route";
import bookingRouter from "../modules/booking/booking.route";
import cancellationRouter from "../modules/cancellation/cancellation.route";
import paymentRouter from "../modules/payment/payment.route";
import refundRouter from "../modules/refund/refund.route";
import adminBookingRouter from "../modules/admin-booking/admin-booking.route";
import notificationRouter from "../modules/notification/notification.route";
import adminDashboardRouter from "../modules/admin-dashboard/admin-dashboard.route";
import adminUserRouter from "../modules/admin-user/admin-user.route";

type TModuleRoutes = {
  path: string;
  route: Router;
};

const router = Router();

const moduleRouters: TModuleRoutes[] = [
  { path: "/users", route: userRouter },
  { path: "/users/me/phone", route: phoneOtpRouter },
  { path: "/users/me/identity", route: identityRouter },
  { path: "/rooms", route: availabilityRouter },
  { path: "/rooms", route: publicRoomRouter },
  { path: "/admin/rooms", route: adminRoomRouter },
  { path: "/bookings", route: bookingRouter },
  { path: "/bookings", route: cancellationRouter },
  { path: "/payments", route: paymentRouter },
  { path: "/refunds", route: refundRouter },
  { path: "/admin/bookings", route: adminBookingRouter },
  { path: "/admin/email-logs", route: notificationRouter },
  { path: "/admin/dashboard", route: adminDashboardRouter },
  { path: "/admin/users", route: adminUserRouter },
];

router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Hotel Management API v1',
  });
});

moduleRouters.forEach((route) => router.use(route.path, route.route));

export default router;
