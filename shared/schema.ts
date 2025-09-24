import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table for connect-pg-simple
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire", { withTimezone: true }).notNull(),
  },
  (table) => {
    return {
      expireIdx: index("IDX_session_expire").on(table.expire),
    };
  }
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  hashedPassword: text("hashed_password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Quantum protocol enum
export const quantumProtocolEnum = pgEnum('quantum_protocol', ['BB84', 'E91', 'SARG04']);

// User preferences for quantum protocols
export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  preferredProtocol: quantumProtocolEnum("preferred_protocol").default('BB84'),
  securityLevel: varchar("security_level").default('maximum'),
  keyGenerationRate: integer("key_generation_rate").default(1200),
  errorCorrectionEnabled: boolean("error_correction_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Quantum keys table
export const quantumKeys = pgTable("quantum_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  keyData: text("key_data").notNull(),
  protocol: quantumProtocolEnum("protocol").notNull(),
  status: varchar("status").default('active'), // active, expired, compromised
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages table
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  recipientId: varchar("recipient_id").references(() => users.id).notNull(),
  encryptedContent: text("encrypted_content").notNull(),
  messageType: varchar("message_type").default('text'), // text, image
  protocol: quantumProtocolEnum("protocol").notNull(),
  keyId: varchar("key_id").references(() => quantumKeys.id),
  isDecrypted: boolean("is_decrypted").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// File attachments for encrypted images
export const fileAttachments = pgTable("file_attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: varchar("message_id").references(() => messages.id).notNull(),
  filename: varchar("filename").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type").notNull(),
  encryptedData: text("encrypted_data").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Quantum protocol sessions for key distribution
export const protocolSessions = pgTable("protocol_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  initiatorId: varchar("initiator_id").references(() => users.id).notNull(),
  responderId: varchar("responder_id").references(() => users.id).notNull(),
  protocol: quantumProtocolEnum("protocol").notNull(),
  status: varchar("status").default('active'), // active, completed, failed
  keyGenerationRate: integer("key_generation_rate"),
  errorRate: varchar("error_rate"),
  sessionData: jsonb("session_data"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  preferences: one(userPreferences),
  sentMessages: many(messages, { relationName: "sender" }),
  receivedMessages: many(messages, { relationName: "recipient" }),
  quantumKeys: many(quantumKeys),
  initiatedSessions: many(protocolSessions, { relationName: "initiator" }),
  respondedSessions: many(protocolSessions, { relationName: "responder" }),
}));

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, {
    fields: [userPreferences.userId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: "sender",
  }),
  recipient: one(users, {
    fields: [messages.recipientId],
    references: [users.id],
    relationName: "recipient",
  }),
  quantumKey: one(quantumKeys, {
    fields: [messages.keyId],
    references: [quantumKeys.id],
  }),
  attachments: many(fileAttachments),
}));

export const quantumKeysRelations = relations(quantumKeys, ({ one, many }) => ({
  user: one(users, {
    fields: [quantumKeys.userId],
    references: [users.id],
  }),
  messages: many(messages),
}));

export const fileAttachmentsRelations = relations(fileAttachments, ({ one }) => ({
  message: one(messages, {
    fields: [fileAttachments.messageId],
    references: [messages.id],
  }),
}));

export const protocolSessionsRelations = relations(protocolSessions, ({ one }) => ({
  initiator: one(users, {
    fields: [protocolSessions.initiatorId],
    references: [users.id],
    relationName: "initiator",
  }),
  responder: one(users, {
    fields: [protocolSessions.responderId],
    references: [users.id],
    relationName: "responder",
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuantumKeySchema = createInsertSchema(quantumKeys).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertFileAttachmentSchema = createInsertSchema(fileAttachments).omit({
  id: true,
  createdAt: true,
});

export const insertProtocolSessionSchema = createInsertSchema(protocolSessions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type QuantumKey = typeof quantumKeys.$inferSelect;
export type InsertQuantumKey = z.infer<typeof insertQuantumKeySchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type FileAttachment = typeof fileAttachments.$inferSelect;
export type InsertFileAttachment = z.infer<typeof insertFileAttachmentSchema>;
export type ProtocolSession = typeof protocolSessions.$inferSelect;
export type InsertProtocolSession = z.infer<typeof insertProtocolSessionSchema>;