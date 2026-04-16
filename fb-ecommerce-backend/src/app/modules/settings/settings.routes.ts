import { Router } from "express";
import { SettingsController } from "./settings.controller";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { SettingsValidation } from "./settings.validation";
import { upload } from "../../config/cloudinary";

const router = Router();

// Public read — frontend needs delivery charges & payment info
router.get("/", SettingsController.get);

// Admin write
router.patch(
  "/",
  auth("ADMIN"),
  upload.single("heroBanner"),
  validateRequest(SettingsValidation.update),
  SettingsController.update
);

export const SettingsRouter = router;
