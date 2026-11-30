const express = require("express");

const router = express.Router();


const {
  createService,
  getServices,
  getServiceById,
  updateService,
  archiveService,
} = require("../controllers/serviceController");


const {
  createServiceSchema,
  updateServiceSchema,
} = require("../validations/serviceValidation");


const authMiddleware = require(
  "../middleware/authMiddleware"
);

const allowRoles = require(
  "../middleware/roleMiddleware"
);

const validate = require(
  "../middleware/validate"
);

const validateId = require(
  "../middleware/validateId"
);


// Authentication Required
router.use(authMiddleware);


// Only Web Engineers
router.use(allowRoles("admin"));


// Create Service
router.post(
  "/",
  validate(createServiceSchema),
  createService
);


// Get All Services
router.get(
  "/",
  getServices
);


// Get Service Details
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