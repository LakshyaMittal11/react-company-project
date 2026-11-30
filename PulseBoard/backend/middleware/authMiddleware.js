const jwt = require("jsonwebtoken");

const { eq } = require("drizzle-orm");

const db = require("../db");

const { users } = require("../db/schema");


async function authMiddleware(req, res, next) {

  const authHeader = req.headers.authorization;


  if (
    !authHeader ||
    !authHeader.startsWith("Bearer ")
  ) {

    return res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication token is required.",
        details: [],
      },
    });

  }


  const token = authHeader.split(" ")[1];

  let decoded;


  try {

    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

  } catch {

    return res.status(401).json({
      error: {
        code: "INVALID_TOKEN",
        message: "Invalid or expired token.",
        details: [],
      },
    });

  }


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
      .where(eq(users.id, decoded.userId))
      .limit(1);


    if (!user) {

      return res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "User account not found.",
          details: [],
        },
      });

    }


    // Current account details from database
    req.user = user;

    next();


  } catch (error) {

    console.error("Authentication error:", error);

    return res.status(500).json({
      error: {
        code: "SERVER_ERROR",
        message: "Authentication failed.",
        details: [],
      },
    });

  }

}


module.exports = authMiddleware;