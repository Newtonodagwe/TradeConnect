// Reference: Replit Auth integration & PostgreSQL database integration
import {
  users,
  businessProfiles,
  applications,
  applicationStatusHistory,
  documents,
  messages,
  marketIntelligence,
  type User,
  type UpsertUser,
  type BusinessProfile,
  type InsertBusinessProfile,
  type Application,
  type InsertApplication,
  type ApplicationStatusHistory,
  type Document,
  type InsertDocument,
  type Message,
  type InsertMessage,
  type MarketIntelligence,
  type InsertMarketIntelligence,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, or, and } from "drizzle-orm";

export interface IStorage {
  // User operations (Required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Business Profile operations
  getBusinessProfile(userId: string): Promise<BusinessProfile | undefined>;
  getBusinessProfileById(id: string): Promise<BusinessProfile | undefined>;
  createBusinessProfile(profile: InsertBusinessProfile): Promise<BusinessProfile>;
  updateBusinessProfile(id: string, profile: Partial<InsertBusinessProfile>): Promise<BusinessProfile>;

  // Application operations
  getApplications(businessProfileId: string): Promise<Application[]>;
  getApplicationById(id: string): Promise<Application | undefined>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: string, application: Partial<InsertApplication>): Promise<Application>;
  getApplicationsForReview(): Promise<Application[]>;

  // Application Status History
  addStatusHistory(statusId: string, applicationId: string, status: string, notes?: string, changedBy?: string): Promise<ApplicationStatusHistory>;
  getStatusHistory(applicationId: string): Promise<ApplicationStatusHistory[]>;

  // Document operations
  getDocuments(businessProfileId: string): Promise<Document[]>;
  getDocumentById(id: string): Promise<Document | undefined>;
  getDocumentsByApplication(applicationId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: string): Promise<void>;

  // Message operations
  getMessages(businessProfileId: string): Promise<Message[]>;
  getMessageById(id: string): Promise<Message | undefined>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: string): Promise<void>;

  // Market Intelligence operations
  getAllMarketIntelligence(): Promise<MarketIntelligence[]>;
  getMarketIntelligenceByCategory(category: string): Promise<MarketIntelligence[]>;
  createMarketIntelligence(data: InsertMarketIntelligence): Promise<MarketIntelligence>;
}

export class DatabaseStorage implements IStorage {
  // User operations (Required for Replit Auth)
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

