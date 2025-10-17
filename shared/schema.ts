import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vendor profiles table
export const vendorProfiles = pgTable("vendor_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: 'cascade' }), // Made optional for data ingestion
  companyName: text("company_name").notNull(),
  
  // Tax/Business Identifiers
  taxId: text("tax_id").notNull().unique(), // Primary tax ID (can be US EIN or Canadian BN)
  businessNumber: text("business_number"), // Canadian Business Number (9 digits)
  gstHstNumber: text("gst_hst_number"), // Canadian GST/HST registration number
  
  // Address Information
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(), // Can be US state or Canadian province
  zipCode: text("zip_code").notNull(), // Can be US ZIP or Canadian postal code
  country: text("country").notNull().default('CA'), // Country code (CA for Canada, US for United States)
  
  // Contact Information
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  website: text("website"),
  
  // Business Information
  legalStructure: varchar("legal_structure", { length: 50 }), // Corporation, Partnership, etc.
  industryCode: varchar("industry_code", { length: 10 }), // NAICS code
  industryDescription: text("industry_description"),
  
  // Banking Information (encrypted)
  bankName: text("bank_name"),
  accountNumberEncrypted: text("account_number_encrypted"),
  routingNumberEncrypted: text("routing_number_encrypted"), // US routing or Canadian transit number
  
  // Status and Metadata
  verificationStatus: varchar("verification_status", { length: 20 }).notNull().default('unverified'),
  dataSource: text("data_source").default('manual'), // manual, government_registry, api_import, etc.
  isActive: boolean("is_active").notNull().default(true),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Audit log table (immutable)
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorProfileId: varchar("vendor_profile_id").notNull().references(() => vendorProfiles.id, { onDelete: 'cascade' }),
  action: text("action").notNull(),
  actorId: varchar("actor_id").notNull(),
  actorName: text("actor_name").notNull(),
  fieldChanged: text("field_changed"),
  oldValue: text("old_value"),
  newValue: text("new_value"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  immutable: boolean("immutable").notNull().default(true),
});

// Access log table
export const accessLogs = pgTable("access_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorProfileId: varchar("vendor_profile_id").notNull().references(() => vendorProfiles.id, { onDelete: 'cascade' }),
  accessorId: varchar("accessor_id").notNull(),
  accessorName: text("accessor_name").notNull(),
  accessorCompany: text("accessor_company").notNull(),
  action: text("action").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Data provenance table
export const dataProvenance = pgTable("data_provenance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorProfileId: varchar("vendor_profile_id").notNull().references(() => vendorProfiles.id, { onDelete: 'cascade' }),
  fieldName: text("field_name").notNull(),
  source: text("source").notNull(),
  method: text("method").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

// Vendor claim tokens for secure profile claiming
export const claimTokens = pgTable("claim_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorProfileId: varchar("vendor_profile_id").notNull().references(() => vendorProfiles.id, { onDelete: 'cascade' }),
  token: varchar("token").notNull().unique(),
  email: text("email").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  claimedAt: timestamp("claimed_at"),
  claimedByUserId: varchar("claimed_by_user_id").references(() => users.id),
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(3),
  createdAt: timestamp("created_at").defaultNow(),
});

// Vendor verification requests and status tracking
export const verificationRequests = pgTable("verification_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorProfileId: varchar("vendor_profile_id").notNull().references(() => vendorProfiles.id, { onDelete: 'cascade' }),
  requestType: varchar("request_type", { length: 50 }).notNull(), // email, phone, address, tax_id, etc.
  status: varchar("status", { length: 20 }).notNull().default('pending'), // pending, in_progress, verified, failed
  verificationMethod: varchar("verification_method", { length: 50 }), // email_token, sms_code, ai_agent, manual_review
  verificationData: jsonb("verification_data"), // Flexible storage for verification details
  verifiedAt: timestamp("verified_at"),
  failureReason: text("failure_reason"),
  retryCount: integer("retry_count").notNull().default(0),
  maxRetries: integer("max_retries").notNull().default(3),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  vendorProfile: one(vendorProfiles, {
    fields: [users.id],
    references: [vendorProfiles.userId],
  }),
}));

