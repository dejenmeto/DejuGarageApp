const express = require("express");
const {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  searchEmployees,
} = require("../controllers/employee.controller");
const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", authenticateToken, getAllEmployees);
router.get("/search", authenticateToken, searchEmployees);
router.get("/:id", authenticateToken, getEmployeeById);
router.post(
  "/",
  authenticateToken,
  authorizeRoles("Admin", "Manager"),
  createEmployee
);
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin", "Manager"),
  updateEmployee
);
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  deleteEmployee
);

module.exports = router;
