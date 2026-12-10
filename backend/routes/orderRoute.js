import express from "express";
import { isAdmin, isAuthenticated } from "../middleware/isAuthenicated.js";
import {
  createCodOrder,
  getAllOrdersAdmin,
  getMyOrder,
  getUserOrders,
  handleWalletWebhook,
  initiateWalletOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

router.post("/cod", isAuthenticated, createCodOrder);
router.post("/wallet/initiate", isAuthenticated, initiateWalletOrder);
router.post("/wallet/webhook", handleWalletWebhook);
router.get("/myorder", isAuthenticated, getMyOrder);
router.get("/all", isAuthenticated, isAdmin, getAllOrdersAdmin);
router.get("/user-order/:userId", isAuthenticated, isAdmin, getUserOrders);
router.put("/:orderId/status", isAuthenticated, isAdmin, updateOrderStatus);

export default router;