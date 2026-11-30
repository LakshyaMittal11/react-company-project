const express = require("express");

const router = express.Router();

const {
  createTicket,
  getMyTickets,
  getMyTicketById,
  getAvailableServices,
} = require("../controllers/mobileController");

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

const {
  createIncidentSchema,
} = require("../validations/incidentValidation");


// Authentication Required
router.use(authMiddleware);


// Only Mobile Users
router.use(allowRoles("user"));


// Get Available Services
router.get(
  "/services",
  getAvailableServices
);


// Generate Ticket
router.post(
  "/tickets",
  validate(createIncidentSchema),
  createTicket
);


// Get My Tickets
router.get(
  "/tickets",
  getMyTickets
);


// Get My Ticket Details
router.get(
  "/tickets/:id",
  validateId,
  getMyTicketById
);


module.exports = router;