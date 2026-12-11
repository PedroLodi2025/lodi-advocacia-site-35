import express, { type Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import MemoryStore from "memorystore";
import multer from "multer";
import path from "path";
import fs from "fs";
import sharp from "sharp";
import { storage } from "./storage";
import { insertUserSchema, insertArticleSchema, type User } from "@shared/schema";
import { z } from "zod";
import { fromError } from "zod-validation-error";

// Simple in-memory token store for authentication
const authenticatedUsers = new Map<string, User>();

// Generate a simple token
const generateToken = (): string => {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
};

// Extend session data
declare module "express-session" {
  interface SessionData {
    user?: User;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup file upload directory
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Function to resize and optimize images to 400x200 with proper aspect ratio
  const processImage = async (filePath: string): Promise<void> => {
    try {
      await sharp(filePath)
        .resize(400, 200, {
          fit: 'inside', // Preserve aspect ratio, fit within bounds
          withoutEnlargement: true, // Don't enlarge smaller images
          background: { r: 255, g: 255, b: 255, alpha: 1 } // White background for transparency
        })
        .jpeg({ quality: 85 }) // Convert to JPEG with good quality
        .toFile(filePath + '.processed');
      
      // Replace original with processed image
      fs.unlinkSync(filePath);
      fs.renameSync(filePath + '.processed', filePath);
    } catch (error) {
      console.error('Error processing image:', error);
      // If processing fails, keep the original image
    }
  };

  // Setup JSON parsing middleware BEFORE session but after multer routes
  // Note: We'll apply express.json() selectively to avoid conflicts with multipart uploads

  // Configure multer for file uploads with enhanced error handling
  const upload = multer({
    storage: multer.diskStorage({
      destination: uploadsDir,
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'article-' + uniqueSuffix + path.extname(file.originalname));
      }
    }),
    fileFilter: (req, file, cb) => {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        const error = new Error('Apenas arquivos de imagem são permitidos');
        cb(error);
      }
    },
    limits: {
      fileSize: 10 * 1024 * 1024 // 10MB limit
    }
  });

  // Session configuration using environment variable or fallback for development
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-session-secret-change-in-production',
    resave: true,
    saveUninitialized: true,
    cookie: {
      secure: false,
      httpOnly: false, // Temporarily disable for debugging
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: false // Disable for debugging
    },
    name: 'connect.sid' // Use default session name
  }));

  // Add JSON parsing middleware for specific routes that need it
  app.use('/api/auth', express.json());
  app.use('/api/users', express.json());
  
  // For articles routes (both POST and PUT)
  app.use('/api/articles', (req: Request, res: Response, next: any) => {
    const contentType = req.headers['content-type'];
    if (req.method === 'POST' && (!contentType || !contentType.includes('multipart/form-data'))) {
      // Apply JSON parsing for POST requests that are not multipart
      express.json()(req, res, next);
    } else if (req.method === 'PUT') {
      // Apply JSON parsing for PUT requests
      express.json()(req, res, next);
    } else {
      next();
    }
  });

  // Auth middleware using token-based authentication
  const requireAuth = (req: Request, res: Response, next: any) => {
    // Try session first (for compatibility)
    if (req.session.user) {
      console.log('Auth via session successful for:', req.session.user.email);
      return next();
    }
    
    // Try token-based auth
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    
    console.log('Auth check - Authorization header:', authHeader);
    console.log('Auth check - Token exists:', token ? 'YES' : 'NO');
    
    if (token && authenticatedUsers.has(token)) {
      const user = authenticatedUsers.get(token)!;
      console.log('Auth via token successful for:', user.email);
      req.session.user = user; // Also set in session for compatibility
      return next();
    }
    
    console.log('Authentication failed - no valid session or token');
    return res.status(401).json({ error: "Authentication required" });
  };

  // Auth routes
  app.post("/api/auth/signin", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      
      console.log(`Login attempt for email: ${email}`);
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      // First check if user exists
      const existingUser = await storage.getUserByEmail(email);
      console.log(`User found: ${existingUser ? 'Yes' : 'No'}`);
      
      const user = await storage.authenticateUser(email, password);
      console.log(`Authentication result: ${user ? 'Success' : 'Failed'}`);
      
      if (!user) {
        return res.status(401).json({ error: "Área Exclusiva para Administradores do Sistema" });
      }

      // Generate token for this user
      const token = generateToken();
      authenticatedUsers.set(token, user);
      
      // Also set in session for compatibility
      req.session.user = user;
      
      console.log('User authenticated - Email:', user.email);
      console.log('Generated token:', token);
      
      // Force session save and return both session and token
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
        }
        
        res.json({ 
          user: { id: user.id, email: user.email, username: user.username, role: user.role },
          token: token
        });
      });
    } catch (error) {
      console.error("Authentication error:", error);
      res.status(500).json({ error: "Authentication failed" });
    }
  });

  // Signup route disabled - admin-only access
  app.post("/api/auth/signup", (req: Request, res: Response) => {
    res.status(403).json({ error: "Área Exclusiva para Administradores do Sistema" });
  });

  app.post("/api/auth/signout", (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.json({ message: "Signed out successfully" });
    });
  });

  app.get("/api/auth/me", (req: Request, res: Response) => {
    if (req.session.user) {
      const { password, ...userWithoutPassword } = req.session.user;
      res.json({ user: userWithoutPassword });
    } else {
      res.status(401).json({ error: "Not authenticated" });
    }
  });

  // Article routes
  app.get("/api/articles", async (req: Request, res: Response) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const articles = await storage.getArticles(limit);
      res.json(articles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch articles" });
    }
  });

  app.get("/api/articles/:id", async (req: Request, res: Response) => {
    try {
      const article = await storage.getArticleById(req.params.id);
      if (!article) {
        return res.status(404).json({ error: "Article not found" });
      }
      res.json(article);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch article" });
    }
  });

  app.post("/api/articles", requireAuth, async (req: Request, res: Response) => {
    try {
      console.log('Request body:', req.body);
      console.log('Content-Type:', req.headers['content-type']);

      // Handle both multipart and JSON requests
      const contentType = req.headers['content-type'];
      
      if (contentType && contentType.includes('multipart/form-data')) {
        // Handle file upload with multer
        upload.single('image')(req, res, async (err) => {
          if (err) {
            console.error('Upload error:', err);
            return res.status(400).json({ error: 'Erro no upload da imagem' });
          }
          
          await handleArticleCreation(req, res, req.file);
        });
      } else {
        // Handle JSON request
        await handleArticleCreation(req, res, null);
      }
    } catch (error) {
      console.error('Article creation error:', error);
      res.status(500).json({ error: "Falha ao criar artigo" });
    }
  });

  // Helper function to handle article creation
  const handleArticleCreation = async (req: Request, res: Response, file: any) => {
    try {
      // Validate required fields
      if (!req.body.title || !req.body.description || !req.body.category) {
        return res.status(400).json({ error: 'Título, descrição e categoria são obrigatórios' });
      }

      // Process image if uploaded
      let imageUrl = null;
      if (file) {
        await processImage(file.path);
        imageUrl = `/uploads/${file.filename}`;
        console.log('Image processed and resized to 400x200:', file.filename);
      } else if (req.body.image_url && req.body.image_url.trim()) {
        // Use provided image URL
        imageUrl = req.body.image_url.trim();
      }

      const articleData = {
        title: req.body.title.trim(),
        description: req.body.description.trim(),
        category: req.body.category,
        button_text: req.body.button_text?.trim() || 'Saiba mais',
        url: req.body.url?.trim() || '',
        user_id: req.session.user!.id,
        image_url: imageUrl
      };

      const validatedData = insertArticleSchema.parse(articleData);
      
      const article = await storage.createArticle(validatedData);
      res.status(201).json(article);
    } catch (error) {
      console.error('Article creation error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      res.status(500).json({ error: "Falha ao criar artigo" });
    }
  };

  app.put("/api/articles/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const updateData = insertArticleSchema.partial().parse(req.body);
      const article = await storage.updateArticle(req.params.id, updateData);
      
      if (!article) {
        return res.status(404).json({ error: "Article not found" });
      }
      
      res.json(article);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      res.status(500).json({ error: "Failed to update article" });
    }
  });

  app.delete("/api/articles/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const success = await storage.deleteArticle(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Article not found" });
      }
      res.json({ message: "Article deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete article" });
    }
  });

  // Users/profiles route for admin
  app.get("/api/users", requireAuth, async (req: Request, res: Response) => {
    try {
      // This is a simplified implementation - in a real app you'd want pagination
      // For now, just return empty array since we don't have a way to list all users
      res.json([]);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
