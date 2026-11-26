CREATE TYPE "public"."user_availability" AS ENUM('available', 'busy');--> statement-breakpoint
CREATE TYPE "public"."assignment_status" AS ENUM('pending', 'assigned', 'completed');--> statement-breakpoint
CREATE TABLE "workspace_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"workspace_owner_id" integer NOT NULL,
	"member_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workspace_members_workspace_owner_id_member_id_unique" UNIQUE("workspace_owner_id","member_id")
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "availability" "user_availability" DEFAULT 'available' NOT NULL;--> statement-breakpoint
ALTER TABLE "incidents" ADD COLUMN "created_by" integer;--> statement-breakpoint
ALTER TABLE "incidents" ADD COLUMN "assigned_to" integer;--> statement-breakpoint
ALTER TABLE "incidents" ADD COLUMN "assignment_status" "assignment_status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "incidents" ADD COLUMN "assigned_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "workspace_members" ADD CONSTRAINT "workspace_members_workspace_owner_id_users_id_fk" FOREIGN KEY ("workspace_owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workspace_members" ADD CONSTRAINT "workspace_members_member_id_users_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "incidents" ADD CONSTRAINT "incidents_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;