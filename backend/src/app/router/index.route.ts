import { Router } from "express";
import userRouter from "../modules/user/user.route";
import phoneOtpRouter from "../modules/phone-otp/phone-otp.route";
import identityRouter from "../modules/identity/identity.route";

type TModuleRoutes = {
  path: string;
  route: Router;
};

const router = Router();

const moduleRouters: TModuleRoutes[] = [
  { path: "/users", route: userRouter },
  { path: "/users/me/phone", route: phoneOtpRouter },
  { path: "/users/me/identity", route: identityRouter },
];

moduleRouters.forEach((route) => router.use(route.path, route.route));

export default router;
