const express = require("express");
const router = express.Router();

// Import routes
const installRoutes = require("./install.route");
const authRoutes = require("./auth.route");
const employeeRoutes = require("./employee.route");
const customerRoutes = require("./customer.route");
const serviceRoutes = require("./service.route");
const orderRoutes = require("./order.route");

// Use routes
router.use("/install", installRoutes);
router.use("/auth", authRoutes);
router.use("/employees", employeeRoutes);
router.use("/customers", customerRoutes);
router.use("/services", serviceRoutes);
router.use("/orders", orderRoutes);

module.exports = router;
