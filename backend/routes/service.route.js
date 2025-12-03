const express = require("express");
const {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  searchServices,
} = require("../controllers/service.controller");
const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", getAllServices);
router.get("/search", searchServices);
router.get("/:id", getServiceById);
router.post(
  "/",
  authenticateToken,
  authorizeRoles("Admin", "Manager"),
  createService
);
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin", "Manager"),
  updateService
);
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("Admin"),
  deleteService
);

module.exports = router;
