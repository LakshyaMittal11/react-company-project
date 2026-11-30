const express = require("express");

const router = express.Router();


const {
  signup,
  login,
  mobileSignup,
  mobileLogin,
  getMe,
} = require("../controllers/authController");


const {
  signupSchema,
  loginSchema,
} = require("../validations/authValidation");


const validate = require("../middleware/validate");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const allowRoles = require(
  "../middleware/roleMiddleware"
);


// ==========================
// Existing Web Engineer
// ==========================


// Engineer Signup
router.post(
  "/signup",
  validate(signupSchema),
  signup
);


// Engineer Login
router.post(
  "/login",
  validate(loginSchema),
  login
);


// Engineer Profile
router.get(
  "/me",
  authMiddleware,
  allowRoles("admin"),
  getMe
);


// ==========================
// Mobile User
// ==========================


// Mobile User Signup
router.post(
  "/mobile/signup",
  validate(signupSchema),
  mobileSignup
);


// Mobile User Login
router.post(
  "/mobile/login",
  validate(loginSchema),
  mobileLogin
);


// Mobile User Profile
router.get(
  "/mobile/me",
  authMiddleware,
  allowRoles("user"),
  getMe
);


module.exports = router;