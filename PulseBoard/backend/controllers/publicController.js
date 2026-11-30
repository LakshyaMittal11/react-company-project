const {
  eq,
  and,
  ne,
  asc,
  desc,
  inArray,
  sql,
} = require("drizzle-orm");

const db = require("../db");

const {
  users,
  services,
  incidents,
  incidentUpdates,
} = require("../db/schema");


// ==========================================
// INDIVIDUAL ENGINEER PUBLIC STATUS
// ==========================================

const getPublicStatus = async (req, res) => {
  try {

    const userId = req.resourceId;

    // Check Engineer Account

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
      })
      .from(users)
      .where(
        and(
          eq(users.id, userId),
          eq(users.role, "admin")
        )
      );

    if (!user) {
      return res.status(404).json({
        error: {
          code: "WORKSPACE_NOT_FOUND",
          message: "Workspace not found",
          details: [],
        },
      });
    }


    // Get Engineer Services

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


    // Get Active Web Incidents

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

              inArray(
                incidents.serviceId,
                serviceIds
              ),

              ne(incidents.status, "resolved"),

              eq(
                incidents.createdBy,
                incidents.userId
              )
            )
          )
          .orderBy(desc(incidents.createdAt))
      : [];


    // Get Resolved Web Incidents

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

          eq(incidents.status, "resolved"),

          eq(
            incidents.createdBy,
            incidents.userId
          )
        )
      )
      .orderBy(desc(incidents.resolvedAt));


    // Get Public Incident IDs

    const allIncidentIds = [
      ...activeIncidents,
      ...resolvedIncidents,
    ].map((incident) => incident.id);


    // Get Public Web Timelines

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


    // Attach Timeline

    const attachTimeline = (incident) => ({
      ...incident,

      timeline: timeline.filter(
        (update) =>
          update.incidentId === incident.id
      ),
    });


    // Calculate Overall Status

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


    // Send Individual Public Response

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
// GLOBAL PUBLIC STATUS
// ==========================================

