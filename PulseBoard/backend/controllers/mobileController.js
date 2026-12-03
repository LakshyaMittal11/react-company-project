const {
  eq,
  and,
  desc,
  asc,
  isNull,
} = require("drizzle-orm");

const bcrypt = require("bcryptjs");

const fs = require("node:fs/promises");

const path = require("node:path");

const { randomUUID } = require("node:crypto");

const sharp = require("sharp");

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
// SAFE CUSTOMER PROFILE FIELDS
// ==========================================

const profileFields = {

  id: users.id,

  name: users.name,

  // Registered email is read-only
  email: users.email,

  phone: users.phone,

  address: users.address,

  profilePhoto: users.profilePhoto,

  role: users.role,

  createdAt: users.createdAt,

};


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
// 5. GET CUSTOMER PROFILE
// ==========================================

async function getProfile(req, res) {

  try {

    const userId = req.user.id;


    // Fetch registered customer information
    const [profile] = await db
      .select(profileFields)
      .from(users)
      .where(
        and(

          eq(users.id, userId),

          eq(users.role, "user")

        )
      )
      .limit(1);


    if (!profile) {

      return sendError(
        res,
        404,
        "USER_NOT_FOUND",
        "Customer not found."
      );

    }


    return res.status(200).json({

      message: "Profile fetched successfully.",

      user: profile,

    });


  } catch (error) {

    console.error(
      "Get customer profile error:",
      error
    );

    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to fetch profile."
    );

  }

}



// ==========================================
// 6. UPDATE CUSTOMER PROFILE
// ==========================================

async function updateProfile(req, res) {

  try {

    const userId = req.user.id;


    // Prevent registered email modification
    if (
      Object.prototype.hasOwnProperty.call(
        req.body,
        "email"
      )
    ) {

      return sendError(
        res,
        400,
        "EMAIL_NOT_EDITABLE",
        "Registered email cannot be changed."
      );

    }


    // Only editable profile fields
    const {
      name,
      phone,
      address,
    } = req.body;


    const updateData = {};


    // Update customer name
    if (name !== undefined) {

      updateData.name = name.trim();

    }


    // Update customer phone
    if (phone !== undefined) {

      updateData.phone = phone?.trim() || null;

    }


    // Update customer address
    if (address !== undefined) {

      updateData.address = address?.trim() || null;

    }


    // Prevent empty update
    if (Object.keys(updateData).length === 0) {

      return sendError(
        res,
        400,
        "NO_CHANGES",
        "Please provide at least one profile field."
      );

    }


    // Update only logged-in customer's profile
    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(
        and(

          eq(users.id, userId),

          eq(users.role, "user")

        )
      )
      .returning(profileFields);


    if (!updatedUser) {

      return sendError(
        res,
        404,
        "USER_NOT_FOUND",
        "Customer not found."
      );

    }


    return res.status(200).json({

      message: "Profile updated successfully.",

      user: updatedUser,

    });


  } catch (error) {

    console.error(
      "Update customer profile error:",
      error
    );

    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to update profile."
    );

  }

}



// ==========================================
// 7. CHANGE CUSTOMER PASSWORD
// ==========================================

async function changePassword(req, res) {

  try {

    const userId = req.user.id;


    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;


    // Check password fields
    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {

      return sendError(
        res,
        400,
        "PASSWORD_REQUIRED",
        "All password fields are required."
      );

    }


    // Check new password length
    if (newPassword.length < 6) {

      return sendError(
        res,
        400,
        "INVALID_PASSWORD",
        "Password must contain at least 6 characters."
      );

    }


    // Prevent bcrypt password truncation
    if (
      Buffer.byteLength(currentPassword, "utf8") > 72 ||
      Buffer.byteLength(newPassword, "utf8") > 72 ||
      Buffer.byteLength(confirmPassword, "utf8") > 72
    ) {

      return sendError(
        res,
        400,
        "INVALID_PASSWORD",
        "Password cannot exceed 72 bytes."
      );

    }


    // Confirm new password
    if (newPassword !== confirmPassword) {

      return sendError(
        res,
        400,
        "PASSWORD_MISMATCH",
        "New password and confirm password do not match."
      );

    }


    // Find logged-in customer
    const [existingUser] = await db
      .select({

        id: users.id,

        password: users.password,

      })
      .from(users)
      .where(
        and(

          eq(users.id, userId),

          eq(users.role, "user")

        )
      )
      .limit(1);


    if (!existingUser) {

      return sendError(
        res,
        404,
        "USER_NOT_FOUND",
        "Customer not found."
      );

    }


    // Verify current password
    const isPasswordValid = await bcrypt.compare(

      currentPassword,

      existingUser.password

    );


    if (!isPasswordValid) {

      return sendError(
        res,
        400,
        "INVALID_PASSWORD",
        "Current password is incorrect."
      );

    }


    // Prevent reuse of current password
    const isSamePassword = await bcrypt.compare(

      newPassword,

      existingUser.password

    );


    if (isSamePassword) {

      return sendError(
        res,
        400,
        "SAME_PASSWORD",
        "New password must be different from current password."
      );

    }


    // Hash new password
    const hashedPassword = await bcrypt.hash(

      newPassword,

      12

    );


    // Update password safely
    const [updatedUser] = await db
      .update(users)
      .set({

        password: hashedPassword,

      })
      .where(
        and(

          eq(users.id, userId),

          eq(users.role, "user"),

          eq(users.password, existingUser.password)

        )
      )
      .returning({

        id: users.id,

      });


    if (!updatedUser) {

      return sendError(
        res,
        409,
        "PASSWORD_CHANGED",
        "Password has already changed. Please try again."
      );

    }


    return res.status(200).json({

      message: "Password changed successfully.",

    });


  } catch (error) {

    console.error(
      "Change customer password error:",
      error
    );

    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to change password."
    );

  }

}



