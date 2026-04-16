import { Router } from "express";
import { WishlistController } from "./wishlist.controller";
import auth from "../../middlewares/auth";

const router = Router();

router.get("/", auth("CUSTOMER", "ADMIN"), WishlistController.getMyWishlist);
router.post("/:productId/toggle", auth("CUSTOMER", "ADMIN"), WishlistController.toggle);
router.delete("/clear", auth("CUSTOMER", "ADMIN"), WishlistController.clearWishlist);

export const WishlistRouter = router;
