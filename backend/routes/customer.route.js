const express = require("express");
const {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
  getCustomerVehicles,
  addCustomerVehicle,
  updateCustomerVehicle,
  deleteCustomerVehicle,
} = require("../controllers/customer.controller");
const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", authenticateToken, getAllCustomers);
router.get("/search", authenticateToken, searchCustomers);
router.get("/:id", authenticateToken, getCustomerById);
router.get("/:id/vehicles", authenticateToken, getCustomerVehicles);
router.post(
  "/",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  createCustomer
);
router.post(
  "/:id/vehicles",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  addCustomerVehicle
);
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  updateCustomer
);
router.put(
  "/vehicles/:vehicleId",
  authenticateToken,
  authorizeRoles("Admin", "Manager", "Employee"),
  updateCustomerVehicle
);
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin", "Manager"),
  deleteCustomer
);
router.delete(
  "/vehicles/:vehicleId",
  authenticateToken,
  authorizeRoles("Admin", "Manager"),
  deleteCustomerVehicle
);

module.exports = router;
