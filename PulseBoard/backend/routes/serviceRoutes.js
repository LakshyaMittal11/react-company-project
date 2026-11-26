const express = require("express");

const {
  createService,
  getServices,
  getServiceById,
  updateService,
  archiveService,
} = require("../controllers/serviceController");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const validate = require("../middleware/validate");

const validateId = require("../middleware/validateId");

const {
  createServiceSchema,
  updateServiceSchema,
} = require("../validations/serviceValidation");

const router = express.Router();

// Protect all service routes
router.use(authMiddleware);

// Create Service
router.post(
  "/",
  validate(createServiceSchema),
  createService
);

// Get All Services
router.get("/", getServices);

// Get Single Service
router.get(
  "/:id",
  validateId,
  getServiceById
);

// Update Service
router.patch(
  "/:id",
  validateId,
  validate(updateServiceSchema),
  updateService
);

// Archive Service
router.delete(
  "/:id",
  validateId,
  archiveService
);

module.exports = router;