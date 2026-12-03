const express = require("express");

const router = express.Router();

const {
  createTicket,
  getMyTickets,
  getMyTicketById,
  getAvailableServices,

  // Customer Profile Controllers
  getProfile,
  updateProfile,
  changePassword,

  // Profile Photo Controller (NEW)
  updateProfilePhoto,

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


// Profile Photo Upload Middleware (NEW)
const uploadProfilePhoto = require(
  "../middleware/uploadMiddleware"
);


const {
  createIncidentSchema,
} = require("../validations/incidentValidation");


// Customer Profile Validation
const {
  updateProfileSchema,
  changePasswordSchema,
} = require("../validations/profileValidation");


// Authentication Required
router.use(authMiddleware);


// Only Mobile Users
router.use(allowRoles("user"));


// ==========================================
// EXISTING MOBILE ROUTES
// ==========================================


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


// ==========================================
// CUSTOMER PROFILE ROUTES
// ==========================================


// Get Customer Profile
router.get(
  "/profile",
  getProfile
);


// Update Customer Profile
router.patch(
  "/profile",
  validate(updateProfileSchema),
  updateProfile
);


// Change Customer Password
router.patch(
  "/change-password",
  validate(changePasswordSchema),
  changePassword
);


// ==========================================
// PROFILE PHOTO UPLOAD ROUTE (NEW)
// ==========================================


// Update Customer Profile Photo
router.patch(
  "/profile/photo",
  uploadProfilePhoto,
  updateProfilePhoto
);


module.exports = router;