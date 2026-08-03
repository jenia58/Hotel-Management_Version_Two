import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { UserController } from "./user.controller";

const userRouter = Router();

userRouter.get("/me", requireAuth, UserController.getCurrentUser);

export default userRouter;
