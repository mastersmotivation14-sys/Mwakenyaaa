import {
  users,
  questions,
  usageTracking,
  type User,
  type UpsertUser,
  type Question,
  type InsertQuestion,
  type UsageTracking,
  type InsertUsageTracking,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User>;
  updateUserSubscription(userId: string, isPremium: boolean, subscriptionType: string | null, expiresAt: Date | null): Promise<User>;
  
  // Question operations
  createQuestion(userId: string, question: InsertQuestion): Promise<Question>;
  updateQuestion(id: string, updates: Partial<Question>): Promise<Question>;
  getQuestion(id: string): Promise<Question | undefined>;
  getUserQuestions(userId: string, limit?: number): Promise<Question[]>;
  
  // Usage tracking operations
  getTodayUsage(userId: string): Promise<UsageTracking | undefined>;
  updateUsage(userId: string, questionsUsed: number): Promise<UsageTracking>;
  canUserAskQuestion(userId: string): Promise<{ canAsk: boolean; questionsRemaining: number }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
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

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId,
        stripeSubscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserSubscription(userId: string, isPremium: boolean, subscriptionType: string | null, expiresAt: Date | null): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        isPremium,
        subscriptionType,
        subscriptionExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Question operations
  async createQuestion(userId: string, question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db
      .insert(questions)
      .values({
        ...question,
        userId,
      })
      .returning();
    return newQuestion;
  }

  async updateQuestion(id: string, updates: Partial<Question>): Promise<Question> {
    const [question] = await db
      .update(questions)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(questions.id, id))
      .returning();
    return question;
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async getUserQuestions(userId: string, limit = 50): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .where(eq(questions.userId, userId))
      .orderBy(desc(questions.createdAt))
      .limit(limit);
  }

  // Usage tracking operations
  async getTodayUsage(userId: string): Promise<UsageTracking | undefined> {
    const today = new Date().toISOString().split('T')[0];
    const [usage] = await db
      .select()
      .from(usageTracking)
      .where(and(
        eq(usageTracking.userId, userId),
        eq(usageTracking.date, today)
      ));
    return usage;
  }

  async updateUsage(userId: string, questionsUsed: number): Promise<UsageTracking> {
    const today = new Date().toISOString().split('T')[0];
    const [usage] = await db
      .insert(usageTracking)
      .values({
        userId,
        date: today,
        questionsUsed,
      })
      .onConflictDoUpdate({
        target: [usageTracking.userId, usageTracking.date],
        set: {
          questionsUsed,
          updatedAt: new Date(),
        },
      })
      .returning();
    return usage;
  }

  async canUserAskQuestion(userId: string): Promise<{ canAsk: boolean; questionsRemaining: number }> {
    const user = await this.getUser(userId);
    if (!user) {
      return { canAsk: false, questionsRemaining: 0 };
    }

    // Check if user is premium and subscription is valid
    if (user.isPremium && user.subscriptionExpiresAt && user.subscriptionExpiresAt > new Date()) {
      return { canAsk: true, questionsRemaining: -1 }; // -1 indicates unlimited
    }

    // For free users, check daily limit
    const todayUsage = await this.getTodayUsage(userId);
    const used = todayUsage?.questionsUsed || 0;
    const remaining = Math.max(0, 3 - used);
    
    return {
      canAsk: remaining > 0,
      questionsRemaining: remaining,
    };
  }
}

export const storage = new DatabaseStorage();
