const { z } = require("zod");

const serviceStatus = z.enum([
  "operational",
  "degraded",
  "outage",
]);

// Create Service Validation
const createServiceSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Service name is required")
    .max(150),

  description: z.string()
    .trim()
    .max(1000)
    .optional(),

  status: serviceStatus
    .default("operational"),
});

// Update Service Validation
const updateServiceSchema = z.object({
  name: z.string()
    .trim()
    .min(2)
    .max(150)
    .optional(),

  description: z.string()
    .trim()
    .max(1000)
    .optional(),

  status: serviceStatus.optional(),

}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required",
  }
);

module.exports = {
  createServiceSchema,
  updateServiceSchema,
};