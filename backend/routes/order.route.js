const express = require("express");

const {
  getAllOrders,
  getOrderById,
  getOrderByHash,
  createOrder,
  updateOrder,
  deleteOrder,
  searchOrders,
  updateOrderStatus,
  addOrderService,
  updateOrderService,
  getOrderServices,
} = require("../controllers/order.controller");
const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/auth.middleware");

const router = express.Router();
// Add this before your routes for debugging
router.use((req, res, next) => {
  console.log(`🟡 Order Route Hit: ${req.method} ${req.originalUrl}`);
  next();
});

// ... your routes here

// FIXED: Put specific routes BEFORE parameterized routes
router.get("/", authenticateToken, getAllOrders);
router.get("/search", authenticateToken, searchOrders);
router.get("/hash/:hash", getOrderByHash);
router.get("/:id/services", authenticateToken, getOrderServices); // Specific route first

// Status routes
router.put(
  "/:id/status",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  updateOrderStatus
);

// Service routes
router.post(
  "/:id/services",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  addOrderService
);

router.put(
  "/services/:serviceId",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  updateOrderService
);

// Basic CRUD routes (keep these LAST)
router.get("/:id", authenticateToken, getOrderById);
router.post(
  "/",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  createOrder
);
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  updateOrder
);
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin", "Manager"),
  deleteOrder
);

module.exports = router;
