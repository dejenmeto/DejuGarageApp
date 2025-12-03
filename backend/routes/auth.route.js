const express = require("express");
const {
  login,
  logout,
  getProfile,
  changePassword,
} = require("../controllers/auth.controller");
const { authenticateToken } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/login", login);
router.post("/logout", authenticateToken, logout);
router.get("/profile", authenticateToken, getProfile);
router.put("/change-password", authenticateToken, changePassword);

module.exports = router;
