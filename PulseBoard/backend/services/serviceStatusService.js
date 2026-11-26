const { eq, and, ne } = require("drizzle-orm");

const {
  services,
  incidents,
} = require("../db/schema");

const recalculateServiceStatus = async (
  tx,
  serviceId
) => {

  // Get all active incidents
  const activeIncidents = await tx
    .select({
      severity: incidents.severity,
    })
    .from(incidents)
    .where(
      and(
        eq(incidents.serviceId, serviceId),
        ne(incidents.status, "resolved")
      )
    );

  let newStatus = "operational";

  if (activeIncidents.length > 0) {

    const hasMajorOrCritical = activeIncidents.some(
      (incident) =>
        incident.severity === "major" ||
        incident.severity === "critical"
    );

    newStatus = hasMajorOrCritical
      ? "outage"
      : "degraded";
  }

  // Update service status
  const [updatedService] = await tx
    .update(services)
    .set({
      status: newStatus,
      updatedAt: new Date(),
    })
    .where(eq(services.id, serviceId))
    .returning();

  return updatedService;
};

module.exports = {
  recalculateServiceStatus,
};