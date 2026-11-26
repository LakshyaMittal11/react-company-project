const express = require("express");

const {
  signup,
  login,
  getMe,
} = require("../controllers/authController");

const validate = require("../middleware/validate");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const {
  signupSchema,
  loginSchema,
} = require("../validations/authValidation");

const router = express.Router();

// Public Routes
router.post(
  "/signup",
  validate(signupSchema),
  signup
);

router.post(
  "/login",
  validate(loginSchema),
  login
);

// Protected Route
router.get(
  "/me",
  authMiddleware,
  getMe
);

module.exports = router;