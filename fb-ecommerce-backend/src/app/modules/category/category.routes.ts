import { Router } from "express";
import { CategoryController } from "./category.controller";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { CategoryValidation } from "./category.validation";
import { upload } from "../../config/cloudinary";

const router = Router();

router.get("/", CategoryController.getAll);
router.get("/:id", CategoryController.getById);

// Admin only
router.post(
  "/",
  auth("ADMIN"),
  upload.single("image"),
  validateRequest(CategoryValidation.create),
  CategoryController.create
);
router.patch(
  "/:id",
  auth("ADMIN"),
  upload.single("image"),
  validateRequest(CategoryValidation.update),
  CategoryController.update
);
router.delete("/:id", auth("ADMIN"), CategoryController.remove);

export const CategoryRouter = router;
