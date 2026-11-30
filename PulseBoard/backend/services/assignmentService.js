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


// Lock assignment queue
async function lockAssignmentQueue(tx) {

  await tx.execute(
    sql`SELECT pg_advisory_xact_lock(14401)`
  );

}


// Assign newly created ticket
async function assignTicket(tx, incidentId) {

  // Find pending ticket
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


  // Find available Engineer only
  const [availableUser] = await tx
    .select({
      id: users.id,
      name: users.name,
      role: users.role,
      availability: users.availability,
    })
    .from(users)
    .where(
      and(
        eq(users.role, "admin"),
        eq(users.availability, "available")
      )
    )
    .orderBy(asc(users.id))
    .limit(1)
    .for("update");


  // No available Engineer
  if (!availableUser) {
    return null;
  }


  // Assign ticket
  const [assignedTicket] = await tx
    .update(incidents)
    .set({
      assignedTo: availableUser.id,
      assignmentStatus: "assigned",
      assignedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(incidents.id, incidentId))
    .returning();


  // Mark Engineer as busy
  await tx
    .update(users)
    .set({
      availability: "busy",
    })
    .where(eq(users.id, availableUser.id));


  return {
    ticket: assignedTicket,

    assignedUser: {
      id: availableUser.id,
      name: availableUser.name,
      availability: "busy",
    },
  };

}


// Assign next pending ticket
async function assignNextPendingTicket(tx, userId) {

  // Check Engineer availability and role
  const [availableUser] = await tx
    .select({
      id: users.id,
      name: users.name,
      role: users.role,
      availability: users.availability,
    })
    .from(users)
    .where(
      and(
        eq(users.id, userId),
        eq(users.role, "admin"),
        eq(users.availability, "available")
      )
    )
    .for("update");


  if (!availableUser) {
    return null;
  }


  // Find oldest pending ticket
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


  if (!pendingTicket) {
    return null;
  }


  // Assign pending ticket
  const [assignedTicket] = await tx
    .update(incidents)
    .set({
      assignedTo: userId,
      assignmentStatus: "assigned",
      assignedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(incidents.id, pendingTicket.id))
    .returning();


  // Mark Engineer as busy
  await tx
    .update(users)
    .set({
      availability: "busy",
    })
    .where(eq(users.id, userId));


  return {
    ticket: assignedTicket,

    assignedUser: {
      id: availableUser.id,
      name: availableUser.name,
      availability: "busy",
    },
  };

}


module.exports = {
  lockAssignmentQueue,
  assignTicket,
  assignNextPendingTicket,
};