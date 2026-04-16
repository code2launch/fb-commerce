import { Router } from "express";
import { AuthRouter } from "../modules/auth/auth.routes";
import { CategoryRouter } from "../modules/category/category.routes";
import { ProductRouter } from "../modules/product/product.routes";
import { OrderRouter } from "../modules/order/order.routes";
import { WishlistRouter } from "../modules/wishlist/wishlist.routes";
import { ReviewRouter } from "../modules/review/review.routes";
import { SettingsRouter } from "../modules/settings/settings.routes";
import { DashboardRouter } from "../modules/dashboard/dashboard.routes";
import { UserRouter } from "../modules/user/user.routes";

const router = Router();

const moduleRouters = [
  { path: "/auth",       route: AuthRouter },
  { path: "/categories", route: CategoryRouter },
  { path: "/products",   route: ProductRouter },
  { path: "/orders",     route: OrderRouter },
  { path: "/wishlist",   route: WishlistRouter },
  { path: "/reviews",    route: ReviewRouter },
  { path: "/settings",   route: SettingsRouter },
  { path: "/dashboard",  route: DashboardRouter },
  { path: "/users",      route: UserRouter },
];

moduleRouters.forEach((r) => router.use(r.path, r.route));

export default router;
