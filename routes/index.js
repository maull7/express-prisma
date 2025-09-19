import { Router } from "express";
import authRoutes from "./auth.routes.js";
import categoryRoute from "./category.routes.js";
import productRoute from "./product.routes.js"
import transactionsRoute from './transactions.routes.js';
import { authGuard } from "../src/middleware/auth.middleware.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/category",authGuard, categoryRoute);
router.use("/product",authGuard,productRoute);
router.use("/trx",authGuard,transactionsRoute);

// contoh route terproteksi (mirip middleware auth di Laravel)
router.get("/me", authGuard, (req, res) => {
  res.json({ user: req.user });
});

export default router;
