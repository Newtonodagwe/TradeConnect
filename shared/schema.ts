import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (Required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (Required for Replit Auth with extensions for Free Trade Portal)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Business Profiles
export const businessProfiles = pgTable("business_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  country: varchar("country", { length: 50 }).notNull(), // "Sierra Leone" or "Nigeria"
  role: varchar("role", { length: 50 }).notNull(), // "Business" or "Regulatory Official"
  companyName: varchar("company_name", { length: 255 }),
  companyRegistrationNumber: varchar("company_registration_number", { length: 100 }),
  businessType: varchar("business_type", { length: 100 }), // e.g., "Import/Export", "Manufacturing"
  industry: varchar("industry", { length: 100 }),
  address: text("address"),
  phoneNumber: varchar("phone_number", { length: 50 }),
  verificationStatus: varchar("verification_status", { length: 50 }).notNull().default('pending'), // "pending", "verified", "rejected"
  agencyName: varchar("agency_name", { length: 255 }), // For regulatory officials
  position: varchar("position", { length: 100 }), // For regulatory officials
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const businessProfilesRelations = relations(businessProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [businessProfiles.userId],
    references: [users.id],
  }),
  applications: many(applications),
  sentMessages: many(messages, { relationName: 'sender' }),
  receivedMessages: many(messages, { relationName: 'receiver' }),
}));

export const insertBusinessProfileSchema = createInsertSchema(businessProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBusinessProfile = z.infer<typeof insertBusinessProfileSchema>;
export type BusinessProfile = typeof businessProfiles.$inferSelect;

// Permit Applications
export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessProfileId: varchar("business_profile_id").notNull().references(() => businessProfiles.id, { onDelete: 'cascade' }),
  applicationNumber: varchar("application_number", { length: 50 }).notNull().unique(),
  permitType: varchar("permit_type", { length: 100 }).notNull(), // "Import Permit", "Export Permit", "Business Registration", "Customs Declaration"
  status: varchar("status", { length: 50 }).notNull().default('pending'), // "pending", "under_review", "approved", "rejected", "more_info_needed"
  targetCountry: varchar("target_country", { length: 50 }).notNull(), // Country applying to trade with
  productDescription: text("product_description"),
  estimatedValue: integer("estimated_value"), // in cents/kobo
  currency: varchar("currency", { length: 10 }), // "SLL" or "NGN"
  purpose: text("purpose"),
  additionalNotes: text("additional_notes"),
  reviewerNotes: text("reviewer_notes"), // Notes from regulatory officials
  reviewerId: varchar("reviewer_id").references(() => businessProfiles.id),
  submittedAt: timestamp("submitted_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const applicationsRelations = relations(applications, ({ one, many }) => ({
  businessProfile: one(businessProfiles, {
    fields: [applications.businessProfileId],
    references: [businessProfiles.id],
  }),
  reviewer: one(businessProfiles, {
    fields: [applications.reviewerId],
    references: [businessProfiles.id],
  }),
  documents: many(documents),
  messages: many(messages),
  statusHistory: many(applicationStatusHistory),
}));

export const insertApplicationSchema = createInsertSchema(applications).omit({
  id: true,
  applicationNumber: true,
  createdAt: true,
  updatedAt: true,
  submittedAt: true,
  reviewedAt: true,
});

export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applications.$inferSelect;

// Application Status History (for timeline view)
export const applicationStatusHistory = pgTable("application_status_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").notNull().references(() => applications.id, { onDelete: 'cascade' }),
  status: varchar("status", { length: 50 }).notNull(),
  notes: text("notes"),
  changedBy: varchar("changed_by").references(() => businessProfiles.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const applicationStatusHistoryRelations = relations(applicationStatusHistory, ({ one }) => ({
  application: one(applications, {
    fields: [applicationStatusHistory.applicationId],
    references: [applications.id],
  }),
  changedByProfile: one(businessProfiles, {
    fields: [applicationStatusHistory.changedBy],
    references: [businessProfiles.id],
  }),
}));

export type ApplicationStatusHistory = typeof applicationStatusHistory.$inferSelect;

// Documents
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => applications.id, { onDelete: 'cascade' }),
  businessProfileId: varchar("business_profile_id").references(() => businessProfiles.id, { onDelete: 'cascade' }),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileSize: integer("file_size"), // in bytes
  fileType: varchar("file_type", { length: 50 }), // MIME type
  category: varchar("category", { length: 100 }).notNull(), // "Permit", "Certificate", "Customs", "Compliance", "Other"
  documentUrl: text("document_url").notNull(), // For now, we'll store base64 or file path
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const documentsRelations = relations(documents, ({ one }) => ({
  application: one(applications, {
    fields: [documents.applicationId],
    references: [applications.id],
  }),
  businessProfile: one(businessProfiles, {
    fields: [documents.businessProfileId],
    references: [businessProfiles.id],
  }),
  uploadedByUser: one(users, {
    fields: [documents.uploadedBy],
    references: [users.id],
  }),
}));

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

// Messages (Inter-agency communication)
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => applications.id, { onDelete: 'cascade' }),
  senderId: varchar("sender_id").notNull().references(() => businessProfiles.id, { onDelete: 'cascade' }),
  receiverId: varchar("receiver_id").notNull().references(() => businessProfiles.id, { onDelete: 'cascade' }),
  subject: varchar("subject", { length: 255 }),
  content: text("content").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messagesRelations = relations(messages, ({ one }) => ({
  application: one(applications, {
    fields: [messages.applicationId],
    references: [applications.id],
  }),
  sender: one(businessProfiles, {
    fields: [messages.senderId],
    references: [businessProfiles.id],
    relationName: 'sender',
  }),
  receiver: one(businessProfiles, {
    fields: [messages.receiverId],
    references: [businessProfiles.id],
    relationName: 'receiver',
  }),
}));

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Market Intelligence Data
export const marketIntelligence = pgTable("market_intelligence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: varchar("category", { length: 100 }).notNull(), // "Trade Statistics", "Regulations", "Tariffs", "Sector Opportunities"
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  content: text("content").notNull(),
  sourceCountry: varchar("source_country", { length: 50 }), // "Sierra Leone", "Nigeria", or "Both"
  tags: text("tags").array(), // Array of tags for filtering
  publishedDate: timestamp("published_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMarketIntelligenceSchema = createInsertSchema(marketIntelligence).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  publishedDate: true,
});

export type InsertMarketIntelligence = z.infer<typeof insertMarketIntelligenceSchema>;
export type MarketIntelligence = typeof marketIntelligence.$inferSelect;
