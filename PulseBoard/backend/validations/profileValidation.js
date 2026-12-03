const { z } = require("zod");


// ==========================================
// 1. UPDATE PROFILE VALIDATION
// ==========================================

const updateProfileSchema = z.object({

  // Customer Name
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name cannot exceed 100 characters.")
    .optional(),


  // Customer Phone Number
  phone: z
    .string()
    .trim()
    .max(20, "Phone number cannot exceed 20 characters.")
    .refine(
      (value) =>
        value === "" || /^\+?[0-9]{10,15}$/.test(value),
      {
        message: "Please enter a valid phone number.",
      }
    )
    .nullable()
    .optional(),


  // Customer Address
  address: z
    .string()
    .trim()
    .max(500, "Address cannot exceed 500 characters.")
    .nullable()
    .optional(),

})
.strict()
.refine(
  (data) =>
    data.name !== undefined ||
    data.phone !== undefined ||
    data.address !== undefined,
  {
    message: "Please provide at least one profile field.",
  }
);



// ==========================================
// 2. CHANGE PASSWORD VALIDATION
// ==========================================

const changePasswordSchema = z.object({

  // Current Password
  currentPassword: z
    .string()
    .min(1, "Current password is required.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      {
        message: "Password cannot exceed 72 bytes.",
      }
    ),


  // New Password
  newPassword: z
    .string()
    .min(6, "New password must contain at least 6 characters.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      {
        message: "Password cannot exceed 72 bytes.",
      }
    ),


  // Confirm Password
  confirmPassword: z
    .string()
    .min(1, "Confirm password is required.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      {
        message: "Password cannot exceed 72 bytes.",
      }
    ),

})
.strict()
.refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    message: "New password and confirm password do not match.",
    path: ["confirmPassword"],
  }
)
.refine(
  (data) => data.currentPassword !== data.newPassword,
  {
    message: "New password must be different from current password.",
    path: ["newPassword"],
  }
);



// ==========================================
// EXPORT VALIDATION SCHEMAS
// ==========================================

module.exports = {

  updateProfileSchema,

  changePasswordSchema,

};