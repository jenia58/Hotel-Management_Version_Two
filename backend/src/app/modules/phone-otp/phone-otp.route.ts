import { Router } from "express";
import { requireActiveUser, requireAuth } from "../../middlewares/auth.middleware";
import { PhoneOtpController } from "./phone-otp.controller";

const phoneOtpRouter = Router();
phoneOtpRouter.post("/send-otp", requireAuth, requireActiveUser, PhoneOtpController.sendOtp);
phoneOtpRouter.post("/verify", requireAuth, requireActiveUser, PhoneOtpController.verifyOtp);

export default phoneOtpRouter;