// ==========================================
// 8. UPDATE CUSTOMER PROFILE PHOTO (NEW)
// ==========================================

async function updateProfilePhoto(req, res) {

  let savedFilePath = null;

  let databaseUpdated = false;

  let databaseUpdateStarted = false;


  try {

    const userId = req.user.id;


    // Check uploaded image
    if (!req.file || !req.file.buffer) {

      return sendError(
        res,
        400,
        "IMAGE_REQUIRED",
        "Please select a profile photo."
      );

    }


    // Find logged-in customer
    const [existingUser] = await db
      .select({

        id: users.id,

        profilePhoto: users.profilePhoto,

      })
      .from(users)
      .where(
        and(

          eq(users.id, userId),

          eq(users.role, "user")

        )
      )
      .limit(1);


    if (!existingUser) {

      return sendError(
        res,
        404,
        "USER_NOT_FOUND",
        "Customer not found."
      );

    }



    // ==========================================
    // VALIDATE ACTUAL IMAGE CONTENT
    // ==========================================

    let imageBuffer;


    try {

      const image = sharp(req.file.buffer, {

        limitInputPixels: 25000000,

        failOn: "error",

      });


      const metadata = await image.metadata();


      const allowedFormats = [
        "jpeg",
        "png",
        "webp",
      ];


      if (!allowedFormats.includes(metadata.format)) {

        return sendError(
          res,
          400,
          "INVALID_IMAGE",
          "Only JPG, PNG and WebP images are allowed."
        );

      }


      // Resize and convert image to WebP
      imageBuffer = await image

        .rotate()

        .resize(512, 512, {

          fit: "cover",

          position: "centre",

        })

        .webp({

          quality: 85,

        })

        .toBuffer();


    } catch (imageError) {

      return sendError(
        res,
        400,
        "INVALID_IMAGE",
        "The selected file is not a valid supported image."
      );

    }



    // ==========================================
    // CREATE UPLOAD DIRECTORY
    // ==========================================

    const uploadDirectory = path.join(

      __dirname,

      "..",

      "uploads",

      "profile-photos"

    );


    await fs.mkdir(uploadDirectory, {

      recursive: true,

    });



    // ==========================================
    // GENERATE UNIQUE FILE NAME
    // ==========================================

    const fileName =
      `customer-${userId}-${randomUUID()}.webp`;


    savedFilePath = path.join(

      uploadDirectory,

      fileName

    );



    // ==========================================
    // SAVE PROCESSED IMAGE
    // ==========================================

    await fs.writeFile(

      savedFilePath,

      imageBuffer,

      { flag: "wx" }

    );


    // Store relative photo reference
    const photoReference =
      `/uploads/profile-photos/${fileName}`;



    // ==========================================
    // UPDATE CUSTOMER DATABASE RECORD
    // ==========================================

    const previousPhotoCondition =
      existingUser.profilePhoto === null

        ? isNull(users.profilePhoto)

        : eq(
            users.profilePhoto,
            existingUser.profilePhoto
          );


    databaseUpdateStarted = true;


    const [updatedUser] = await db
      .update(users)
      .set({

        profilePhoto: photoReference,

      })
      .where(
        and(

          eq(users.id, userId),

          eq(users.role, "user"),

          previousPhotoCondition

        )
      )
      .returning(profileFields);



    // Prevent conflicting photo updates
    if (!updatedUser) {

      await fs.unlink(savedFilePath).catch(() => {});

      savedFilePath = null;

      return sendError(
        res,
        409,
        "PROFILE_CHANGED",
        "Profile photo changed. Please try again."
      );

    }


    databaseUpdated = true;



    // ==========================================
    // DELETE OLD PROFILE PHOTO
    // ==========================================

    const oldPhoto = existingUser.profilePhoto;


    if (
      typeof oldPhoto === "string" &&
      oldPhoto.startsWith("/uploads/profile-photos/")
    ) {

      const oldFileName = path.basename(oldPhoto);


      const validFileName = new RegExp(

        `^customer-${userId}-[a-f0-9-]{36}\\.webp$`

      );


      if (validFileName.test(oldFileName)) {

        const oldFilePath = path.join(

          uploadDirectory,

          oldFileName

        );


        await fs.unlink(oldFilePath).catch((error) => {

          if (error.code !== "ENOENT") {

            console.error(
              "Old profile photo cleanup error:",
              error
            );

          }

        });

      }

    }



    // ==========================================
    // SUCCESS RESPONSE
    // ==========================================

    return res.status(200).json({

      message: "Profile photo updated successfully.",

      user: updatedUser,

    });


  } catch (error) {


    // Remove new file if database update never started
    if (
      savedFilePath &&
      !databaseUpdated &&
      !databaseUpdateStarted
    ) {

      await fs.unlink(savedFilePath).catch(() => {});

    }


    // Preserve file if database update result is uncertain
    // This prevents deleting an image already referenced in DB
    if (
      savedFilePath &&
      databaseUpdateStarted &&
      !databaseUpdated
    ) {

      console.error(
        "Profile photo database update needs verification:",
        savedFilePath
      );

    }


    console.error(
      "Update profile photo error:",
      error
    );


    return sendError(
      res,
      500,
      "SERVER_ERROR",
      "Failed to update profile photo."
    );

  }

}



// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {

  // Existing Ticket Controllers
  createTicket,

  getMyTickets,

  getMyTicketById,

  getAvailableServices,


  // Customer Profile Controllers
  getProfile,

  updateProfile,

  changePassword,


  // Customer Profile Photo Controller (NEW)
  updateProfilePhoto,

};