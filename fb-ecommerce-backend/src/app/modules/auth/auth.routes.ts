import { Router } from "express";
import { AuthController } from "./auth.controller";
import validateRequest from "../../middlewares/validateRequest";
import { AuthValidation } from "./auth.validation";
import auth from "../../middlewares/auth";

const router = Router();

router.post("/register", validateRequest(AuthValidation.register), AuthController.register);
router.post("/login", validateRequest(AuthValidation.login), AuthController.login);
router.post("/refresh-token", validateRequest(AuthValidation.refreshToken), AuthController.refreshToken);
router.get("/me", auth(), AuthController.getMe);

export const AuthRouter = router;
