const express = require("express");

const {
  createIncident,
  getIncidents,
  getActiveIncidents,
  getResolvedIncidents,
  getIncidentById,
  updateIncidentStatus,
  getAssignedIncidents,
} = require("../controllers/incidentController");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const validate = require("../middleware/validate");

const validateId = require("../middleware/validateId");

const {
  createIncidentSchema,
  updateIncidentSchema,
} = require("../validations/incidentValidation");

const router = express.Router();


// Protect all incident routes
router.use(authMiddleware);


// 1. Create Incident
router.post(
  "/",
  validate(createIncidentSchema),
  createIncident
);


// 2. Get All Incidents
router.get("/", getIncidents);


// 3. Get Active Incidents
router.get("/active", getActiveIncidents);


// 4. Get Resolved Incidents History
router.get("/resolved", getResolvedIncidents);


// 5. Get My Assigned Incidents (NEW)
router.get("/assigned", getAssignedIncidents);


// 6. Get Single Incident With Timeline
router.get(
  "/:id",
  validateId,
  getIncidentById
);


// 7. Update Incident Status
router.patch(
  "/:id/status",
  validateId,
  validate(updateIncidentSchema),
  updateIncidentStatus
);


module.exports = router;