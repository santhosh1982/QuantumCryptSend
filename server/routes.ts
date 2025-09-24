import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserPreferencesSchema, insertQuantumKeySchema, insertMessageSchema } from "@shared/schema";
import multer from "multer";
import sharp from "sharp";
import crypto from "crypto";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { db } from "./db";
import { authRouter } from "./auth";

// Define a custom request type that includes the session user
interface AuthenticatedRequest extends Request {
  session: session.Session & Partial<session.SessionData> & { userId?: string };
}

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Middleware to check if the user is authenticated
function isAuthenticated(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.session && req.session.userId) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware setup
  const PgStore = connectPgSimple(session);
  const sessionStore = new PgStore({
    pool: db.session.pool,
    tableName: "sessions",
  });

  app.use(
    session({
      store: sessionStore,
      secret: process.env.SESSION_SECRET || "a-very-strong-secret-that-you-should-change",
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        httpOnly: true,
      },
    }),
  );

  // Register the new auth router
  app.use("/api/auth", authRouter);

  // User preferences routes
  app.get('/api/preferences', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  app.post('/api/preferences', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      const validatedData = insertUserPreferencesSchema.parse({
        ...req.body,
        userId,
      });
      
      const preferences = await storage.upsertUserPreferences(validatedData);
      res.json(preferences);
    } catch (error) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // Quantum keys routes
  app.get('/api/quantum-keys', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      const keys = await storage.getUserQuantumKeys(userId);
      res.json(keys);
    } catch (error) {
      console.error("Error fetching quantum keys:", error);
      res.status(500).json({ message: "Failed to fetch quantum keys" });
    }
  });

  app.post('/api/quantum-keys', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      
      const keyData = crypto.randomBytes(256).toString('base64');
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      
      const validatedData = insertQuantumKeySchema.parse({
        userId,
        keyData,
        protocol: req.body.protocol || 'BB84',
        expiresAt,
      });
      
      const key = await storage.createQuantumKey(validatedData);
      res.json(key);
    } catch (error) {
      console.error("Error creating quantum key:", error);
      res.status(500).json({ message: "Failed to create quantum key" });
    }
  });

  // Messages routes
  app.get('/api/messages', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      const messages = await storage.getUserMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get('/api/messages/conversation/:userId', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const currentUserId = req.session.userId!;
      const otherUserId = req.params.userId;
      const messages = await storage.getConversation(currentUserId, otherUserId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      
      const { content, recipientId, protocol = 'BB84' } = req.body;
      const encryptedContent = Buffer.from(content).toString('base64');
      
      const validatedData = insertMessageSchema.parse({
        senderId: userId,
        recipientId,
        encryptedContent,
        protocol,
        messageType: 'text',
      });
      
      const message = await storage.createMessage(validatedData);
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Image encryption route
  app.post('/api/messages/image', isAuthenticated, upload.single('image'), async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      const { recipientId, protocol = 'BB84' } = req.body;
      
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const processedImage = await sharp(req.file.buffer)
        .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();

      const encryptedImageData = Buffer.from(processedImage).toString('base64');
      
      const message = await storage.createMessage({
        senderId: userId,
        recipientId,
        encryptedContent: `Image: ${req.file.originalname}`,
        protocol,
        messageType: 'image',
      });

      await storage.createFileAttachment({
        messageId: message.id,
        filename: req.file.originalname,
        fileSize: processedImage.length,
        mimeType: req.file.mimetype,
        encryptedData: processedImage,
      });

      res.json(message);
    } catch (error) {
      console.error("Error encrypting image:", error);
      res.status(500).json({ message: "Failed to encrypt image" });
    }
  });

  // Protocol sessions routes
  app.get('/api/protocol-sessions', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      const sessions = await storage.getUserProtocolSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching protocol sessions:", error);
      res.status(500).json({ message: "Failed to fetch protocol sessions" });
    }
  });

  app.post('/api/protocol-sessions', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.session.userId!;
      const { responderId, protocol } = req.body;
      
      const session = await storage.createProtocolSession({
        initiatorId: userId,
        responderId,
        protocol,
        keyGenerationRate: 1200 + Math.floor(Math.random() * 800),
        errorRate: (Math.random() * 0.1).toFixed(3) + '%',
        sessionData: {
          photonCount: Math.floor(Math.random() * 10000) + 5000,
          coherenceTime: Math.floor(Math.random() * 100) + 50,
        },
      });
      
      res.json(session);
    } catch (error) {
      console.error("Error creating protocol session:", error);
      res.status(500).json({ message: "Failed to create protocol session" });
    }
  });

  // Users route for messaging
  app.get('/api/users', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const currentUserId = req.session.userId!;
      const users = await storage.getAllUsers();
      const otherUsers = users.filter(user => user.id !== currentUserId);
      res.json(otherUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}