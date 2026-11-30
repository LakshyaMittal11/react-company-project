const { eq, and, desc, ne } = require("drizzle-orm");

const db = require("../db");
const { services, incidents } = require("../db/schema");


// 1. Create Service
const createService = async (req, res) => {
  try {
    const { name, description, status } = req.body;

    const [service] = await db
      .insert(services)
      .values({
        userId: req.user.id,
        name,
        description,
        status,
      })
      .returning();

    return res.status(201).json({
      message: "Service created successfully",
      service,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to create service",
        details: [],
      },
    });
  }
};


// 2. Get All Services
const getServices = async (req, res) => {
  try {
    const userServices = await db
      .select()
      .from(services)
      .where(
        and(
          eq(services.userId, req.user.id),
          eq(services.archived, false)
        )
      )
      .orderBy(desc(services.createdAt));

    return res.status(200).json({
      message: "Services fetched successfully",
      total: userServices.length,
      services: userServices,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch services",
        details: [],
      },
    });
  }
};


// 3. Get Single Service
const getServiceById = async (req, res) => {
  try {
    const id = req.resourceId;

    const [service] = await db
      .select()
      .from(services)
      .where(
        and(
          eq(services.id, id),
          eq(services.userId, req.user.id),
          eq(services.archived, false)
        )
      );

    if (!service) {
      return res.status(404).json({
        error: {
          code: "SERVICE_NOT_FOUND",
          message: "Service not found",
          details: [],
        },
      });
    }

    return res.status(200).json({
      service,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch service",
        details: [],
      },
    });
  }
};


// 4. Update Service
const updateService = async (req, res) => {
  try {

    const id = req.resourceId;

    const result = await db.transaction(async (tx) => {

      // Find and lock service
      const [service] = await tx
        .select()
        .from(services)
        .where(
          and(
            eq(services.id, id),
            eq(services.userId, req.user.id),
            eq(services.archived, false)
          )
        )
        .for("update");

      if (!service) {
        return { error: "SERVICE_NOT_FOUND" };
      }

      // Check active incidents
      const activeIncidents = await tx
        .select({
          id: incidents.id,
        })
        .from(incidents)
        .where(
          and(
            eq(incidents.serviceId, id),
            ne(incidents.status, "resolved")
          )
        )
        .limit(1);

      // Block manual status changes
      if (
        activeIncidents.length > 0 &&
        req.body.status !== undefined &&
        req.body.status !== service.status
      ) {
        return { error: "ACTIVE_INCIDENTS" };
      }

      // Update service
      const [updatedService] = await tx
        .update(services)
        .set({
          ...req.body,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(services.id, id),
            eq(services.userId, req.user.id)
          )
        )
        .returning();

      return {
        service: updatedService,
      };
    });

    if (result.error === "SERVICE_NOT_FOUND") {
      return res.status(404).json({
        error: {
          code: "SERVICE_NOT_FOUND",
          message: "Service not found",
          details: [],
        },
      });
    }

    if (result.error === "ACTIVE_INCIDENTS") {
      return res.status(409).json({
        error: {
          code: "ACTIVE_INCIDENTS",
          message:
            "Cannot manually change status while incidents are active",
          details: [],
        },
      });
    }

    return res.status(200).json({
      message: "Service updated successfully",
      service: result.service,
    });

  } catch (error) {

    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to update service",
        details: [],
      },
    });
  }
};


// 5. Archive Service
const archiveService = async (req, res) => {
  try {
    const id = req.resourceId;

    const result = await db.transaction(async (tx) => {

      const [service] = await tx
        .select()
        .from(services)
        .where(
          and(
            eq(services.id, id),
            eq(services.userId, req.user.id),
            eq(services.archived, false)
          )
        )
        .for("update");

      if (!service) {
        return { status: "not_found" };
      }

      // Check active incidents
      const activeIncidents = await tx
        .select({ id: incidents.id })
        .from(incidents)
        .where(
          and(
            eq(incidents.serviceId, id),
            ne(incidents.status, "resolved")
          )
        )
        .limit(1);

      if (activeIncidents.length > 0) {
        return { status: "active_incidents" };
      }

      const [archivedService] = await tx
        .update(services)
        .set({
          archived: true,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(services.id, id),
            eq(services.userId, req.user.id)
          )
        )
        .returning();

      return {
        status: "success",
        service: archivedService,
      };
    });

    if (result.status === "not_found") {
      return res.status(404).json({
        error: {
          code: "SERVICE_NOT_FOUND",
          message: "Service not found",
          details: [],
        },
      });
    }

    if (result.status === "active_incidents") {
      return res.status(409).json({
        error: {
          code: "ACTIVE_INCIDENTS",
          message: "Resolve active incidents before archiving",
          details: [],
        },
      });
    }

    return res.status(200).json({
      message: "Service archived successfully",
      service: result.service,
    });

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to archive service",
        details: [],
      },
    });
  }
};


// 6. Get Archived Services
const getArchivedServices = async (req, res) => {
  try {

    const archivedServices = await db
      .select()
      .from(services)
      .where(
        and(
          eq(services.userId, req.user.id),
          eq(services.archived, true)
        )
      )
      .orderBy(desc(services.updatedAt));

    return res.status(200).json({
      message: "Archived services fetched successfully",
      total: archivedServices.length,
      services: archivedServices,
    });

  } catch (error) {

    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to fetch archived services",
        details: [],
      },
    });
  }
};


// 7. Restore Archived Service
const restoreService = async (req, res) => {
  try {

    const id = req.resourceId;

    const [restoredService] = await db
      .update(services)
      .set({
        archived: false,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(services.id, id),
          eq(services.userId, req.user.id),
          eq(services.archived, true)
        )
      )
      .returning();

    if (!restoredService) {
      return res.status(404).json({
        error: {
          code: "SERVICE_NOT_FOUND",
          message: "Archived service not found",
          details: [],
        },
      });
    }

    return res.status(200).json({
      message: "Service restored successfully",
      service: restoredService,
    });

  } catch (error) {

    console.error(error.message);

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to restore service",
        details: [],
      },
    });
  }
};


module.exports = {
  createService,
  getServices,
  getServiceById,
  updateService,
  archiveService,
  getArchivedServices,
  restoreService,
};