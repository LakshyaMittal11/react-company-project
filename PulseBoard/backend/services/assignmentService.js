const {
  eq,
  and,
  ne,
  asc,
  isNull,
  sql,
} = require("drizzle-orm");

const {
  users,
  incidents,
} = require("../db/schema");


// 1. Prevent simultaneous assignment conflicts
async function lockAssignmentQueue(tx) {

  await tx.execute(
    sql`SELECT pg_advisory_xact_lock(14401)`
  );
}


// 2. Global Automatic Ticket Assignment
async function assignTicket(tx, incidentId) {

  // Find and lock pending ticket
  const [ticket] = await tx
    .select()
    .from(incidents)
    .where(
      and(
        eq(incidents.id, incidentId),
        eq(incidents.assignmentStatus, "pending"),
        isNull(incidents.assignedTo),
        ne(incidents.status, "resolved")
      )
    )
    .for("update");

  if (!ticket) {
    return null;
  }


  // Find available user from ALL registered users
  const [availableUser] = await tx
    .select({
      id: users.id,
      name: users.name,
      availability: users.availability,
    })
    .from(users)
    .where(
      eq(users.availability, "available")
    )
    .orderBy(asc(users.id))
    .limit(1)
    .for("update");


  // If all users are busy, keep ticket pending
  if (!availableUser) {
    return null;
  }


  // Assign ticket to available user
  const [assignedTicket] = await tx
    .update(incidents)
    .set({
      assignedTo: availableUser.id,
      assignmentStatus: "assigned",
      assignedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      eq(incidents.id, incidentId)
    )
    .returning();


  // Change user availability to busy
  await tx
    .update(users)
    .set({
      availability: "busy",
    })
    .where(
      eq(users.id, availableUser.id)
    );


  return {
    ticket: assignedTicket,

    assignedUser: {
      id: availableUser.id,
      name: availableUser.name,
      availability: "busy",
    },
  };
}


// 3. Automatic Pending Ticket Assignment
async function assignNextPendingTicket(tx, userId) {

  // Check if user is available
  const [availableUser] = await tx
    .select({
      id: users.id,
      name: users.name,
      availability: users.availability,
    })
    .from(users)
    .where(
      and(
        eq(users.id, userId),
        eq(users.availability, "available")
      )
    )
    .for("update");


  if (!availableUser) {
    return null;
  }


  // Find oldest pending ticket from ALL users
  const [pendingTicket] = await tx
    .select()
    .from(incidents)
    .where(
      and(
        eq(incidents.assignmentStatus, "pending"),
        isNull(incidents.assignedTo),
        ne(incidents.status, "resolved")
      )
    )
    .orderBy(
      asc(incidents.createdAt),
      asc(incidents.id)
    )
    .limit(1)
    .for("update");


  // If no pending ticket exists
  if (!pendingTicket) {
    return null;
  }


  // Assign pending ticket to recovered user
  const [assignedTicket] = await tx
    .update(incidents)
    .set({
      assignedTo: userId,
      assignmentStatus: "assigned",
      assignedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      eq(incidents.id, pendingTicket.id)
    )
    .returning();


  // Change user back to busy
  await tx
    .update(users)
    .set({
      availability: "busy",
    })
    .where(
      eq(users.id, userId)
    );


  return {
    ticket: assignedTicket,

    assignedUser: {
      id: availableUser.id,
      name: availableUser.name,
      availability: "busy",
    },
  };
}


// Export all functions
module.exports = {
  lockAssignmentQueue,
  assignTicket,
  assignNextPendingTicket,
};