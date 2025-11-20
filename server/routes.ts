// Reference: Replit Auth integration
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertBusinessProfileSchema,
  insertApplicationSchema,
  insertDocumentSchema,
  insertMessageSchema,
  insertMarketIntelligenceSchema,
} from "@shared/schema";
import { ZodError, z } from "zod";

// Dedicated patch schemas for security
const updateBusinessProfileSchema = insertBusinessProfileSchema.pick({
  country: true,
  role: true,
  companyName: true,
  businessType: true,
  registrationNumber: true,
  taxId: true,
  address: true,
  city: true,
  state: true,
  phoneNumber: true,
  website: true,
}).partial();

const ownerPatchApplicationSchema = insertApplicationSchema.omit({
  businessProfileId: true,
  status: true,
  reviewerId: true,
  reviewerNotes: true,
  reviewedAt: true,
}).partial();

const reviewerPatchApplicationSchema = z.object({
  status: z.enum(['pending', 'under_review', 'approved', 'rejected', 'more_info_needed']).optional(),
  reviewerNotes: z.string().optional(),
});

// No schema needed for message read - we don't accept body data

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

  // Business Profile routes
  app.get('/api/business-profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching business profile:", error);
      res.status(500).json({ message: "Failed to fetch business profile" });
    }
  });

  app.post('/api/business-profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if profile already exists
      const existingProfile = await storage.getBusinessProfile(userId);
      if (existingProfile) {
        return res.status(400).json({ message: "Business profile already exists" });
      }

      // Validate request body
      const validatedData = insertBusinessProfileSchema.parse({
        ...req.body,
        userId,
      });

      const profile = await storage.createBusinessProfile(validatedData);
      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating business profile:", error);
      res.status(500).json({ message: "Failed to create business profile" });
    }
  });

  app.patch('/api/business-profile/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      // Verify ownership
      const existingProfile = await storage.getBusinessProfileById(id);
      if (!existingProfile || existingProfile.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Validate request body - only allow updating specific mutable fields
      const allowedUpdates = updateBusinessProfileSchema.parse(req.body);

      const profile = await storage.updateBusinessProfile(id, allowedUpdates);
      res.json(profile);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error updating business profile:", error);
      res.status(500).json({ message: "Failed to update business profile" });
    }
  });

  // Application routes
  app.get('/api/applications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      let apps;
      if (profile.role === 'Regulatory Official') {
        // Regulatory officials see all applications for review
        apps = await storage.getApplicationsForReview();
      } else {
        // Businesses see only their own applications
        apps = await storage.getApplications(profile.id);
      }
      
      res.json(apps);
    } catch (error) {
      console.error("Error fetching applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.get('/api/applications/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      const application = await storage.getApplicationById(id);
      
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      // Check authorization
      const isOwner = application.businessProfileId === profile.id;
      const isReviewer = profile.role === 'Regulatory Official';

      if (!isOwner && !isReviewer) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      res.json(application);
    } catch (error) {
      console.error("Error fetching application:", error);
      res.status(500).json({ message: "Failed to fetch application" });
    }
  });

  app.post('/api/applications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found. Please complete your profile first." });
      }

      if (profile.role !== 'Business') {
        return res.status(403).json({ message: "Only business users can submit applications" });
      }

      // Validate request body
      const validatedData = insertApplicationSchema.parse({
        ...req.body,
        businessProfileId: profile.id,
      });

      const application = await storage.createApplication(validatedData);
      res.status(201).json(application);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating application:", error);
      res.status(500).json({ message: "Failed to create application" });
    }
  });

  app.patch('/api/applications/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      const application = await storage.getApplicationById(id);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      // Only owner can update their application, or regulatory officials can update status
      const isOwner = application.businessProfileId === profile.id;
      const isReviewer = profile.role === 'Regulatory Official';

      if (!isOwner && !isReviewer) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Separate handling for reviewers and owners with strict validation
      let allowedUpdates: any;
      if (isReviewer) {
        // Reviewers can update status and reviewer notes - validate these fields
        allowedUpdates = reviewerPatchApplicationSchema.parse({
          status: req.body.status,
          reviewerNotes: req.body.reviewerNotes,
        });

        // If status is being changed, add to status history
        if (allowedUpdates.status && allowedUpdates.status !== application.status) {
          await storage.addStatusHistory(
            crypto.randomUUID(),
            id,
            allowedUpdates.status,
            allowedUpdates.reviewerNotes || `Status changed to ${allowedUpdates.status}`,
            profile.id
          );
        }

        // Server-side enforcement: Set reviewer fields
        const updatedApp = await storage.updateApplication(id, {
          ...allowedUpdates,
          reviewerId: profile.id,
          reviewedAt: allowedUpdates.status && allowedUpdates.status !== 'pending' ? new Date() : application.reviewedAt,
        });

        res.json(updatedApp);
      } else {
        // Owners can only update application details before it's under review
        if (application.status !== 'pending') {
          return res.status(403).json({ message: "Cannot update application once it's under review" });
        }
        
        // Business users can only update business-related fields, not reviewer fields
        allowedUpdates = ownerPatchApplicationSchema.parse(req.body);

        const updatedApp = await storage.updateApplication(id, allowedUpdates);
        res.json(updatedApp);
      }
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error updating application:", error);
      res.status(500).json({ message: "Failed to update application" });
    }
  });

  // Application Status History routes
  app.get('/api/applications/:id/history', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      const application = await storage.getApplicationById(id);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      // Check authorization
      const isOwner = application.businessProfileId === profile.id;
      const isReviewer = profile.role === 'Regulatory Official';

      if (!isOwner && !isReviewer) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const history = await storage.getStatusHistory(id);
      res.json(history);
    } catch (error) {
      console.error("Error fetching status history:", error);
      res.status(500).json({ message: "Failed to fetch status history" });
    }
  });

  // Document routes
  app.get('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      const documents = await storage.getDocuments(profile.id);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.get('/api/applications/:id/documents', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      // Verify user has access to this application
      const application = await storage.getApplicationById(id);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      const isOwner = application.businessProfileId === profile.id;
      const isReviewer = profile.role === 'Regulatory Official';

      if (!isOwner && !isReviewer) {
        return res.status(403).json({ message: "Unauthorized to access these documents" });
      }

      const documents = await storage.getDocumentsByApplication(id);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching application documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      // Require applicationId for proper authorization
      if (!req.body.applicationId) {
        return res.status(400).json({ message: "applicationId is required" });
      }

      const applicationId = req.body.applicationId;
      const application = await storage.getApplicationById(applicationId);
      
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      
      // Verify the authenticated user's profile owns this application
      if (application.businessProfileId !== profile.id) {
        return res.status(403).json({ message: "Cannot upload documents for another user's application" });
      }

      // Server-side enforcement: Always use authenticated user's ID and profile ID
      // Never trust client-supplied businessProfileId or uploadedBy
      const validatedData = insertDocumentSchema.parse({
        fileName: req.body.fileName,
        fileSize: req.body.fileSize,
        fileType: req.body.fileType,
        category: req.body.category,
        documentUrl: req.body.documentUrl,
        applicationId: applicationId,
        uploadedBy: userId, // Server derives from session
        businessProfileId: profile.id, // Server derives from session
      });

      const document = await storage.createDocument(validatedData);
      res.status(201).json(document);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating document:", error);
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  app.delete('/api/documents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      const document = await storage.getDocumentById(id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      // Verify ownership - must match both uploadedBy (userId) and businessProfileId
      const isOwner = document.uploadedBy === userId && document.businessProfileId === profile.id;
      
      // Regulatory officials can only delete if:
      // 1. They have the regulatory role
      // 2. Document is associated with an application
      // 3. They are assigned as the reviewer for that application
      let isAssignedReviewer = false;
      if (profile.role === 'Regulatory Official' && document.applicationId) {
        const application = await storage.getApplicationById(document.applicationId);
        // Ensure application exists, has a reviewer, and it matches this profile
        if (application && application.reviewerId && application.reviewerId === profile.id) {
          isAssignedReviewer = true;
        }
      }

      if (!isOwner && !isAssignedReviewer) {
        return res.status(403).json({ message: "Unauthorized to delete this document" });
      }

      await storage.deleteDocument(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Message routes
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      const messages = await storage.getMessages(profile.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      // Validate request body
      const validatedData = insertMessageSchema.parse({
        ...req.body,
        senderId: profile.id,
      });

      const message = await storage.createMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.patch('/api/messages/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile) {
        return res.status(404).json({ message: "Business profile not found" });
      }

      const message = await storage.getMessageById(id);
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }

      // Only receiver can mark as read
      if (message.receiverId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // No body needed - we just mark as read
      await storage.markMessageAsRead(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking message as read:", error);
      res.status(500).json({ message: "Failed to mark message as read" });
    }
  });

  // Market Intelligence routes
  app.get('/api/market-intelligence', isAuthenticated, async (req: any, res) => {
    try {
      const { category } = req.query;
      
      let data;
      if (category && typeof category === 'string') {
        data = await storage.getMarketIntelligenceByCategory(category);
      } else {
        data = await storage.getAllMarketIntelligence();
      }
      
      res.json(data);
    } catch (error) {
      console.error("Error fetching market intelligence:", error);
      res.status(500).json({ message: "Failed to fetch market intelligence" });
    }
  });

  app.post('/api/market-intelligence', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getBusinessProfile(userId);

      if (!profile || profile.role !== 'Regulatory Official') {
        return res.status(403).json({ message: "Only regulatory officials can add market intelligence" });
      }

      // Validate request body
      const validatedData = insertMarketIntelligenceSchema.parse(req.body);

      const intel = await storage.createMarketIntelligence(validatedData);
      res.status(201).json(intel);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      console.error("Error creating market intelligence:", error);
      res.status(500).json({ message: "Failed to create market intelligence" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
