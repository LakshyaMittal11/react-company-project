const express = require("express");

const router = express.Router();


const {
  createService,
  getServices,
  getServiceById,
  updateService,
  archiveService,
  getArchivedServices,
  restoreService,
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


// 1. Create Service
router.post(
  "/",
  validate(createServiceSchema),
  createService
);


// 2. Get All Active Services
router.get(
  "/",
  getServices
);


// 3. Get Archived Services
router.get(
  "/archived",
  getArchivedServices
);


// 4. Get Service Details
router.get(
  "/:id",
  validateId,
  getServiceById
);


// 5. Update Service
router.patch(
  "/:id",
  validateId,
  validate(updateServiceSchema),
  updateService
);


// 6. Archive Service
router.delete(
  "/:id",
  validateId,
  archiveService
);


// 7. Restore Archived Service
router.patch(
  "/:id/restore",
  validateId,
  restoreService
);


module.exports = router;