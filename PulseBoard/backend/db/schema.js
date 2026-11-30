const {
  pgTable,
  pgEnum,
  serial,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
} = require("drizzle-orm/pg-core");


// User Role Enum (NEW)
const roleEnum = pgEnum("user_role", [
  "admin",
  "user",
]);


// Service Status Enum
const serviceStatusEnum = pgEnum("service_status", [
  "operational",
  "degraded",
  "outage",
]);


// User Availability Enum
const availabilityEnum = pgEnum("user_availability", [
  "available",
  "busy",
]);


// Assignment Status Enum
const assignmentStatusEnum = pgEnum("assignment_status", [
  "pending",
  "assigned",
  "completed",
]);


// Incident Severity Enum
const severityEnum = pgEnum("incident_severity", [
  "minor",
  "major",
  "critical",
]);


// Incident Status Enum
const incidentStatusEnum = pgEnum("incident_status", [
  "investigating",
  "identified",
  "monitoring",
  "resolved",
]);


// 1. Users Table
const users = pgTable("users", {

  id: serial("id").primaryKey(),

  name: varchar("name", {
    length: 100,
  }).notNull(),

  email: varchar("email", {
    length: 255,
  })
    .notNull()
    .unique(),

  password: text("password").notNull(),

  // User Role (NEW)
  role: roleEnum("role")
    .default("user")
    .notNull(),

  // User availability for automatic ticket assignment
  availability: availabilityEnum("availability")
    .default("available")
    .notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow().notNull(),

});


// 2. Services Table
const services = pgTable("services", {

  id: serial("id").primaryKey(),

  userId: integer("user_id")
    .notNull()
    .references(() => users.id, {
      onDelete: "cascade",
    }),

  name: varchar("name", {
    length: 150,
  }).notNull(),

  description: text("description"),

  status: serviceStatusEnum("status")
    .default("operational")
    .notNull(),

  archived: boolean("archived")
    .default(false)
    .notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow().notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow().notNull(),

});


// 3. Incidents Table
const incidents = pgTable("incidents", {

  id: serial("id").primaryKey(),

  // Service owner
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, {
      onDelete: "cascade",
    }),

  // Related service
  serviceId: integer("service_id")
    .notNull()
    .references(() => services.id, {
      onDelete: "cascade",
    }),

  title: varchar("title", {
    length: 200,
  }).notNull(),

  description: text("description").notNull(),

  severity: severityEnum("severity").notNull(),

  status: incidentStatusEnum("status")
    .default("investigating")
    .notNull(),

  // Ticket created by
  createdBy: integer("created_by")
    .references(() => users.id, {
      onDelete: "set null",
    }),

  // Ticket automatically assigned to an available Admin
  assignedTo: integer("assigned_to")
    .references(() => users.id, {
      onDelete: "set null",
    }),

  // Assignment status
  assignmentStatus: assignmentStatusEnum("assignment_status")
    .default("pending")
    .notNull(),

  // Assignment time
  assignedAt: timestamp("assigned_at", {
    withTimezone: true,
  }),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow().notNull(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow().notNull(),

  resolvedAt: timestamp("resolved_at", {
    withTimezone: true,
  }),

});


// 4. Incident Updates Table
const incidentUpdates = pgTable("incident_updates", {

  id: serial("id").primaryKey(),

  incidentId: integer("incident_id")
    .notNull()
    .references(() => incidents.id, {
      onDelete: "cascade",
    }),

  status: incidentStatusEnum("status").notNull(),

  message: text("message").notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow().notNull(),

});


// Export all tables and enums
module.exports = {
  users,
  services,
  incidents,
  incidentUpdates,
  serviceStatusEnum,
  severityEnum,
  incidentStatusEnum,
  availabilityEnum,
  assignmentStatusEnum,
  roleEnum,
};