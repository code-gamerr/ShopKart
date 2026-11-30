const express = require("express");

const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/order.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");
const { adminMiddleware } = require("../middlewares/admin.middleware");

const router = express.Router();

router.post("/", authMiddleware, createOrder);

router.get("/", authMiddleware, getMyOrders);

router.get("/all", authMiddleware, adminMiddleware, getAllOrders);

router.get("/:id", authMiddleware, getOrderById);

router.patch("/:id/status", authMiddleware, adminMiddleware, updateOrderStatus);

module.exports = router;
