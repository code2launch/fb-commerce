import { Router } from "express";
import { OrderController } from "./order.controller";
import auth from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { OrderValidation } from "./order.validation";

const router = Router();

// Public — guest or logged-in customer can place & track
router.post(
  "/",
  validateRequest(OrderValidation.placeOrder),
  OrderController.placeOrder
);
router.get(
  "/track",
  validateRequest(OrderValidation.trackOrder),
  OrderController.trackOrder
);

// Authenticated customer
router.get("/my-orders", auth("CUSTOMER", "ADMIN"), OrderController.getMyOrders);

// Admin only
router.get("/", auth("ADMIN"), OrderController.getAllOrders);
router.get("/:id", auth("ADMIN"), OrderController.getOrderById);
router.patch(
  "/:id/status",
  auth("ADMIN"),
  validateRequest(OrderValidation.updateStatus),
  OrderController.updateStatus
);
router.delete("/:id", auth("ADMIN"), OrderController.deleteOrder);

export const OrderRouter = router;
