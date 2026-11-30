const {
  eq,
  and,
  ne,
  desc,
  asc,
  or,
} = require("drizzle-orm");

const db = require("../db");

const {
  users,
  services,
  incidents,
  incidentUpdates,
} = require("../db/schema");

const {
  recalculateServiceStatus,
} = require("../services/serviceStatusService");

const {
  lockAssignmentQueue,
  assignTicket,
  assignNextPendingTicket,
} = require("../services/assignmentService");


// Check incident read access
const incidentAccess = (userId) => {

  return or(
    eq(incidents.userId, userId),
    eq(incidents.createdBy, userId),
    eq(incidents.assignedTo, userId)
  );

};


// Check incident update permission
const incidentUpdateAccess = (userId) => {

  return or(

    // Web Ticket:
    // Creator / Service Owner can update
    and(
      eq(incidents.createdBy, incidents.userId),
      eq(incidents.userId, userId)
    ),

    // Web or Mobile Ticket:
    // Assigned Engineer can update
    eq(incidents.assignedTo, userId)

  );

};


// 1. Create Incident with Global Automatic Assignment
const createIncident = async (req, res) => {

  try {

    const {
      serviceId,
      title,
      description,
      severity,
    } = req.body;

    const userId = req.user.id;


    const result = await db.transaction(async (tx) => {

      // Prevent simultaneous assignment conflicts
      await lockAssignmentQueue(tx);


      // Find user's own service
      const [service] = await tx
        .select()
        .from(services)
        .where(
          and(
            eq(services.id, serviceId),
            eq(services.userId, userId),
            eq(services.archived, false)
          )
        )
        .for("update");


      if (!service) {

        return null;

      }


      // Create new Web Incident
      const [incident] = await tx
        .insert(incidents)
        .values({

          userId: userId,

          serviceId,

          title,

          description,

          severity,

          status: "investigating",

          createdBy: userId,

          assignmentStatus: "pending",

        })
        .returning();


      // Save first timeline update
      await tx
        .insert(incidentUpdates)
        .values({

          incidentId: incident.id,

          status: "investigating",

          message: description,

        });


      // Automatically assign ticket
      // Only available Engineers are eligible
      const assignment = await assignTicket(
        tx,
        incident.id
      );


      // Automatically update service status
      const updatedService =
        await recalculateServiceStatus(
          tx,
          serviceId
        );


      return {

        incident: assignment
          ? assignment.ticket
          : incident,

        assignedUser: assignment
          ? assignment.assignedUser
          : null,

        service: updatedService,

      };

    });


    if (!result) {

      return res.status(404).json({

        error: {
          code: "SERVICE_NOT_FOUND",
          message: "Service not found",
          details: [],
        },

      });

    }


    return res.status(201).json({

      message: result.assignedUser
        ? "Ticket created and assigned successfully"
        : "Ticket created and added to pending queue",

      incident: result.incident,

      assignedUser: result.assignedUser,

      service: result.service,

    });


  } catch (error) {

    console.error(error.message);

    return res.status(500).json({

      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to create incident",
        details: [],
      },

    });

  }

};


// 2. Get All Accessible Incidents
const getIncidents = async (req, res) => {

  try {

    const userIncidents = await db
      .select()
      .from(incidents)
      .where(
        incidentAccess(req.user.id)
      )
      .orderBy(desc(incidents.createdAt));


    return res.status(200).json({

      total: userIncidents.length,

      incidents: userIncidents,

    });


  } catch (error) {

    console.error(error.message);

    return res.status(500).json({

      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch incidents",
        details: [],
      },

    });

  }

};


// 3. Get Active Incidents
const getActiveIncidents = async (req, res) => {

  try {

    const activeIncidents = await db
      .select()
      .from(incidents)
      .where(
        and(
          incidentAccess(req.user.id),
          ne(incidents.status, "resolved")
        )
      )
      .orderBy(desc(incidents.createdAt));


    return res.status(200).json({

      total: activeIncidents.length,

      incidents: activeIncidents,

    });


  } catch (error) {

    console.error(error.message);

    return res.status(500).json({

      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch active incidents",
        details: [],
      },

    });

  }

};


