import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertUserPreferencesSchema, insertQuantumKeySchema, insertMessageSchema } from "@shared/schema";
import multer from "multer";
import sharp from "sharp";
import crypto from "crypto";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User preferences routes
  app.get('/api/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const preferences = await storage.getUserPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching preferences:", error);
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  app.post('/api/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app.get('/api/quantum-keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const keys = await storage.getUserQuantumKeys(userId);
      res.json(keys);
    } catch (error) {
      console.error("Error fetching quantum keys:", error);
      res.status(500).json({ message: "Failed to fetch quantum keys" });
    }
  });

  app.post('/api/quantum-keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Generate quantum key data (simulation) 
      const keyData = crypto.randomBytes(256).toString('base64'); // 2048-bit key
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      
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
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getUserMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get('/api/messages/conversation/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const otherUserId = req.params.userId;
      const messages = await storage.getConversation(currentUserId, otherUserId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Encrypt message content (simulation)
      const { content, recipientId, protocol = 'BB84' } = req.body;
      const encryptedContent = Buffer.from(content).toString('base64'); // Simple simulation
      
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
  app.post('/api/messages/image', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { recipientId, protocol = 'BB84' } = req.body;
      
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      // Process and encrypt image
      const processedImage = await sharp(req.file.buffer)
        .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();

      // Encrypt image data (simulation)
      const encryptedImageData = Buffer.from(processedImage).toString('base64');
      
      // Create message
      const message = await storage.createMessage({
        senderId: userId,
        recipientId,
        encryptedContent: `Image: ${req.file.originalname}`,
        protocol,
        messageType: 'image',
      });

      // Create file attachment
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
  app.get('/api/protocol-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getUserProtocolSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching protocol sessions:", error);
      res.status(500).json({ message: "Failed to fetch protocol sessions" });
    }
  });

  app.post('/api/protocol-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { responderId, protocol } = req.body;
      
      const session = await storage.createProtocolSession({
        initiatorId: userId,
        responderId,
        protocol,
        keyGenerationRate: 1200 + Math.floor(Math.random() * 800), // Simulate varying rates
        errorRate: (Math.random() * 0.1).toFixed(3) + '%', // Simulate low error rates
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
  app.get('/api/users', isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const users = await storage.getAllUsers();
      // Filter out current user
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
