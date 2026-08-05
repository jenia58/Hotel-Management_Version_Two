import { Router } from "express";
import {
  requireActiveUser,
  requireAuth,
  requirePhoneVerified,
} from "../../middlewares/auth.middleware";
import { IdentityController } from "./identity.controller";

const identityRouter = Router();
identityRouter.patch(
  "/",
  requireAuth,
  requireActiveUser,
  requirePhoneVerified,
  IdentityController.updateIdentity
);

export default identityRouter;