// 4. Get Resolved Incidents (History)
const getResolvedIncidents = async (req, res) => {

  try {

    const resolvedIncidents = await db
      .select()
      .from(incidents)
      .where(
        and(
          incidentAccess(req.user.id),
          eq(incidents.status, "resolved")
        )
      )
      .orderBy(desc(incidents.resolvedAt));


    return res.status(200).json({

      total: resolvedIncidents.length,

      incidents: resolvedIncidents,

    });


  } catch (error) {

    console.error(error.message);

    return res.status(500).json({

      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch resolved incidents",
        details: [],
      },

    });

  }

};


// 5. Get Single Incident With Timeline
const getIncidentById = async (req, res) => {

  try {

    const id = req.resourceId;


    const [incident] = await db
      .select()
      .from(incidents)
      .where(
        and(
          eq(incidents.id, id),
          incidentAccess(req.user.id)
        )
      );


    if (!incident) {

      return res.status(404).json({

        error: {
          code: "INCIDENT_NOT_FOUND",
          message: "Incident not found",
          details: [],
        },

      });

    }


    // Fetch complete timeline history
    const timeline = await db
      .select()
      .from(incidentUpdates)
      .where(
        eq(incidentUpdates.incidentId, id)
      )
      .orderBy(
        asc(incidentUpdates.createdAt),
        asc(incidentUpdates.id)
      );


    return res.status(200).json({

      incident,

      timeline,

    });


  } catch (error) {

    console.error(error.message);

    return res.status(500).json({

      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch incident",
        details: [],
      },

    });

  }

};


// 6. Update Incident Status and Timeline
// Automatic Engineer Availability Recovery
// Global Pending Ticket Assignment

