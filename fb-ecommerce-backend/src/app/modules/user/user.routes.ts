import { Router } from "express";
import { UserController } from "./user.controller";
import auth from "../../middlewares/auth";

const router = Router();

router.get("/", auth("ADMIN"), UserController.getAllUsers);
router.get("/:id", auth("ADMIN"), UserController.getUserById);
router.patch("/:id/toggle-active", auth("ADMIN"), UserController.toggleActive);
router.delete("/:id", auth("ADMIN"), UserController.deleteUser);

export const UserRouter = router;
