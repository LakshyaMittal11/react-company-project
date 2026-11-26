const jwt = require("jsonwebtoken");
const { eq } = require("drizzle-orm");

const db = require("../db");
const { users } = require("../db/schema");

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check authorization header
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication token is required",
        details: [],
      },
    });
  }

  // Extract token
  const token = authHeader.split(" ")[1];

  let decoded;

  // Verify token
  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );
  } catch (error) {
    return res.status(401).json({
      error: {
        code: "INVALID_TOKEN",
        message: "Invalid or expired token",
        details: [],
      },
    });
  }

  try {
    // Find authenticated user
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users)
      .where(eq(users.id, decoded.userId));

    if (!user) {
      return res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "User not found",
          details: [],
        },
      });
    }

    // Attach user to request
    req.user = user;

    next();

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Authentication failed",
        details: [],
      },
    });
  }
};

module.exports = authMiddleware;