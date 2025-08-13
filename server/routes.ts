import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { analyzeQuestionImage, analyzeBulkQuestions } from "./services/openai";
import { insertQuestionSchema } from "@shared/schema";
import Stripe from "stripe";
import multer from "multer";

// Configure Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Check usage for today
      const usage = await storage.canUserAskQuestion(userId);
      
      res.json({
        ...user,
        questionsRemaining: usage.questionsRemaining,
        canAskQuestion: usage.canAsk,
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Question processing routes
  app.post("/api/questions/analyze", isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { subject, isBulk } = req.body;
      
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      // Check if user can ask questions
      const usageCheck = await storage.canUserAskQuestion(userId);
      if (!usageCheck.canAsk) {
        return res.status(403).json({ 
          message: "Daily question limit reached. Upgrade to premium for unlimited questions.",
          questionsRemaining: usageCheck.questionsRemaining 
        });
      }

      // Get user to check premium status
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Convert image to base64
      const base64Image = req.file.buffer.toString('base64');
      
      let questions;
      if (isBulk === 'true' && user.isPremium) {
        // Bulk processing for premium users
        questions = await analyzeBulkQuestions(base64Image);
      } else {
        // Single question processing
        const singleResult = await analyzeQuestionImage(base64Image);
        questions = [singleResult];
      }

      // Save questions to database
      const savedQuestions = [];
      for (const questionData of questions) {
        const question = await storage.createQuestion(userId, {
          imageUrl: `data:image/${req.file.mimetype.split('/')[1]};base64,${base64Image}`,
          subject: subject || questionData.subject,
        });

        // Update with analysis results
        const updatedQuestion = await storage.updateQuestion(question.id, {
          extractedText: questionData.extractedText,
          answer: questionData.answer,
          status: 'completed',
          processingTime: Date.now() - new Date(question.createdAt!).getTime(),
        });

        savedQuestions.push(updatedQuestion);
      }

      // Update usage tracking
      const todayUsage = await storage.getTodayUsage(userId);
      const currentUsage = todayUsage?.questionsUsed || 0;
      const newUsage = user.isPremium ? currentUsage : currentUsage + questions.length;
      await storage.updateUsage(userId, newUsage);

      res.json({
        questions: savedQuestions,
        questionsProcessed: questions.length,
        questionsRemaining: user.isPremium ? -1 : Math.max(0, 3 - newUsage),
      });

    } catch (error: any) {
      console.error("Error processing question:", error);
      res.status(500).json({ message: error.message || "Failed to process question" });
    }
  });

  // Get user's question history
  app.get("/api/questions/history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 50;
      
      const questions = await storage.getUserQuestions(userId, limit);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching question history:", error);
      res.status(500).json({ message: "Failed to fetch question history" });
    }
  });

  // Get specific question
  app.get("/api/questions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const question = await storage.getQuestion(id);
      
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }

      // Ensure user owns this question
      if (question.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(question);
    } catch (error) {
      console.error("Error fetching question:", error);
      res.status(500).json({ message: "Failed to fetch question" });
    }
  });

  // Subscription management routes
  app.post('/api/create-subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { planType } = req.body; // 'daily', 'weekly', 'monthly'
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create or get Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email!,
          name: `${user.firstName} ${user.lastName}`.trim(),
        });
        customerId = customer.id;
        await storage.updateUserStripeInfo(userId, customerId, "");
      }

      // Define pricing based on plan type
      const planPrices = {
        daily: 29 * 100, // KSH 29 in cents
        weekly: 149 * 100, // KSH 149 in cents  
        monthly: 299 * 100, // KSH 299 in cents
      };

      const price = planPrices[planType as keyof typeof planPrices];
      if (!price) {
        return res.status(400).json({ message: "Invalid plan type" });
      }

      // Create payment intent for one-time subscription
      const paymentIntent = await stripe.paymentIntents.create({
        amount: price,
        currency: "kes", // Kenyan Shilling
        customer: customerId,
        metadata: {
          planType,
          userId,
        },
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        planType,
        amount: price / 100,
      });

    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: error.message || "Failed to create subscription" });
    }
  });

  // Webhook to handle successful payments
  app.post('/api/webhooks/stripe', async (req, res) => {
    try {
      const event = req.body;

      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        const { planType, userId } = paymentIntent.metadata;

        // Calculate subscription expiry
        const now = new Date();
        let expiresAt: Date;
        
        switch (planType) {
          case 'daily':
            expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            break;
          case 'weekly':
            expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            break;
          case 'monthly':
            expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
            break;
          default:
            expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        }

        // Update user's subscription status
        await storage.updateUserSubscription(userId, true, planType, expiresAt);
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Error processing webhook:", error);
      res.status(500).json({ message: "Webhook error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
