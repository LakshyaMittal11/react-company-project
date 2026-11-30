const express = require("express");

const router = express.Router();

const {
  createIncident,
  getIncidents,
  getActiveIncidents,
  getResolvedIncidents,
  getAssignedTickets,
  getIncidentById,
  updateIncidentStatus,
} = require("../controllers/incidentController");


const {
  createIncidentSchema,
  updateIncidentSchema,
} = require("../validations/incidentValidation");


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


// Create Incident
router.post(
  "/",
  validate(createIncidentSchema),
  createIncident
);


// Get All Incidents
router.get(
  "/",
  getIncidents
);


// Get Active Incidents
router.get(
  "/active",
  getActiveIncidents
);


// Get Resolved Incidents
router.get(
  "/resolved",
  getResolvedIncidents
);


// Get Assigned Tickets
router.get(
  "/assigned",
  getAssignedTickets
);


// Get Incident Details
router.get(
  "/:id",
  validateId,
  getIncidentById
);


// Update Incident Status
router.patch(
  "/:id/status",
  validateId,
  validate(updateIncidentSchema),
  updateIncidentStatus
);


module.exports = router;