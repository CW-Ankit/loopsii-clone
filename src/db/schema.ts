import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

// ─── Better Auth Core Tables ───
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("freelancer"), // freelancer | client
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ─── Workspaces & Settings ───
export const workspaces = pgTable("workspaces", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  businessName: text("business_name").notNull().default(""),
  businessEmail: text("business_email").notNull().default(""),
  businessAddress: text("business_address").notNull().default(""),
  taxId: text("tax_id").notNull().default(""),
  defaultCurrency: text("default_currency").notNull().default("USD"),
  defaultHourlyRateCents: integer("default_hourly_rate_cents").notNull().default(12000),
  monthlyIncomeGoalCents: integer("monthly_income_goal_cents").notNull().default(1200000),
  plan: text("plan").notNull().default("trial"), // trial | monthly | yearly
  trialEndsAt: timestamp("trial_ends_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Clients ───
export const clients = pgTable("clients", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  company: text("company").notNull(),
  email: text("email").notNull(),
  phone: text("phone").default(""),
  website: text("website").default(""),
  status: text("status").notNull().default("active"), // lead | active | paused | archived
  color: text("color").notNull().default("#c4f041"),
  notes: text("notes").default(""),
  hourlyRateCents: integer("hourly_rate_cents").default(12000),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Projects, Phases, Milestones ───
export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  clientId: text("client_id").references(() => clients.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  description: text("description").default(""),
  status: text("status").notNull().default("active"), // planning | active | review | completed | archived
  color: text("color").notNull().default("#c4f041"),
  billingType: text("billing_type").notNull().default("hourly"), // hourly | fixed | retainer
  budgetCents: integer("budget_cents").default(0),
  hourlyRateCents: integer("hourly_rate_cents").default(12000),
  startDate: text("start_date"),
  dueDate: text("due_date"),
  portalEnabled: boolean("portal_enabled").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const phases = pgTable("phases", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  color: text("color").notNull().default("#bce6fa"),
  position: integer("position").notNull().default(0),
  status: text("status").notNull().default("planned"), // planned | in_progress | done
});

export const milestones = pgTable("milestones", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  phaseId: text("phase_id").references(() => phases.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  dueDate: text("due_date").notNull(),
  completed: boolean("completed").notNull().default(false),
});

// ─── Tasks ───
export const tasks = pgTable("tasks", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  phaseId: text("phase_id").references(() => phases.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description").default(""),
  status: text("status").notNull().default("todo"), // backlog | todo | in_progress | review | done
  priority: text("priority").notNull().default("medium"), // low | medium | high | urgent
  dueDate: text("due_date"),
  estimatedMinutes: integer("estimated_minutes").default(0),
  isChangeRequest: boolean("is_change_request").notNull().default(false),
  clientVisible: boolean("client_visible").notNull().default(true),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Time Entries ───
export const timeEntries = pgTable("time_entries", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  taskId: text("task_id").references(() => tasks.id, { onDelete: "set null" }),
  description: text("description").notNull().default(""),
  startedAt: timestamp("started_at").notNull(),
  endedAt: timestamp("ended_at"),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  billable: boolean("billable").notNull().default(true),
  invoicedId: text("invoiced_id"),
  hourlyRateCents: integer("hourly_rate_cents").notNull().default(12000),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Invoices ───
export const invoices = pgTable("invoices", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  clientId: text("client_id").references(() => clients.id, { onDelete: "set null" }),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  number: text("number").notNull(),
  status: text("status").notNull().default("draft"), // draft | sent | paid | overdue
  issueDate: text("issue_date").notNull(),
  dueDate: text("due_date").notNull(),
  currency: text("currency").notNull().default("USD"),
  subtotalCents: integer("subtotal_cents").notNull().default(0),
  taxPercent: integer("tax_percent").notNull().default(0),
  totalCents: integer("total_cents").notNull().default(0),
  notes: text("notes").default(""),
  lineItems: jsonb("line_items").notNull().default([]),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Documents (Proposals, Agreements, Notes) ───
export const documents = pgTable("documents", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  clientId: text("client_id").references(() => clients.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  type: text("type").notNull().default("note"), // note | proposal | agreement | brief
  content: text("content").notNull().default(""),
  status: text("status").notNull().default("draft"), // draft | shared | signed
  amountCents: integer("amount_cents").default(0),
  clientVisible: boolean("client_visible").notNull().default(false),
  signedBy: text("signed_by"),
  signedAt: timestamp("signed_at"),
  signatureDataUrl: text("signature_data_url"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Deliverables ───
export const deliverables = pgTable("deliverables", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").default(""),
  url: text("url").default(""),
  fileName: text("file_name").default(""),
  status: text("status").notNull().default("pending"), // pending | approved | changes_requested
  feedback: text("feedback").default(""),
  clientVisible: boolean("client_visible").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Meetings, Briefs & Recordings ───
export const meetings = pgTable("meetings", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  clientId: text("client_id").references(() => clients.id, { onDelete: "set null" }),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  scheduledAt: timestamp("scheduled_at").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(30),
  attendees: jsonb("attendees").notNull().default([]),
  summary: text("summary").default(""),
  transcript: text("transcript").default(""),
  actionItems: jsonb("action_items").notNull().default([]),
  brief: text("brief").default(""),
  chatNotes: text("chat_notes").default(""),
  status: text("status").notNull().default("upcoming"), // upcoming | completed
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const recordings = pgTable("recordings", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  meetingId: text("meeting_id").references(() => meetings.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  kind: text("kind").notNull().default("screen"), // screen | call | audio
  mediaUrl: text("media_url").default(""),
  durationSeconds: integer("duration_seconds").notNull().default(0),
  transcript: text("transcript").default(""),
  summary: text("summary").default(""),
  clientVisible: boolean("client_visible").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Sharing, Portal Tokens, Outbox, Glossary, API Keys, Activity ───
export const shareTokens = pgTable("share_tokens", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  kind: text("kind").notNull(), // project | document | sign | notes | watch | preview | confirm | invite | portal
  targetId: text("target_id").notNull(),
  label: text("label").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const outboxEmails = pgTable("outbox_emails", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  toEmail: text("to_email").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  actionUrl: text("action_url").default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const activityEvents = pgTable("activity_events", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  actorName: text("actor_name").notNull(),
  verb: text("verb").notNull(),
  targetType: text("target_type").notNull(),
  targetTitle: text("target_title").notNull(),
  href: text("href").default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const glossaryTerms = pgTable("glossary_terms", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  term: text("term").notNull(),
  pronunciation: text("pronunciation").default(""),
  category: text("category").default("client"),
});

export const apiKeys = pgTable("api_keys", {
  id: text("id").primaryKey(),
  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  keyPrefix: text("key_prefix").notNull(),
  keyHash: text("key_hash").notNull(),
  lastUsedAt: timestamp("last_used_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Serverless Prototype State Snapshot (for fast Netlify/Neon sync) ───
export const appState = pgTable("app_state", {
  id: text("id").primaryKey(),
  data: jsonb("data").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
