const express = require("express");

const {
  getPublicStatus,
} = require("../controllers/publicController");

const validateId = require(
  "../middleware/validateId"
);

const router = express.Router();

// Public read-only route
router.get(
  "/status/:id",
  validateId,
  getPublicStatus
);

module.exports = router;