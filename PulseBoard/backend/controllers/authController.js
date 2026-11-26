const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { eq } = require("drizzle-orm");

const db = require("../db");
const { users } = require("../db/schema");

// Automatic Ticket Assignment
const {
  lockAssignmentQueue,
  assignNextPendingTicket,
} = require("../services/assignmentService");


// 1. Signup Controller
const signup = async (req, res) => {
  try {

    const { name, email, password } = req.body;


    // Check existing user
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (existingUser) {
      return res.status(409).json({
        error: {
          code: "USER_EXISTS",
          message: "Email already registered",
          details: [],
        },
      });
    }


    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );


    // Start database transaction
    const result = await db.transaction(async (tx) => {

      // Prevent simultaneous assignment conflicts
      await lockAssignmentQueue(tx);


      // Insert new user
      const [newUser] = await tx
        .insert(users)
        .values({
          name,
          email,
          password: hashedPassword,
          availability: "available",
        })
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          availability: users.availability,
          createdAt: users.createdAt,
        });


      // Check global pending ticket queue
      const assignment =
        await assignNextPendingTicket(
          tx,
          newUser.id
        );


      // Update response availability
      if (assignment) {
        newUser.availability = "busy";
      }


      return {
        user: newUser,
        assignment,
      };

    });


    // Signup success response
    return res.status(201).json({

      message: result.assignment
        ? "User registered and pending ticket assigned successfully"
        : "User registered successfully",

      user: result.user,

      assignedTicket: result.assignment
        ? result.assignment.ticket
        : null,

    });

  } catch (error) {

    console.error(error.message);

    if (
      error.code === "23505" ||
      error.cause?.code === "23505"
    ) {
      return res.status(409).json({
        error: {
          code: "USER_EXISTS",
          message: "Email already registered",
          details: [],
        },
      });
    }

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Registration failed",
        details: [],
      },
    });

  }
};


// 2. Login Controller
const login = async (req, res) => {
  try {

    const { email, password } = req.body;


    // Find user
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));


    if (!user) {
      return res.status(401).json({
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password",
          details: [],
        },
      });
    }


    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );


    if (!isMatch) {
      return res.status(401).json({
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password",
          details: [],
        },
      });
    }


    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
        algorithm: "HS256",
      }
    );


    return res.status(200).json({
      message: "Login successful",

      token,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        availability: user.availability,
      },
    });

  } catch (error) {

    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Login failed",
        details: [],
      },
    });

  }
};


// 3. Get Logged-in User
const getMe = async (req, res) => {
  try {

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        availability: users.availability,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.user.id));


    if (!user) {
      return res.status(404).json({
        error: {
          code: "USER_NOT_FOUND",
          message: "User not found",
          details: [],
        },
      });
    }


    return res.status(200).json({
      message: "User profile fetched successfully",
      user,
    });

  } catch (error) {

    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch user profile",
        details: [],
      },
    });

  }
};


// Export all controllers
module.exports = {
  signup,
  login,
  getMe,
};