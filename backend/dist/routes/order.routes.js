import express from "express";
import { createOrder, getOrderBookByMarket, getOrderById } from "../controllers/order.controllers.js";
import { protectRoute } from "../middlewares/auth.middlewares.js";
const router = express.Router();
// for now there is no "auth-middleware"
router.post("/order", protectRoute, createOrder);
router.get("/order/:orderId", protectRoute, getOrderById);
router.get("/order/orderbook/:market", protectRoute, getOrderBookByMarket);
export default router;
//# sourceMappingURL=order.routes.js.map