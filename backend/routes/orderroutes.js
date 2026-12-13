
const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getDashboardStats,
  updateOrderStatus
} = require("../controllers/ordercontroller");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Customer routes
router.post("/", protect, createOrder);
router.get("/myorders", protect, getMyOrders);

// Admin routes
router.get("/", protect, adminOnly, getAllOrders);
router.get("/stats", protect, adminOnly, getDashboardStats);
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;
