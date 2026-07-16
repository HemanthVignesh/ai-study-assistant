import { 
  users, documents, flashcards, studyPlans, chatSessions, mindMaps, subjects, activities,
  type User, type InsertUser, type Document, type InsertDocument, 
  type Flashcard, type InsertFlashcard, type StudyPlan, type InsertStudyPlan,
  type ChatSession, type InsertChatSession, type MindMap, type InsertMindMap,
  type Subject, type InsertSubject, type Activity, type InsertActivity
} from "../shared/schema";
import { db } from "./db";
import { eq, desc, and, lte, gte, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Documents
  createDocument(document: InsertDocument): Promise<Document>;
  getDocumentsByUserId(userId: string): Promise<Document[]>;
  getDocument(id: string): Promise<Document | undefined>;
  updateDocument(id: string, updates: Partial<Document>): Promise<Document>;
  deleteDocument(id: string): Promise<void>;

  // Flashcards
  createFlashcard(flashcard: InsertFlashcard): Promise<Flashcard>;
  getFlashcardsByUserId(userId: string): Promise<Flashcard[]>;
  getFlashcardsDue(userId: string): Promise<Flashcard[]>;
  updateFlashcard(id: string, updates: Partial<Flashcard>): Promise<Flashcard>;
  
  // Study Plans
  createStudyPlan(plan: InsertStudyPlan): Promise<StudyPlan>;
  getStudyPlansByUserId(userId: string): Promise<StudyPlan[]>;
  updateStudyPlan(id: string, updates: Partial<StudyPlan>): Promise<StudyPlan>;

  // Chat Sessions
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSessionsByUserId(userId: string): Promise<ChatSession[]>;
  updateChatSession(id: string, updates: Partial<ChatSession>): Promise<ChatSession>;

  // Mind Maps
  createMindMap(mindMap: InsertMindMap): Promise<MindMap>;
  getMindMapsByUserId(userId: string): Promise<MindMap[]>;
  updateMindMap(id: string, updates: Partial<MindMap>): Promise<MindMap>;

  // Subjects
  createSubject(subject: InsertSubject): Promise<Subject>;
  getSubjectsByUserId(userId: string): Promise<Subject[]>;
  updateSubject(id: string, updates: Partial<Subject>): Promise<Subject>;

  // Activities
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivitiesByUserId(userId: string, limit?: number): Promise<Activity[]>;
  getActivitiesTodayByUserId(userId: string): Promise<Activity[]>;
  getActivitiesCountByType(userId: string, type: string): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Documents
  async createDocument(document: InsertDocument): Promise<Document> {
    const [doc] = await db.insert(documents).values(document).returning();
    return doc;
  }

  async getDocumentsByUserId(userId: string): Promise<Document[]> {
    return await db.select().from(documents)
      .where(eq(documents.userId, userId))
      .orderBy(desc(documents.uploadedAt));
  }

  async getDocument(id: string): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc || undefined;
  }

  async deleteDocument(id: string): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document> {
    const [doc] = await db.update(documents)
      .set(updates)
      .where(eq(documents.id, id))
      .returning();
    return doc;
  }

  // Flashcards
  async createFlashcard(flashcard: InsertFlashcard): Promise<Flashcard> {
    const [card] = await db.insert(flashcards).values(flashcard).returning();
    return card;
  }

  async getFlashcardsByUserId(userId: string): Promise<Flashcard[]> {
    return await db.select().from(flashcards)
      .where(eq(flashcards.userId, userId))
      .orderBy(desc(flashcards.createdAt));
  }

  async getFlashcardsDue(userId: string): Promise<Flashcard[]> {
    return await db.select().from(flashcards)
      .where(
        and(
          eq(flashcards.userId, userId),
          lte(flashcards.nextReview, new Date())
        )
      );
  }

  async updateFlashcard(id: string, updates: Partial<Flashcard>): Promise<Flashcard> {
    const [card] = await db.update(flashcards)
      .set(updates)
      .where(eq(flashcards.id, id))
      .returning();
    return card;
  }

  // Study Plans
  async createStudyPlan(plan: InsertStudyPlan): Promise<StudyPlan> {
    const [studyPlan] = await db.insert(studyPlans).values(plan).returning();
    return studyPlan;
  }

  async getStudyPlansByUserId(userId: string): Promise<StudyPlan[]> {
    return await db.select().from(studyPlans)
      .where(eq(studyPlans.userId, userId))
      .orderBy(desc(studyPlans.createdAt));
  }

  async updateStudyPlan(id: string, updates: Partial<StudyPlan>): Promise<StudyPlan> {
    const [plan] = await db.update(studyPlans)
      .set(updates)
      .where(eq(studyPlans.id, id))
      .returning();
    return plan;
  }

  // Chat Sessions
  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const [chatSession] = await db.insert(chatSessions).values(session).returning();
    return chatSession;
  }

  async getChatSessionsByUserId(userId: string): Promise<ChatSession[]> {
    return await db.select().from(chatSessions)
      .where(eq(chatSessions.userId, userId))
      .orderBy(desc(chatSessions.updatedAt));
  }

  async updateChatSession(id: string, updates: Partial<ChatSession>): Promise<ChatSession> {
    const [session] = await db.update(chatSessions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(chatSessions.id, id))
      .returning();
    return session;
  }

  // Mind Maps
  async createMindMap(mindMap: InsertMindMap): Promise<MindMap> {
    const [map] = await db.insert(mindMaps).values(mindMap).returning();
    return map;
  }

  async getMindMapsByUserId(userId: string): Promise<MindMap[]> {
    return await db.select().from(mindMaps)
      .where(eq(mindMaps.userId, userId))
      .orderBy(desc(mindMaps.updatedAt));
  }

  async updateMindMap(id: string, updates: Partial<MindMap>): Promise<MindMap> {
    const [map] = await db.update(mindMaps)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(mindMaps.id, id))
      .returning();
    return map;
  }

  // Subjects
  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [subj] = await db.insert(subjects).values(subject).returning();
    return subj;
  }

  async getSubjectsByUserId(userId: string): Promise<Subject[]> {
    return await db.select().from(subjects)
      .where(eq(subjects.userId, userId))
      .orderBy(desc(subjects.createdAt));
  }

  async updateSubject(id: string, updates: Partial<Subject>): Promise<Subject> {
    const [subj] = await db.update(subjects)
      .set(updates)
      .where(eq(subjects.id, id))
      .returning();
    return subj;
  }

  // Activities
  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [act] = await db.insert(activities).values(activity).returning();
    return act;
  }

  async getActivitiesByUserId(userId: string, limit = 10): Promise<Activity[]> {
    return await db.select().from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }

  async getActivitiesTodayByUserId(userId: string): Promise<Activity[]> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return await db.select().from(activities)
      .where(
        and(
          eq(activities.userId, userId),
          gte(activities.createdAt, startOfToday)
        )
      );
  }

  async getActivitiesCountByType(userId: string, type: string): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)` })
      .from(activities)
      .where(
        and(
          eq(activities.userId, userId),
          eq(activities.type, type)
        )
      );
    return result ? Number(result.count) : 0;
  }
}

export const storage = new DatabaseStorage();
