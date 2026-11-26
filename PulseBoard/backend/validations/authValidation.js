const { z } = require("zod");

// Signup Validation
const signupSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100),

  email: z.string()
    .trim()
    .email("Invalid email address")
    .max(255)
    .toLowerCase(),

  password: z.string()
    .min(6, "Password must contain at least 6 characters")
    .refine(
      value => Buffer.byteLength(value, "utf8") <= 72,
      "Password must not exceed 72 bytes"
    ),
});

// Login Validation
const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("Invalid email address")
    .toLowerCase(),

  password: z.string()
    .min(1, "Password is required")
    .refine(
      value => Buffer.byteLength(value, "utf8") <= 72,
      "Password must not exceed 72 bytes"
    ),
});

module.exports = {
  signupSchema,
  loginSchema,
};