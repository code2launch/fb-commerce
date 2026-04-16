import { Router } from "express";
import { ProductController } from "./product.controller";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { ProductValidation } from "./product.validation";
import { upload } from "../../config/cloudinary";

const router = Router();

// Public
router.get("/", validateRequest(ProductValidation.queryFilter), ProductController.getAll);
router.get("/featured", ProductController.getFeatured);
router.get("/:slug", ProductController.getBySlug);

// Admin only
router.post(
  "/",
  auth("ADMIN"),
  upload.array("images", 6),
  validateRequest(ProductValidation.create),
  ProductController.create
);
router.patch(
  "/:id",
  auth("ADMIN"),
  upload.array("images", 6),
  validateRequest(ProductValidation.update),
  ProductController.update
);
router.patch("/:id/stock", auth("ADMIN"), ProductController.updateStock);
router.delete("/:id", auth("ADMIN"), ProductController.remove);

export const ProductRouter = router;
