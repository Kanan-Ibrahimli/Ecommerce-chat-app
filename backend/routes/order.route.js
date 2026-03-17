import express from "express";
import { protectRoute, adminRoute } from "../middleware/auth.middleware.js";
import {
  getMyOrders,
  getAllOrders,
  getOrdersByUser,
  getOrderById,
} from "../controllers/order.controller.js";

const router = express.Router();

router.get("/my", protectRoute, getMyOrders);

router.get("/", protectRoute, adminRoute, getAllOrders);

router.get("/user/:userId", protectRoute, adminRoute, getOrdersByUser);

    router.get("/:id", protectRoute, getOrderById);

export default router;
