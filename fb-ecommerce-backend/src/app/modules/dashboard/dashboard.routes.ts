import { Router } from "express";
import { DashboardController } from "./dashboard.controller";
import auth from "../../middlewares/auth";

const router = Router();

router.get("/stats", auth("ADMIN"), DashboardController.getStats);

export const DashboardRouter = router;