const getGlobalPublicStatus = async (req, res) => {
  try {

    // ==========================================
    // 1. GET ALL ENGINEER SERVICES
    // ==========================================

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
      .where(
        and(
          eq(services.archived, false),

          eq(users.role, "admin")
        )
      )
      .orderBy(asc(services.name));


    // ==========================================
    // 2. GET ACTIVE WEB INCIDENT DETAILS
    // ==========================================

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
      .innerJoin(
        users,
        eq(services.userId, users.id)
      )
      .where(
        and(
          eq(services.archived, false),

          eq(users.role, "admin"),

          ne(incidents.status, "resolved"),

          eq(
            incidents.createdBy,
            incidents.userId
          )
        )
      )
      .orderBy(desc(incidents.createdAt));


    // ==========================================
    // 3. GET RESOLVED WEB INCIDENT DETAILS
    // ==========================================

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
      .innerJoin(
        users,
        eq(services.userId, users.id)
      )
      .where(
        and(
          eq(incidents.status, "resolved"),

          eq(users.role, "admin"),

          eq(
            incidents.createdBy,
            incidents.userId
          )
        )
      )
      .orderBy(desc(incidents.resolvedAt));


    // ==========================================
    // 4. NEW: GET RESOLVED MOBILE INCIDENTS
    // ==========================================

    const resolvedMobileIncidents = await db
      .select({

        // Ticket ID for React key

        id: incidents.id,

        // Service Name

        serviceName: services.name,

        // Assigned Engineer Name

        resolvedBy: users.name,

        // Incident Status

        status: incidents.status,

        // New: created date
        createdAt: incidents.createdAt,

        // New: resolved date
        resolvedAt: incidents.resolvedAt,

      })

      .from(incidents)

      // Get Service Information

      .innerJoin(
        services,
        eq(incidents.serviceId, services.id)
      )

      // Get Assigned Engineer Information

      .leftJoin(
        users,
        eq(incidents.assignedTo, users.id)
      )

      .where(
        and(

          // Only Resolved Tickets

          eq(incidents.status, "resolved"),

          // Only Mobile Created Tickets

          ne(
            incidents.createdBy,
            incidents.userId
          ),

          // Only Engineer-owned Services

          sql`exists (
            select 1
            from ${users} as service_owner
            where service_owner.id = ${services.userId}
            and service_owner.role = 'admin'
          )`

        )
      )

      .orderBy(
        desc(incidents.resolvedAt),
        desc(incidents.id)
      );


    // ==========================================
    // 5. GET PUBLIC WEB INCIDENT IDS
    // ==========================================

    const allIncidentIds = [
      ...activeIncidents,
      ...resolvedIncidents,
    ].map((incident) => incident.id);


    // ==========================================
    // 6. GET PUBLIC WEB INCIDENT TIMELINES
    // ==========================================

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


    // ==========================================
    // 7. GROUP WEB INCIDENT TIMELINES
    // ==========================================

    const timelineMap = new Map();

    for (const update of timelines) {

      if (!timelineMap.has(update.incidentId)) {

        timelineMap.set(
          update.incidentId,
          []
        );

      }

      timelineMap
        .get(update.incidentId)
        .push(update);

    }


    const attachTimeline = (incident) => ({

      ...incident,

      timeline:
        timelineMap.get(incident.id) || [],

    });


    // ==========================================
    // 8. CALCULATE SERVICE COUNTS
    // ==========================================

    const operationalServices = allServices.filter(
      (service) =>
        service.status === "operational"
    ).length;


    const degradedServices = allServices.filter(
      (service) =>
        service.status === "degraded"
    ).length;


    const outageServices = allServices.filter(
      (service) =>
        service.status === "outage"
    ).length;


    // ==========================================
    // 9. CALCULATE OVERALL SYSTEM STATUS
    // ==========================================

    let overallStatus = "unknown";

    if (allServices.length > 0) {

      overallStatus = "operational";

      if (outageServices > 0) {

        overallStatus = "outage";

      } else if (degradedServices > 0) {

        overallStatus = "degraded";

      }

    }


    // ==========================================
    // 10. SERVICE-WISE ACTIVE INCIDENT SUMMARY
    // ==========================================

    const serviceIncidentSummary = await db
      .select({

        serviceId: services.id,

        serviceName: services.name,

        serviceStatus: services.status,


        // Total Active Incidents

        totalActive: sql`
          count(*)
        `.mapWith(Number),


        // Combined Minor Incidents

        totalMinor: sql`
          count(*) filter (
            where ${incidents.severity} = 'minor'
          )
        `.mapWith(Number),


        // Combined Major Incidents

        totalMajor: sql`
          count(*) filter (
            where ${incidents.severity} = 'major'
          )
        `.mapWith(Number),


        // Combined Critical Incidents

        totalCritical: sql`
          count(*) filter (
            where ${incidents.severity} = 'critical'
          )
        `.mapWith(Number),


        // Web Active Incidents

        webActive: sql`
          count(*) filter (
            where ${incidents.createdBy} =
                  ${incidents.userId}
          )
        `.mapWith(Number),


        // Mobile Active Incidents

        mobileActive: sql`
          count(*) filter (
            where ${incidents.createdBy} !=
                  ${incidents.userId}
          )
        `.mapWith(Number),


        // Web Minor

        webMinor: sql`
          count(*) filter (
            where ${incidents.createdBy} =
                  ${incidents.userId}
            and ${incidents.severity} = 'minor'
          )
        `.mapWith(Number),


        // Web Major

        webMajor: sql`
          count(*) filter (
            where ${incidents.createdBy} =
                  ${incidents.userId}
            and ${incidents.severity} = 'major'
          )
        `.mapWith(Number),


        // Web Critical

        webCritical: sql`
          count(*) filter (
            where ${incidents.createdBy} =
                  ${incidents.userId}
            and ${incidents.severity} = 'critical'
          )
        `.mapWith(Number),


        // Mobile Minor

        mobileMinor: sql`
          count(*) filter (
            where ${incidents.createdBy} !=
                  ${incidents.userId}
            and ${incidents.severity} = 'minor'
          )
        `.mapWith(Number),


        // Mobile Major

        mobileMajor: sql`
          count(*) filter (
            where ${incidents.createdBy} !=
                  ${incidents.userId}
            and ${incidents.severity} = 'major'
          )
        `.mapWith(Number),


        // Mobile Critical

        mobileCritical: sql`
          count(*) filter (
            where ${incidents.createdBy} !=
                  ${incidents.userId}
            and ${incidents.severity} = 'critical'
          )
        `.mapWith(Number),


        // Unknown Source Incidents

        unknownActive: sql`
          count(*) filter (
            where ${incidents.createdBy} is null
          )
        `.mapWith(Number),

      })

      .from(incidents)

      .innerJoin(
        services,
        eq(incidents.serviceId, services.id)
      )

      .innerJoin(
        users,
        eq(services.userId, users.id)
      )

      .where(
        and(

          eq(users.role, "admin"),

          eq(services.archived, false),

          ne(incidents.status, "resolved")

        )
      )

      .groupBy(
        services.id,
        services.name,
        services.status
      )

      .orderBy(asc(services.name));


    // ==========================================
    // 11. GLOBAL WEB + MOBILE INCIDENT COUNTS
    // ==========================================

    const [incidentCounts] = await db
      .select({

        // Active Web Tickets

        webActive: sql`
          count(*) filter (
            where ${incidents.status} != 'resolved'
            and ${services.archived} = false
            and ${incidents.createdBy} =
                ${incidents.userId}
          )
        `.mapWith(Number),


        // Active Mobile Tickets

        mobileActive: sql`
          count(*) filter (
            where ${incidents.status} != 'resolved'
            and ${services.archived} = false
            and ${incidents.createdBy} !=
                ${incidents.userId}
          )
        `.mapWith(Number),


        // Resolved Web Tickets

        webResolved: sql`
          count(*) filter (
            where ${incidents.status} = 'resolved'
            and ${incidents.createdBy} =
                ${incidents.userId}
          )
        `.mapWith(Number),


        // Resolved Mobile Tickets

        mobileResolved: sql`
          count(*) filter (
            where ${incidents.status} = 'resolved'
            and ${incidents.createdBy} !=
                ${incidents.userId}
          )
        `.mapWith(Number),


        // Active Unknown Source Tickets

        unknownActive: sql`
          count(*) filter (
            where ${incidents.status} != 'resolved'
            and ${services.archived} = false
            and ${incidents.createdBy} is null
          )
        `.mapWith(Number),


        // Resolved Unknown Source Tickets

        unknownResolved: sql`
          count(*) filter (
            where ${incidents.status} = 'resolved'
            and ${incidents.createdBy} is null
          )
        `.mapWith(Number),

      })

      .from(incidents)

      .innerJoin(
        services,
        eq(incidents.serviceId, services.id)
      )

      .innerJoin(
        users,
        eq(services.userId, users.id)
      )

      .where(eq(users.role, "admin"));


    // ==========================================
    // 12. TOTAL ACTIVE INCIDENTS
    // ==========================================

    const totalActiveIncidents =

      incidentCounts.webActive +

      incidentCounts.mobileActive +

      incidentCounts.unknownActive;


    // ==========================================
    // 13. TOTAL RESOLVED INCIDENTS
    // ==========================================

    const totalResolvedIncidents =

      incidentCounts.webResolved +

      incidentCounts.mobileResolved +

      incidentCounts.unknownResolved;


    // ==========================================
    // 14. SEND GLOBAL PUBLIC RESPONSE
    // ==========================================

    return res.status(200).json({

      message:
        "Global public status fetched successfully",

      overallStatus,

      totalServices: allServices.length,

      operationalServices,

      degradedServices,

      outageServices,

      totalActiveIncidents,

      totalResolvedIncidents,

      incidentCounts,

      serviceIncidentSummary,

      services: allServices,


      // Active Web Incident Details

      activeIncidents: activeIncidents.map(
        attachTimeline
      ),


      // Resolved Web Incident Details

      resolvedIncidents: resolvedIncidents.map(
        attachTimeline
      ),


      // NEW: Resolved Mobile Incident Summary

      resolvedMobileIncidents:
        resolvedMobileIncidents.map((incident) => ({

          ...incident,

          source: "mobile",

          resolvedBy:
            incident.resolvedBy || "Unknown Engineer",

        })),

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