const updateIncidentStatus = async (req, res) => {

  try {

    const id = req.resourceId;

    const userId = req.user.id;

    const { status, message } = req.body;


    const result = await db.transaction(async (tx) => {

      // Prevent simultaneous assignment conflicts
      await lockAssignmentQueue(tx);


      // Find incident and check update permission
      const [existingIncident] = await tx
        .select()
        .from(incidents)
        .where(
          and(
            eq(incidents.id, id),
            incidentUpdateAccess(userId)
          )
        );


      if (!existingIncident) {

        return {
          error: "INCIDENT_NOT_FOUND",
        };

      }


      // Lock service
      const [service] = await tx
        .select()
        .from(services)
        .where(
          and(
            eq(
              services.id,
              existingIncident.serviceId
            ),
            eq(
              services.userId,
              existingIncident.userId
            ),
            eq(services.archived, false)
          )
        )
        .for("update");


      if (!service) {

        return {
          error: "SERVICE_NOT_FOUND",
        };

      }


      // Lock and read latest incident
      const [incident] = await tx
        .select()
        .from(incidents)
        .where(
          and(
            eq(incidents.id, id),
            incidentUpdateAccess(userId)
          )
        )
        .for("update");


      if (!incident) {

        return {
          error: "INCIDENT_NOT_FOUND",
        };

      }


      // Prevent changes to resolved incidents
      if (incident.status === "resolved") {

        return {
          error: "ALREADY_RESOLVED",
        };

      }


      // Allowed status transitions
      const allowedTransitions = {

        investigating: [
          "investigating",
          "identified",
        ],

        identified: [
          "identified",
          "monitoring",
        ],

        monitoring: [
          "monitoring",
          "resolved",
        ],

      };


      if (
        !allowedTransitions[
          incident.status
        ]?.includes(status)
      ) {

        return {
          error: "INVALID_TRANSITION",
        };

      }


      // Prepare incident update data
      const updateData = {

        status,

        updatedAt: new Date(),

        resolvedAt:
          status === "resolved"
            ? new Date()
            : null,

      };


      // Complete assignment when incident is resolved
      if (status === "resolved") {

        updateData.assignmentStatus = "completed";

      }


      // Update incident status
      const [updatedIncident] = await tx
        .update(incidents)
        .set(updateData)
        .where(eq(incidents.id, id))
        .returning();


      // Save timeline history
      const [timelineUpdate] = await tx
        .insert(incidentUpdates)
        .values({

          incidentId: id,

          status,

          message,

        })
        .returning();


      // Automatic Engineer Availability Recovery
      let recoveredUser = null;


      // Global Pending Ticket Assignment
      let nextAssignment = null;


      if (
        status === "resolved" &&
        incident.assignedTo
      ) {

        // Lock assigned Engineer
        const [assignedUser] = await tx
          .select({

            id: users.id,

          })
          .from(users)
          .where(
            and(
              eq(users.id, incident.assignedTo),
              eq(users.role, "admin")
            )
          )
          .for("update");


        if (assignedUser) {

          // Check if Engineer has another active ticket
          const [activeTicket] = await tx
            .select({

              id: incidents.id,

            })
            .from(incidents)
            .where(
              and(
                eq(
                  incidents.assignedTo,
                  incident.assignedTo
                ),
                eq(
                  incidents.assignmentStatus,
                  "assigned"
                ),
                ne(incidents.status, "resolved")
              )
            )
            .limit(1);


          // Make Engineer available if no active ticket
          if (!activeTicket) {

            const [availableUser] = await tx
              .update(users)
              .set({

                availability: "available",

              })
              .where(
                eq(
                  users.id,
                  incident.assignedTo
                )
              )
              .returning({

                id: users.id,

                name: users.name,

                availability: users.availability,

              });


            recoveredUser = availableUser;


            // Assign oldest pending ticket
            // from the global ticket queue
            nextAssignment =
              await assignNextPendingTicket(
                tx,
                incident.assignedTo
              );


            // If new ticket is assigned,
            // Engineer becomes busy again
            if (nextAssignment) {

              recoveredUser = {

                ...availableUser,

                availability: "busy",

              };

            }

          }

        }

      }


      // Automatically recalculate service status
      const updatedService =
        await recalculateServiceStatus(
          tx,
          incident.serviceId
        );


      return {

        incident: updatedIncident,

        timeline: timelineUpdate,

        service: updatedService,

        recoveredUser,

        nextAssignment,

      };

    });


    // Handle incident or service not found
    if (
      result.error === "INCIDENT_NOT_FOUND" ||
      result.error === "SERVICE_NOT_FOUND"
    ) {

      return res.status(404).json({

        error: {
          code: result.error,
          message: "Incident or service not found",
          details: [],
        },

      });

    }


    // Handle already resolved incident
    if (result.error === "ALREADY_RESOLVED") {

      return res.status(409).json({

        error: {
          code: "ALREADY_RESOLVED",
          message: "Incident is already resolved",
          details: [],
        },

      });

    }


    // Handle invalid status transition
    if (result.error === "INVALID_TRANSITION") {

      return res.status(400).json({

        error: {

          code: "INVALID_TRANSITION",

          message: "Invalid incident status transition",

          details: [
            {
              field: "status",
              message: "Follow the incident lifecycle",
            },
          ],

        },

      });

    }


    // Check permission to view next assigned ticket
    const nextTicket = result.nextAssignment?.ticket;


    const canViewNextTicket =
      nextTicket &&
      (
        nextTicket.userId === userId ||
        nextTicket.createdBy === userId ||
        nextTicket.assignedTo === userId
      );


    // Success response
    return res.status(200).json({

      message:
        status === "resolved"
          ? "Incident resolved successfully"
          : "Incident updated successfully",

      incident: result.incident,

      timeline: result.timeline,

      service: result.service,

      recoveredUser: result.recoveredUser,

      nextAssignment:
        canViewNextTicket
          ? result.nextAssignment
          : null,

    });


  } catch (error) {

    console.error(error.message);

    return res.status(500).json({

      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to update incident",
        details: [],
      },

    });

  }

};


// 7. Get My Assigned Incidents
const getAssignedIncidents = async (req, res) => {

  try {

    const assignedIncidents = await db
      .select()
      .from(incidents)
      .where(
        and(
          eq(incidents.assignedTo, req.user.id),
          eq(incidents.assignmentStatus, "assigned"),
          ne(incidents.status, "resolved")
        )
      )
      .orderBy(desc(incidents.assignedAt));


    return res.status(200).json({

      total: assignedIncidents.length,

      incidents: assignedIncidents,

    });


  } catch (error) {

    console.error(error.message);

    return res.status(500).json({

      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch assigned incidents",
        details: [],
      },

    });

  }

};


module.exports = {

  createIncident,

  getIncidents,

  getActiveIncidents,

  getResolvedIncidents,

  getIncidentById,

  updateIncidentStatus,

  getAssignedIncidents,

  getAssignedTickets: getAssignedIncidents,

};