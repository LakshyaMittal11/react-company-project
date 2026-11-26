const { z } = require("zod");

// Incident Severity
const severitySchema = z.enum([
  "minor",
  "major",
  "critical",
]);

// Incident Status
const incidentStatusSchema = z.enum([
  "investigating",
  "identified",
  "monitoring",
  "resolved",
]);

// Create Incident Validation
const createIncidentSchema = z.object({
  serviceId: z.number()
    .int()
    .positive()
    .max(2147483647),

  title: z.string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(200),

  description: z.string()
    .trim()
    .min(5, "Description is required")
    .max(2000),

  severity: severitySchema,
});
// update incident validation
const updateIncidentSchema = z.object({
    status: incidentStatusSchema,
    message: z.string()
      .trim()
      .min(5, "Message is required")
        .max(2000),
});
module.exports = {
  createIncidentSchema,
  incidentStatusSchema,
  updateIncidentSchema,
};