const express = require("express");

const {
  getPublicStatus,
  getGlobalPublicStatus,
} = require("../controllers/publicController");

const validateId = require(
  "../middleware/validateId"
);

const router = express.Router();

// 1. Global Public Status - All Users
router.get(
  "/status",
  getGlobalPublicStatus
);

// 2. Individual Public Status - Single User
router.get(
  "/status/:id",
  validateId,
  getPublicStatus
);

module.exports = router;