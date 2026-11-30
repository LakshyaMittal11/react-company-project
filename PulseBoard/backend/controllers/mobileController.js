const {
  eq,
  and,
  desc,
  asc,
} = require("drizzle-orm");

const db = require("../db");

const {
  users,
  services,
  incidents,
  incidentUpdates,
} = require("../db/schema");

const {
  lockAssignmentQueue,
  assignTicket,
} = require("../services/assignmentService");

const {
  recalculateServiceStatus,
} = require("../services/serviceStatusService");


// ==========================================
// COMMON ERROR RESPONSE
// ==========================================

function sendError(res, status, code, message) {

  return res.status(status).json({
    error: {
      code,
      message,
      details: [],
    },
  });

}


// ==========================================
// SAFE TICKET RESPONSE
// ==========================================

function ticketResponse(ticket) {

  return {
    id: ticket.id,
    serviceId: ticket.serviceId,
    title: ticket.title,
    description: ticket.description,
    severity: ticket.severity,
    status: ticket.status,
    assignmentStatus: ticket.assignmentStatus,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    resolvedAt: ticket.resolvedAt,
  };

}


// ==========================================
// 1. CREATE MOBILE TICKET
// ==========================================

async function createTicket(req, res) {

  try {

    const userId = req.user.id;

    const {
      serviceId,
      title,
      description,
      severity,
    } = req.body;


    const result = await db.transaction(async (tx) => {


      // Lock automatic assignment queue
      await lockAssignmentQueue(tx);


      // Find active service
      const [service] = await tx
        .select()
        .from(services)
        .where(
          and(
            eq(services.id, serviceId),
            eq(services.archived, false)
          )
        )
        .for("update");


      if (!service) {

        return {
          serviceNotFound: true,
        };

      }


      // Check service owner is an Engineer
      const [owner] = await tx
        .select({
          id: users.id,
        })
        .from(users)
        .where(
          and(
            eq(users.id, service.userId),
            eq(users.role, "admin")
          )
        )
        .limit(1);


      if (!owner) {

        return {
          serviceNotFound: true,
        };

      }


      // Create mobile user ticket
      const [ticket] = await tx
        .insert(incidents)
        .values({

          // Engineer who owns the service
          userId: service.userId,

          serviceId,

          title,

          description,

          severity,

          status: "investigating",

          // Mobile user who generated ticket
          createdBy: userId,

          assignmentStatus: "pending",

        })
        .returning();


      // Create first timeline update
      await tx
        .insert(incidentUpdates)
        .values({

          incidentId: ticket.id,

          status: "investigating",

          message: "Ticket submitted successfully.",

        });


      // Assign ticket to available Engineer
      const assignment = await assignTicket(
        tx,
        ticket.id
      );


      // Automatically update service status
      await recalculateServiceStatus(
        tx,
        serviceId
      );


      return {

        ticket: assignment
          ? assignment.ticket
          : ticket,

      };

    });


    if (result.serviceNotFound) {

      return sendError(
        res,
        404,
        "SERVICE_NOT_FOUND",
        "Service not found."
      );

    }


    return res.status(201).json({

      message: "Ticket generated successfully.",

      incident: ticketResponse(result.ticket),

    });


  } catch (error) {

    console.error(
      "Create mobile ticket error:",
      error
    );

    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to generate ticket."
    );

  }

}



// ==========================================
// 2. GET MY TICKETS
// ==========================================

async function getMyTickets(req, res) {

  try {

    const userId = req.user.id;


    // Fetch only logged-in Mobile User's tickets
    const tickets = await db
      .select()
      .from(incidents)
      .where(
        eq(incidents.createdBy, userId)
      )
      .orderBy(
        desc(incidents.createdAt)
      );


    return res.status(200).json({

      total: tickets.length,

      incidents: tickets.map(ticketResponse),

    });


  } catch (error) {

    console.error(
      "Get mobile tickets error:",
      error
    );

    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to fetch tickets."
    );

  }

}



// ==========================================
// 3. GET MY TICKET DETAILS
// ==========================================

async function getMyTicketById(req, res) {

  try {

    const userId = req.user.id;

    const ticketId = req.resourceId;


    // Check ticket belongs to logged-in Mobile User
    const [ticket] = await db
      .select()
      .from(incidents)
      .where(
        and(
          eq(incidents.id, ticketId),

          eq(incidents.createdBy, userId)
        )
      )
      .limit(1);


    // Prevent access to other users' tickets
    if (!ticket) {

      return sendError(
        res,
        404,
        "TICKET_NOT_FOUND",
        "Ticket not found."
      );

    }


    // Fetch ticket status history
    // Including Engineer Update and Resolution Messages
    const timeline = await db
      .select({

        id: incidentUpdates.id,

        status: incidentUpdates.status,

        // Engineer Reply / Resolution Message
        message: incidentUpdates.message,

        createdAt: incidentUpdates.createdAt,

      })
      .from(incidentUpdates)
      .where(
        eq(incidentUpdates.incidentId, ticketId)
      )
      .orderBy(

        asc(incidentUpdates.createdAt),

        asc(incidentUpdates.id)

      );


    // Send ticket details and complete timeline
    return res.status(200).json({

      incident: ticketResponse(ticket),

      timeline,

    });


  } catch (error) {

    console.error(
      "Mobile ticket details error:",
      error
    );

    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to fetch ticket details."
    );

  }

}



// ==========================================
// 4. GET AVAILABLE SERVICES
// ==========================================

async function getAvailableServices(req, res) {

  try {

    const availableServices = await db
      .select({

        id: services.id,

        name: services.name,

        status: services.status,

      })
      .from(services)
      .innerJoin(
        users,
        eq(services.userId, users.id)
      )
      .where(
        and(

          // Only non-archived services
          eq(services.archived, false),

          // Only Engineer-owned services
          eq(users.role, "admin")

        )
      )
      .orderBy(
        asc(services.name)
      );


    return res.status(200).json({

      total: availableServices.length,

      services: availableServices,

    });


  } catch (error) {

    console.error(
      "Mobile services error:",
      error
    );

    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to fetch services."
    );

  }

}



// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {

  createTicket,

  getMyTickets,

  getMyTicketById,

  getAvailableServices,

};