  // Business Profile operations
  async getBusinessProfile(userId: string): Promise<BusinessProfile | undefined> {
    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.userId, userId));
    return profile;
  }

  async getBusinessProfileById(id: string): Promise<BusinessProfile | undefined> {
    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.id, id));
    return profile;
  }

  async createBusinessProfile(profileData: InsertBusinessProfile): Promise<BusinessProfile> {
    const [profile] = await db
      .insert(businessProfiles)
      .values(profileData)
      .returning();
    return profile;
  }

  async updateBusinessProfile(id: string, profileData: Partial<InsertBusinessProfile>): Promise<BusinessProfile> {
    const [profile] = await db
      .update(businessProfiles)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(businessProfiles.id, id))
      .returning();
    return profile;
  }

  // Application operations
  async getApplications(businessProfileId: string): Promise<Application[]> {
    const apps = await db
      .select()
      .from(applications)
      .where(eq(applications.businessProfileId, businessProfileId))
      .orderBy(desc(applications.submittedAt));
    return apps;
  }

  async getApplicationById(id: string): Promise<Application | undefined> {
    const [app] = await db
      .select()
      .from(applications)
      .where(eq(applications.id, id));
    return app;
  }

  async createApplication(applicationData: InsertApplication): Promise<Application> {
    // Generate application number
    const appNumber = `APP-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    
    const [app] = await db
      .insert(applications)
      .values({
        ...applicationData,
        applicationNumber: appNumber,
      })
      .returning();

    // Create initial status history
    await this.addStatusHistory(
      crypto.randomUUID(),
      app.id,
      'pending',
      'Application submitted',
      applicationData.businessProfileId
    );

    return app;
  }

  async updateApplication(id: string, applicationData: Partial<InsertApplication>): Promise<Application> {
    const [app] = await db
      .update(applications)
      .set({ ...applicationData, updatedAt: new Date() })
      .where(eq(applications.id, id))
      .returning();
    return app;
  }

  async getApplicationsForReview(): Promise<Application[]> {
    const apps = await db
      .select()
      .from(applications)
      .where(
        or(
          eq(applications.status, 'pending'),
          eq(applications.status, 'under_review')
        )
      )
      .orderBy(desc(applications.submittedAt));
    return apps;
  }

  // Application Status History
  async addStatusHistory(statusId: string, applicationId: string, status: string, notes?: string, changedBy?: string): Promise<ApplicationStatusHistory> {
    const [history] = await db
      .insert(applicationStatusHistory)
      .values({
        id: statusId,
        applicationId,
        status,
        notes,
        changedBy,
      })
      .returning();
    return history;
  }

  async getStatusHistory(applicationId: string): Promise<ApplicationStatusHistory[]> {
    const history = await db
      .select()
      .from(applicationStatusHistory)
      .where(eq(applicationStatusHistory.applicationId, applicationId))
      .orderBy(desc(applicationStatusHistory.createdAt));
    return history;
  }

  // Document operations
  async getDocuments(businessProfileId: string): Promise<Document[]> {
    const docs = await db
      .select()
      .from(documents)
      .where(eq(documents.businessProfileId, businessProfileId))
      .orderBy(desc(documents.createdAt));
    return docs;
  }

  async getDocumentById(id: string): Promise<Document | undefined> {
    const [doc] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, id));
    return doc;
  }

  async getDocumentsByApplication(applicationId: string): Promise<Document[]> {
    const docs = await db
      .select()
      .from(documents)
      .where(eq(documents.applicationId, applicationId))
      .orderBy(desc(documents.createdAt));
    return docs;
  }

  async createDocument(documentData: InsertDocument): Promise<Document> {
    const [doc] = await db
      .insert(documents)
      .values(documentData)
      .returning();
    return doc;
  }

  async deleteDocument(id: string): Promise<void> {
    await db
      .delete(documents)
      .where(eq(documents.id, id));
  }

  // Message operations
  async getMessages(businessProfileId: string): Promise<Message[]> {
    const msgs = await db
      .select()
      .from(messages)
      .where(
        or(
          eq(messages.senderId, businessProfileId),
          eq(messages.receiverId, businessProfileId)
        )
      )
      .orderBy(desc(messages.createdAt));
    return msgs;
  }

  async getMessageById(id: string): Promise<Message | undefined> {
    const [msg] = await db
      .select()
      .from(messages)
      .where(eq(messages.id, id));
    return msg;
  }

  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [msg] = await db
      .insert(messages)
      .values(messageData)
      .returning();
    return msg;
  }

  async markMessageAsRead(id: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, id));
  }

  // Market Intelligence operations
  async getAllMarketIntelligence(): Promise<MarketIntelligence[]> {
    const data = await db
      .select()
      .from(marketIntelligence)
      .orderBy(desc(marketIntelligence.publishedDate));
    return data;
  }

  async getMarketIntelligenceByCategory(category: string): Promise<MarketIntelligence[]> {
    const data = await db
      .select()
      .from(marketIntelligence)
      .where(eq(marketIntelligence.category, category))
      .orderBy(desc(marketIntelligence.publishedDate));
    return data;
  }

  async createMarketIntelligence(data: InsertMarketIntelligence): Promise<MarketIntelligence> {
    const [intel] = await db
      .insert(marketIntelligence)
      .values(data)
      .returning();
    return intel;
  }
}

export const storage = new DatabaseStorage();