export const vendorProfilesRelations = relations(vendorProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [vendorProfiles.userId],
    references: [users.id],
  }),
  auditLogs: many(auditLogs),
  accessLogs: many(accessLogs),
  provenance: many(dataProvenance),
  claimTokens: many(claimTokens),
  verificationRequests: many(verificationRequests),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  vendorProfile: one(vendorProfiles, {
    fields: [auditLogs.vendorProfileId],
    references: [vendorProfiles.id],
  }),
}));

export const accessLogsRelations = relations(accessLogs, ({ one }) => ({
  vendorProfile: one(vendorProfiles, {
    fields: [accessLogs.vendorProfileId],
    references: [vendorProfiles.id],
  }),
}));

export const dataProvenanceRelations = relations(dataProvenance, ({ one }) => ({
  vendorProfile: one(vendorProfiles, {
    fields: [dataProvenance.vendorProfileId],
    references: [vendorProfiles.id],
  }),
}));

export const claimTokensRelations = relations(claimTokens, ({ one }) => ({
  vendorProfile: one(vendorProfiles, {
    fields: [claimTokens.vendorProfileId],
    references: [vendorProfiles.id],
  }),
  claimedByUser: one(users, {
    fields: [claimTokens.claimedByUserId],
    references: [users.id],
  }),
}));

export const verificationRequestsRelations = relations(verificationRequests, ({ one }) => ({
  vendorProfile: one(vendorProfiles, {
    fields: [verificationRequests.vendorProfileId],
    references: [vendorProfiles.id],
  }),
}));

// Zod schemas
export const insertVendorProfileSchema = createInsertSchema(vendorProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  verificationStatus: true,
  dataSource: true,
}).extend({
  // Custom validation for Canadian postal codes and business numbers
  zipCode: z.string().refine((val) => {
    // Accept both US ZIP (12345 or 12345-6789) and Canadian postal code (A1A 1A1)
    const usZip = /^\d{5}(-\d{4})?$/;
    const canadianPostal = /^[A-Za-z]\d[A-Za-z] \d[A-Za-z]\d$/;
    return usZip.test(val) || canadianPostal.test(val);
  }, "Invalid postal/ZIP code format"),
  businessNumber: z.string().optional().refine((val) => {
    // Canadian Business Number should be 9 digits
    return !val || /^\d{9}$/.test(val);
  }, "Business Number must be 9 digits"),
  country: z.enum(['CA', 'US']).default('CA'),
});

export const updateVendorProfileSchema = insertVendorProfileSchema.omit({ userId: true }).partial();

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  timestamp: true,
});

export const insertAccessLogSchema = createInsertSchema(accessLogs).omit({
  id: true,
  timestamp: true,
});

export const insertDataProvenanceSchema = createInsertSchema(dataProvenance).omit({
  id: true,
  timestamp: true,
});

export const insertClaimTokenSchema = createInsertSchema(claimTokens).omit({
  id: true,
  createdAt: true,
});

export const insertVerificationRequestSchema = createInsertSchema(verificationRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type VendorProfile = typeof vendorProfiles.$inferSelect;
export type InsertVendorProfile = z.infer<typeof insertVendorProfileSchema>;
export type UpdateVendorProfile = z.infer<typeof updateVendorProfileSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AccessLog = typeof accessLogs.$inferSelect;
export type InsertAccessLog = z.infer<typeof insertAccessLogSchema>;
export type DataProvenance = typeof dataProvenance.$inferSelect;
export type InsertDataProvenance = z.infer<typeof insertDataProvenanceSchema>;
export type ClaimToken = typeof claimTokens.$inferSelect;
export type InsertClaimToken = z.infer<typeof insertClaimTokenSchema>;
export type VerificationRequest = typeof verificationRequests.$inferSelect;
export type InsertVerificationRequest = z.infer<typeof insertVerificationRequestSchema>;
