const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { eq } = require("drizzle-orm");

const db = require("../db");

const { users } = require("../db/schema");

const {
  lockAssignmentQueue,
  assignNextPendingTicket,
} = require("../services/assignmentService");


// Common Error Response
function sendError(res, status, code, message) {

  return res.status(status).json({
    error: {
      code,
      message,
      details: [],
    },
  });

}


// Common Registration Function
async function registerAccount(req, res, role) {

  try {

    const { name, email, password } = req.body;


    // Check existing account
    const [existingUser] = await db
      .select({
        id: users.id,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);


    if (existingUser) {

      return sendError(
        res,
        409,
        "USER_EXISTS",
        "Email is already registered."
      );

    }


    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );


    const result = await db.transaction(async (tx) => {

      // Only Engineer signup needs assignment lock
      if (role === "admin") {

        await lockAssignmentQueue(tx);

      }


      // Create account
      const [newUser] = await tx
        .insert(users)
        .values({
          name,
          email,
          password: hashedPassword,
          role,
          availability: "available",
        })
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          availability: users.availability,
          createdAt: users.createdAt,
        });


      let assignment = null;


      // Assign pending ticket only to Engineer
      if (role === "admin") {

        assignment = await assignNextPendingTicket(
          tx,
          newUser.id
        );

        if (assignment) {

          newUser.availability = "busy";

        }

      }


      return {
        user: newUser,
        assignment,
      };

    });


    return res.status(201).json({

      message: result.assignment
        ? "Account registered and pending ticket assigned successfully."
        : "Account registered successfully.",

      user: result.user,

      assignedTicket: result.assignment
        ? result.assignment.ticket
        : null,

    });


  } catch (error) {

    if (
      error.code === "23505" ||
      error.cause?.code === "23505"
    ) {

      return sendError(
        res,
        409,
        "USER_EXISTS",
        "Email is already registered."
      );

    }


    console.error("Registration error:", error);


    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Registration failed."
    );

  }

}


// 1. Existing Web Engineer Signup
async function signup(req, res) {

  return registerAccount(req, res, "admin");

}


// 2. Mobile User Signup
async function mobileSignup(req, res) {

  return registerAccount(req, res, "user");

}


// Common Login Function
async function loginAccount(req, res, requiredRole) {

  try {

    const { email, password } = req.body;


    // Find account
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);


    if (!user) {

      return sendError(
        res,
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password."
      );

    }


    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );


    if (!isPasswordValid) {

      return sendError(
        res,
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password."
      );

    }


    // Verify account role
    if (user.role !== requiredRole) {

      return sendError(
        res,
        403,
        "ACCESS_DENIED",
        requiredRole === "admin"
          ? "Mobile user accounts cannot access the Web Management Panel."
          : "Engineer accounts cannot login to the Mobile App."
      );

    }


    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
        algorithm: "HS256",
      }
    );


    return res.status(200).json({

      message: "Login successful.",

      token,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        availability: user.availability,
      },

    });


  } catch (error) {

    console.error("Login error:", error);


    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Login failed."
    );

  }

}


// 3. Existing Web Engineer Login
async function login(req, res) {

  return loginAccount(req, res, "admin");

}


// 4. Mobile User Login
async function mobileLogin(req, res) {

  return loginAccount(req, res, "user");

}


// 5. Get Current User Profile
async function getMe(req, res) {

  try {

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        availability: users.availability,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.user.id))
      .limit(1);


    if (!user) {

      return sendError(
        res,
        404,
        "USER_NOT_FOUND",
        "User not found."
      );

    }


    return res.status(200).json({

      message: "User profile fetched successfully.",

      user,

    });


  } catch (error) {

    console.error("Profile error:", error);


    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to fetch user profile."
    );

  }

}


module.exports = {
  signup,
  login,
  mobileSignup,
  mobileLogin,
  getMe,
};