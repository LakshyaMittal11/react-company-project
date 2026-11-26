const { eq, and, desc, asc, ne, inArray } =
  require("drizzle-orm");

const db = require("../db");

const {
  users,
  services,
  incidents,
  incidentUpdates,
} = require("../db/schema");

const getPublicStatus = async (req, res) => {
  try {

    const userId = req.resourceId;

    // 1. Check workspace owner
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
      })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      return res.status(404).json({
        error: {
          code: "WORKSPACE_NOT_FOUND",
          message: "Workspace not found",
          details: [],
        },
      });
    }

    // 2. Get non-archived services
    const publicServices = await db
      .select({
        id: services.id,
        name: services.name,
        status: services.status,
        updatedAt: services.updatedAt,
      })
      .from(services)
      .where(
        and(
          eq(services.userId, userId),
          eq(services.archived, false)
        )
      )
      .orderBy(asc(services.name));

    const serviceIds = publicServices.map(
      (service) => service.id
    );

    // 3. Get active incidents
    const activeIncidents = serviceIds.length
      ? await db
          .select({
            id: incidents.id,
            serviceId: incidents.serviceId,
            title: incidents.title,
            severity: incidents.severity,
            status: incidents.status,
            createdAt: incidents.createdAt,
          })
          .from(incidents)
          .where(
            and(
              eq(incidents.userId, userId),
              inArray(incidents.serviceId, serviceIds),
              ne(incidents.status, "resolved")
            )
          )
          .orderBy(desc(incidents.createdAt))
      : [];

    // 4. Get resolved incident history
    const resolvedIncidents = await db
      .select({
        id: incidents.id,
        serviceId: incidents.serviceId,
        title: incidents.title,
        severity: incidents.severity,
        status: incidents.status,
        createdAt: incidents.createdAt,
        resolvedAt: incidents.resolvedAt,
      })
      .from(incidents)
      .where(
        and(
          eq(incidents.userId, userId),
          eq(incidents.status, "resolved")
        )
      )
      .orderBy(desc(incidents.resolvedAt));

    // 5. Get incident timelines
    const allIncidentIds = [
      ...activeIncidents,
      ...resolvedIncidents,
    ].map((incident) => incident.id);

    const timeline = allIncidentIds.length
      ? await db
          .select({
            incidentId: incidentUpdates.incidentId,
            status: incidentUpdates.status,
            message: incidentUpdates.message,
            createdAt: incidentUpdates.createdAt,
          })
          .from(incidentUpdates)
          .where(
            inArray(
              incidentUpdates.incidentId,
              allIncidentIds
            )
          )
          .orderBy(
            asc(incidentUpdates.createdAt),
            asc(incidentUpdates.id)
          )
      : [];

    // Attach timeline to each incident
    const attachTimeline = (incident) => ({
      ...incident,
      timeline: timeline.filter(
        (update) =>
          update.incidentId === incident.id
      ),
    });

    // 6. Calculate overall status
    let overallStatus = "operational";

    if (
      publicServices.some(
        (service) => service.status === "outage"
      )
    ) {
      overallStatus = "outage";
    } else if (
      publicServices.some(
        (service) => service.status === "degraded"
      )
    ) {
      overallStatus = "degraded";
    }

    if (publicServices.length === 0) {
      overallStatus = "unknown";
    }

    // 7. Send public response
    return res.status(200).json({
      workspace: user,
      overallStatus,
      totalServices: publicServices.length,
      services: publicServices,
      activeIncidents: activeIncidents.map(
        attachTimeline
      ),
      resolvedIncidents: resolvedIncidents.map(
        attachTimeline
      ),
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch public status",
        details: [],
      },
    });
  }
};

module.exports = {
  getPublicStatus,
};