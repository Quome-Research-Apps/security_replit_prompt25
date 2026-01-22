import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import MemoryStore from "memorystore";
import { storage } from "./storage";
import { insertUserSchema, insertPostSchema, insertCompanySchema, insertJobSchema } from "@shared/schema";

const SessionStore = MemoryStore(session);

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session middleware
  app.use(
    session({
      store: new SessionStore({ checkPeriod: 86400000 }),
      secret: process.env.SESSION_SECRET || "proconnect-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 },
    })
  );

  // Auth routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existing = await storage.getUserByUsernameWithPassword(data.username);
      if (existing) {
        return res.status(400).json({ error: "Username already taken" });
      }

      const user = await storage.createUser(data);
      req.session.userId = user.id;
      res.json(user);
    } catch (error) {
      res.status(400).json({ error: "Invalid registration data" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      const userWithPassword = await storage.getUserByUsernameWithPassword(username);
      
      if (!userWithPassword || userWithPassword.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.userId = userWithPassword.id;
      // Return sanitized user (without password)
      const user = await storage.getUser(userWithPassword.id);
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  // User routes
  app.get("/api/users/suggestions", async (req: Request, res: Response) => {
    const users = await storage.getSuggestedUsers(req.session.userId);
    res.json(users);
  });

  app.get("/api/users/search", async (req: Request, res: Response) => {
    const query = req.query.q as string || "";
    const users = await storage.searchUsers(query);
    res.json(users);
  });

  app.get("/api/users/:id", async (req: Request, res: Response) => {
    const user = await storage.getUserWithDetails(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  app.patch("/api/users/:id", async (req: Request, res: Response) => {
    if (req.session.userId !== req.params.id) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const user = await storage.updateUser(req.params.id, req.body);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  app.get("/api/users/:id/posts", async (req: Request, res: Response) => {
    const posts = await storage.getUserPosts(req.params.id);
    res.json(posts);
  });

  // Work Experience routes
  app.post("/api/experience", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const exp = await storage.addWorkExperience({ ...req.body, userId: req.session.userId });
    res.json(exp);
  });

  app.patch("/api/experience/:id", async (req: Request, res: Response) => {
    const exp = await storage.updateWorkExperience(req.params.id, req.body);
    if (!exp) {
      return res.status(404).json({ error: "Experience not found" });
    }
    res.json(exp);
  });

  app.delete("/api/experience/:id", async (req: Request, res: Response) => {
    await storage.deleteWorkExperience(req.params.id);
    res.json({ success: true });
  });

  // Education routes
  app.post("/api/education", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const edu = await storage.addEducation({ ...req.body, userId: req.session.userId });
    res.json(edu);
  });

  app.patch("/api/education/:id", async (req: Request, res: Response) => {
    const edu = await storage.updateEducation(req.params.id, req.body);
    if (!edu) {
      return res.status(404).json({ error: "Education not found" });
    }
    res.json(edu);
  });

  app.delete("/api/education/:id", async (req: Request, res: Response) => {
    await storage.deleteEducation(req.params.id);
    res.json({ success: true });
  });

  // Skills routes
  app.post("/api/skills", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const skill = await storage.addSkill({ ...req.body, userId: req.body.userId || req.session.userId });
    res.json(skill);
  });

  app.delete("/api/skills/:id", async (req: Request, res: Response) => {
    await storage.deleteSkill(req.params.id);
    res.json({ success: true });
  });

  app.post("/api/skills/:id/endorse", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    await storage.endorseSkill(req.params.id, req.session.userId);
    res.json({ success: true });
  });

  // Connections routes
  app.get("/api/connections/pending", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const data = await storage.getPendingConnections(req.session.userId);
    res.json(data);
  });

  app.get("/api/connections/:userId", async (req: Request, res: Response) => {
    const data = await storage.getConnections(req.params.userId);
    res.json(data);
  });

  app.post("/api/connections", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const { receiverId } = req.body;
    const connection = await storage.sendConnectionRequest(req.session.userId, receiverId);
    res.json(connection);
  });

  app.post("/api/connections/:id/accept", async (req: Request, res: Response) => {
    const connection = await storage.acceptConnection(req.params.id);
    if (!connection) {
      return res.status(404).json({ error: "Connection not found" });
    }
    res.json(connection);
  });

  app.post("/api/connections/:id/decline", async (req: Request, res: Response) => {
    await storage.declineConnection(req.params.id);
    res.json({ success: true });
  });

  // Companies routes
  app.get("/api/companies", async (req: Request, res: Response) => {
    const companies = await storage.getCompanies();
    res.json(companies);
  });

  app.get("/api/companies/search", async (req: Request, res: Response) => {
    const query = req.query.q as string || "";
    const companies = await storage.searchCompanies(query);
    res.json(companies);
  });

  app.get("/api/companies/:id", async (req: Request, res: Response) => {
    const company = await storage.getCompany(req.params.id);
    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }
    res.json(company);
  });

  app.post("/api/companies", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const data = insertCompanySchema.parse({ ...req.body, founderId: req.session.userId });
      const company = await storage.createCompany(data);
      res.json(company);
    } catch (error) {
      res.status(400).json({ error: "Invalid company data" });
    }
  });

  // Jobs routes
  app.get("/api/jobs", async (req: Request, res: Response) => {
    const filters = {
      location: req.query.location as string,
      type: req.query.type as string,
      experienceLevel: req.query.experienceLevel as string,
    };
    const jobs = await storage.getJobs(filters);
    res.json(jobs);
  });

  app.get("/api/jobs/search", async (req: Request, res: Response) => {
    const query = req.query.q as string || "";
    const jobs = await storage.searchJobs(query);
    res.json(jobs);
  });

  app.get("/api/jobs/:id", async (req: Request, res: Response) => {
    const job = await storage.getJob(req.params.id);
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    res.json(job);
  });

  app.post("/api/jobs", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const data = insertJobSchema.parse(req.body);
      const job = await storage.createJob(data);
      res.json(job);
    } catch (error) {
      res.status(400).json({ error: "Invalid job data" });
    }
  });

  app.post("/api/jobs/:id/apply", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const application = await storage.applyToJob(
      req.params.id,
      req.session.userId,
      req.body.coverLetter
    );
    res.json(application);
  });

  app.get("/api/applications", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const applications = await storage.getUserApplications(req.session.userId);
    res.json(applications);
  });

  // Posts routes
  app.get("/api/feed", async (req: Request, res: Response) => {
    const posts = await storage.getFeed(req.session.userId);
    res.json(posts);
  });

  app.post("/api/posts", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    try {
      const post = await storage.createPost({
        ...req.body,
        authorId: req.session.userId,
        postedDate: new Date().toISOString(),
      });
      res.json(post);
    } catch (error) {
      res.status(400).json({ error: "Invalid post data" });
    }
  });

  app.post("/api/posts/:id/like", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    await storage.likePost(req.params.id, req.session.userId);
    res.json({ success: true });
  });

  app.delete("/api/posts/:id/like", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    await storage.unlikePost(req.params.id, req.session.userId);
    res.json({ success: true });
  });

  // Global search
  app.get("/api/search", async (req: Request, res: Response) => {
    const query = req.query.q as string || "";
    if (!query) {
      return res.json({ users: [], companies: [], jobs: [] });
    }
    const results = await storage.globalSearch(query);
    res.json(results);
  });

  return httpServer;
}
