import {
  users,
  userPreferences,
  quantumKeys,
  messages,
  fileAttachments,
  protocolSessions,
  type User,
  type UpsertUser,
  type UserPreferences,
  type InsertUserPreferences,
  type QuantumKey,
  type InsertQuantumKey,
  type Message,
  type InsertMessage,
  type FileAttachment,
  type InsertFileAttachment,
  type ProtocolSession,
  type InsertProtocolSession,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  upsertUserPreferences(prefs: InsertUserPreferences): Promise<UserPreferences>;
  
  // Quantum keys
  createQuantumKey(key: InsertQuantumKey): Promise<QuantumKey>;
  getUserQuantumKeys(userId: string): Promise<QuantumKey[]>;
  getQuantumKey(id: string): Promise<QuantumKey | undefined>;
  
  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getUserMessages(userId: string): Promise<Message[]>;
  getConversation(userId1: string, userId2: string): Promise<Message[]>;
  
  // File attachments
  createFileAttachment(attachment: InsertFileAttachment): Promise<FileAttachment>;
  getMessageAttachments(messageId: string): Promise<FileAttachment[]>;
  
  // Protocol sessions
  createProtocolSession(session: InsertProtocolSession): Promise<ProtocolSession>;
  getUserProtocolSessions(userId: string): Promise<ProtocolSession[]>;
  updateProtocolSession(id: string, updates: Partial<ProtocolSession>): Promise<ProtocolSession>;
  
  // Get all users for messaging
  getAllUsers(): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // User preferences
  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [prefs] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId));
    return prefs;
  }

  async upsertUserPreferences(prefs: InsertUserPreferences): Promise<UserPreferences> {
    const [result] = await db
      .insert(userPreferences)
      .values(prefs)
      .onConflictDoUpdate({
        target: userPreferences.userId,
        set: {
          ...prefs,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  // Quantum keys
  async createQuantumKey(key: InsertQuantumKey): Promise<QuantumKey> {
    const [result] = await db.insert(quantumKeys).values(key).returning();
    return result;
  }

  async getUserQuantumKeys(userId: string): Promise<QuantumKey[]> {
    return await db
      .select()
      .from(quantumKeys)
      .where(eq(quantumKeys.userId, userId))
      .orderBy(desc(quantumKeys.createdAt));
  }

  async getQuantumKey(id: string): Promise<QuantumKey | undefined> {
    const [key] = await db.select().from(quantumKeys).where(eq(quantumKeys.id, id));
    return key;
  }

  // Messages
  async createMessage(message: InsertMessage): Promise<Message> {
    const [result] = await db.insert(messages).values(message).returning();
    return result;
  }

  async getUserMessages(userId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(or(eq(messages.senderId, userId), eq(messages.recipientId, userId)))
      .orderBy(desc(messages.createdAt));
  }

  async getConversation(userId1: string, userId2: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId1), eq(messages.recipientId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.recipientId, userId1))
        )
      )
      .orderBy(desc(messages.createdAt));
  }

  // File attachments
  async createFileAttachment(attachment: InsertFileAttachment): Promise<FileAttachment> {
    const [result] = await db.insert(fileAttachments).values(attachment).returning();
    return result;
  }

  async getMessageAttachments(messageId: string): Promise<FileAttachment[]> {
    return await db
      .select()
      .from(fileAttachments)
      .where(eq(fileAttachments.messageId, messageId));
  }

  // Protocol sessions
  async createProtocolSession(session: InsertProtocolSession): Promise<ProtocolSession> {
    const [result] = await db.insert(protocolSessions).values(session).returning();
    return result;
  }

  async getUserProtocolSessions(userId: string): Promise<ProtocolSession[]> {
    return await db
      .select()
      .from(protocolSessions)
      .where(
        or(
          eq(protocolSessions.initiatorId, userId),
          eq(protocolSessions.responderId, userId)
        )
      )
      .orderBy(desc(protocolSessions.createdAt));
  }

  async updateProtocolSession(id: string, updates: Partial<ProtocolSession>): Promise<ProtocolSession> {
    const [result] = await db
      .update(protocolSessions)
      .set(updates)
      .where(eq(protocolSessions.id, id))
      .returning();
    return result;
  }

  // Get all users for messaging
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.firstName, users.lastName);
  }
}

export const storage = new DatabaseStorage();
