const {
  eq,
  and,
  desc,
  asc,
  ne,
  inArray,
} = require("drizzle-orm");

const db = require("../db");

const {
  users,
  services,
  incidents,
  incidentUpdates,
} = require("../db/schema");


// ==========================================
// 1. INDIVIDUAL USER PUBLIC STATUS
// ==========================================

const getPublicStatus = async (req, res) => {
  try {

    const userId = req.resourceId;

    // 1. Check user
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

    // 2. Get user's non-archived services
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
            serviceName: services.name,
            title: incidents.title,
            severity: incidents.severity,
            status: incidents.status,
            createdAt: incidents.createdAt,
          })
          .from(incidents)
          .innerJoin(
            services,
            eq(incidents.serviceId, services.id)
          )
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
        serviceName: services.name,
        title: incidents.title,
        severity: incidents.severity,
        status: incidents.status,
        createdAt: incidents.createdAt,
        resolvedAt: incidents.resolvedAt,
      })
      .from(incidents)
      .innerJoin(
        services,
        eq(incidents.serviceId, services.id)
      )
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
            id: incidentUpdates.id,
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

    console.error(
      "Individual Public Status Error:",
      error
    );

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch public status",
        details: [],
      },
    });

  }
};


// ==========================================
// 2. GLOBAL PUBLIC STATUS (ALL USERS)
// ==========================================

const getGlobalPublicStatus = async (req, res) => {
  try {

    // 1. Get all users' non-archived services
    const allServices = await db
      .select({
        id: services.id,
        name: services.name,
        status: services.status,
        updatedAt: services.updatedAt,
        userId: services.userId,
        ownerName: users.name,
      })
      .from(services)
      .innerJoin(
        users,
        eq(services.userId, users.id)
      )
      .where(eq(services.archived, false))
      .orderBy(asc(services.name));


    // 2. Get all active incidents
    const activeIncidents = await db
      .select({
        id: incidents.id,
        serviceId: incidents.serviceId,
        serviceName: services.name,
        title: incidents.title,
        severity: incidents.severity,
        status: incidents.status,
        createdAt: incidents.createdAt,
        updatedAt: incidents.updatedAt,
      })
      .from(incidents)
      .innerJoin(
        services,
        eq(incidents.serviceId, services.id)
      )
      .where(
        and(
          eq(services.archived, false),
          ne(incidents.status, "resolved")
        )
      )
      .orderBy(desc(incidents.createdAt));


    // 3. Get all resolved incidents
    const resolvedIncidents = await db
      .select({
        id: incidents.id,
        serviceId: incidents.serviceId,
        serviceName: services.name,
        title: incidents.title,
        severity: incidents.severity,
        status: incidents.status,
        createdAt: incidents.createdAt,
        resolvedAt: incidents.resolvedAt,
      })
      .from(incidents)
      .innerJoin(
        services,
        eq(incidents.serviceId, services.id)
      )
      .where(
        eq(incidents.status, "resolved")
      )
      .orderBy(desc(incidents.resolvedAt));


    // 4. Get all incident IDs
    const allIncidentIds = [
      ...activeIncidents,
      ...resolvedIncidents,
    ].map((incident) => incident.id);


    // 5. Get all incident timelines
    const timelines = allIncidentIds.length
      ? await db
          .select({
            id: incidentUpdates.id,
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


    // 6. Group timelines by incident ID
    const timelineMap = new Map();

    for (const update of timelines) {

      if (!timelineMap.has(update.incidentId)) {
        timelineMap.set(update.incidentId, []);
      }

      timelineMap
        .get(update.incidentId)
        .push(update);

    }


    // Attach timeline to each incident
    const attachTimeline = (incident) => ({
      ...incident,

      timeline:
        timelineMap.get(incident.id) || [],
    });


    // 7. Calculate operational services
    const operationalServices = allServices.filter(
      (service) =>
        service.status === "operational"
    ).length;


    // Calculate degraded services
    const degradedServices = allServices.filter(
      (service) =>
        service.status === "degraded"
    ).length;


    // Calculate outage services
    const outageServices = allServices.filter(
      (service) =>
        service.status === "outage"
    ).length;


    // 8. Calculate overall system status
    let overallStatus = "unknown";

    if (allServices.length > 0) {

      overallStatus = "operational";

      if (outageServices > 0) {

        overallStatus = "outage";

      } else if (degradedServices > 0) {

        overallStatus = "degraded";

      }

    }


    // 9. Send global public response
    return res.status(200).json({

      message:
        "Global public status fetched successfully",

      overallStatus,

      totalServices: allServices.length,

      operationalServices,

      degradedServices,

      outageServices,

      totalActiveIncidents:
        activeIncidents.length,

      totalResolvedIncidents:
        resolvedIncidents.length,

      services: allServices,

      activeIncidents: activeIncidents.map(
        attachTimeline
      ),

      resolvedIncidents: resolvedIncidents.map(
        attachTimeline
      ),

    });

  } catch (error) {

    console.error(
      "Global Public Status Error:",
      error
    );

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch global public status",
        details: [],
      },
    });

  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  getPublicStatus,
  getGlobalPublicStatus,
};