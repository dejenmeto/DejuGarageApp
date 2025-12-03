const express = require("express");

const router = express.Router();

const {
  installDatabase,
  checkDatabase,
  resetDatabase,
} = require("../controllers/install.controller");

router.get("/check", checkDatabase);
router.post("/setup", installDatabase);
router.post("/reset", resetDatabase); // Dangerous operation - requires confirmation

module.exports = router;
