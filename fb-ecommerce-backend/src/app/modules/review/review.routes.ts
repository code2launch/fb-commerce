import { Router } from "express";
import { ReviewController } from "./review.controller";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { ReviewValidation } from "./review.validation";
import { upload } from "../../config/cloudinary";

const router = Router();

// Public — anyone can submit a review, optionally with image
router.post(
  "/",
  upload.single("image"),
  validateRequest(ReviewValidation.create),
  ReviewController.create
);
router.get("/product/:productId", ReviewController.getProductReviews);

// Admin
router.get("/", auth("ADMIN"), ReviewController.getAllReviews);
router.patch(
  "/:id/visibility",
  auth("ADMIN"),
  validateRequest(ReviewValidation.update),
  ReviewController.toggleVisibility
);
router.delete("/:id", auth("ADMIN"), ReviewController.deleteReview);

export const ReviewRouter = router;
