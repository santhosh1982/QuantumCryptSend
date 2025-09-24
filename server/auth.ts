import { Router, Request } from "express";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import session from "express-session";
import { z } from "zod";

// Schema for validating the registration request body
const registerBodySchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters long"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

// Define a custom request type that includes the session user
interface AuthenticatedRequest extends Request {
  session: session.Session & Partial<session.SessionData> & { userId?: string };
}

const authRouter = Router();

// User registration
authRouter.post("/register", async (req, res, next) => {
  try {
    const validation = registerBodySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ message: "Invalid input", issues: validation.error.issues });
    }

    const { username, email, password } = validation.data;

    const existingUser = await db.query.users.findFirst({
      where: eq(users.username, username),
    });

    if (existingUser) {
      return res.status(409).json({ message: "Username already taken" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await db.insert(users).values({ username, email, hashedPassword }).returning({ id: users.id, username: users.username });

    res.status(201).json(newUser[0]);
  } catch (error) {
    next(error);
  }
});

// User login
authRouter.post("/login", async (req: AuthenticatedRequest, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.username, username),
    });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const passwordMatch = await bcrypt.compare(password, user.hashedPassword);

    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    req.session.userId = user.id;

    res.status(200).json({ id: user.id, username: user.username });
  } catch (error) {
    next(error);
  }
});

// User logout
authRouter.post("/logout", (req: AuthenticatedRequest, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Failed to log out" });
    }
    res.status(200).json({ message: "Logged out successfully" });
  });
});

// Get current user
authRouter.get("/me", async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, req.session.userId),
      columns: {
        id: true,
        username: true,
        email: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
});

export { authRouter };
