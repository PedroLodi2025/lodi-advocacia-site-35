import { db } from "./db";
import { users, articles, type User, type Article, type InsertUser, type InsertArticle } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  authenticateUser(email: string, password: string): Promise<User | null>;
  
  // Article methods
  getArticles(limit?: number): Promise<Article[]>;
  getArticleById(id: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article | undefined>;
  deleteArticle(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 12);
    const result = await db.insert(users).values({
      ...insertUser,
      password: hashedPassword,
      role: insertUser.role || "user"
    }).returning();
    return result[0];
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user) return null;
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    return isValidPassword ? user : null;
  }

  async getArticles(limit?: number): Promise<Article[]> {
    const query = db.select().from(articles).orderBy(desc(articles.created_at));
    if (limit) {
      return await query.limit(limit);
    }
    return await query;
  }

  async getArticleById(id: string): Promise<Article | undefined> {
    const result = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    return result[0];
  }

  async createArticle(insertArticle: InsertArticle): Promise<Article> {
    const result = await db.insert(articles).values({
      ...insertArticle,
      date: insertArticle.date || new Date().toISOString().split('T')[0],
      button_text: insertArticle.button_text || "Saiba mais",
      url: insertArticle.url || null,
      image_url: insertArticle.image_url || null,
    }).returning();
    return result[0];
  }

  async updateArticle(id: string, updateData: Partial<InsertArticle>): Promise<Article | undefined> {
    const result = await db.update(articles)
      .set({ ...updateData, updated_at: new Date() })
      .where(eq(articles.id, id))
      .returning();
    return result[0];
  }

  async deleteArticle(id: string): Promise<boolean> {
    const result = await db.delete(articles).where(eq(articles.id, id)).returning();
    return result.length > 0;
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private articles: Map<string, Article> = new Map();

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 12);
    const user: User = { 
      ...insertUser, 
      password: hashedPassword,
      role: insertUser.role || "user",
      id: crypto.randomUUID(),
      created_at: new Date()
    };
    this.users.set(user.id, user);
    return user;
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user) return null;
    
    const isValidPassword = await bcrypt.compare(password, user.password);
    return isValidPassword ? user : null;
  }

  async getArticles(limit?: number): Promise<Article[]> {
    const allArticles = Array.from(this.articles.values())
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return limit ? allArticles.slice(0, limit) : allArticles;
  }

  async getArticleById(id: string): Promise<Article | undefined> {
    return this.articles.get(id);
  }

  async createArticle(insertArticle: InsertArticle): Promise<Article> {
    const article: Article = {
      ...insertArticle,
      date: insertArticle.date || new Date().toISOString().split('T')[0],
      button_text: insertArticle.button_text || "Saiba mais",
      url: insertArticle.url || null,
      image_url: insertArticle.image_url || null,
      id: crypto.randomUUID(),
      created_at: new Date(),
      updated_at: new Date(),
    };
    this.articles.set(article.id, article);
    return article;
  }

  async updateArticle(id: string, updateData: Partial<InsertArticle>): Promise<Article | undefined> {
    const existing = this.articles.get(id);
    if (!existing) return undefined;
    
    const updated: Article = { 
      ...existing, 
      ...updateData, 
      updated_at: new Date() 
    };
    this.articles.set(id, updated);
    return updated;
  }

  async deleteArticle(id: string): Promise<boolean> {
    return this.articles.delete(id);
  }
}

// Initialize storage with PostgreSQL database
export const storage = new DatabaseStorage();

// Create default admin user for the system only if explicitly configured via environment
(async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "pedro.lodi.adv@gmail.com";
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      return; // Do not auto-seed admin without explicit environment variable
    }
    const existingAdmin = await storage.getUserByEmail(adminEmail);
    if (!existingAdmin) {
      const newAdmin = await storage.createUser({
        email: adminEmail,
        password: adminPassword,
        username: "Pedro Lodi",
        role: "admin"
      });
      console.log(`✓ Admin user initialized for ${newAdmin.email}`);
    }
  } catch (error) {
    console.error("Error checking admin user:", error);
  }
})();
