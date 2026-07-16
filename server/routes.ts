import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertDocumentSchema, insertFlashcardSchema, insertStudyPlanSchema,
  insertChatSessionSchema, insertMindMapSchema, insertSubjectSchema,
  insertActivitySchema
} from "../shared/schema";
import { upload, extractTextFromFile, deleteFile } from "./services/fileUpload";
import { 
  summarizeText, generateFlashcards, explainConcept, 
  createStudyPlan, chatWithAI, generateMindMapData 
} from "./services/openai";
import { 
  analyzeImage, generateFlashcardsFromImage, 
  explainConcept as geminiExplainConcept, generateStudyPlan as geminiGenerateStudyPlan 
} from "./services/gemini";
import path from 'path';

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Documents API
  app.post("/api/documents/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const extractedText = await extractTextFromFile(req.file.path, req.file.originalname);
      
      const documentData = insertDocumentSchema.parse({
        userId,
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        extractedText,
      });

      const document = await storage.createDocument(documentData);
      
      // Generate summary if text was extracted
      if (extractedText && extractedText.length > 100) {
        try {
          const summaryResult = await summarizeText(extractedText);
          await storage.updateDocument(document.id, { summary: summaryResult.summary });
        } catch (error) {
          console.error("Failed to generate summary:", error);
        }
      }

      // Enhanced image analysis with Gemini for image files
      if (req.file.mimetype.startsWith('image/')) {
        try {
          const imageAnalysis = await analyzeImage(req.file.path);
          await storage.updateDocument(document.id, { 
            summary: imageAnalysis 
          });
        } catch (error) {
          console.error("Failed to analyze image:", error);
        }
      }

      // Log activity
      await storage.createActivity({
        userId,
        type: "upload",
        description: `Uploaded ${req.file.originalname}`,
        relatedId: document.id,
      });

      res.json(document);
    } catch (error) {
      if (req.file) {
        deleteFile(req.file.path);
      }
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/documents", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const documents = await storage.getDocumentsByUserId(userId);
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/documents/:id", async (req, res) => {
    try {
      const document = await storage.getDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const document = await storage.getDocument(req.params.id);
      if (!document) return res.status(404).json({ message: "Document not found" });
      if (document.userId !== userId) return res.sendStatus(403);
      // Clean up the uploaded file
      const filePath = path.join(process.cwd(), 'uploads', document.filename);
      deleteFile(filePath);
      await storage.deleteDocument(req.params.id);
      res.json({ message: "Document deleted" });
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/documents/:id/flashcards", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const { subject = 'General' } = req.query;
      const document = await storage.getDocument(req.params.id);
      if (!document) return res.status(404).json({ message: "Document not found" });
      if (!document.extractedText) return res.status(400).json({ message: "Document has no extractable content" });

      const flashcardsResult = await generateFlashcards(document.extractedText, subject as string);
      const createdFlashcards = [];
      for (const flashcardData of flashcardsResult.flashcards) {
        const flashcard = await storage.createFlashcard({
          userId,
          documentId: document.id,
          subject: subject as string,
          front: flashcardData.front,
          back: flashcardData.back,
          difficulty: flashcardData.difficulty,
        });
        createdFlashcards.push(flashcard);
      }
      await storage.createActivity({
        userId,
        type: "flashcard",
        description: `Generated ${createdFlashcards.length} flashcards from ${document.originalName}`,
        relatedId: document.id,
      });
      res.json(createdFlashcards);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Flashcards API
  app.post("/api/flashcards/generate", async (req, res) => {
    try {
      const { documentId, subject } = req.body;
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      
      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(400).json({ message: "Document not found" });
      }

      let flashcardsResult;
      const createdFlashcards = [];

      // Use Gemini for image-based flashcard generation
      if (document.fileType?.startsWith('image/')) {
        const documentPath = path.join(process.cwd(), 'uploads', document.filename);
        const geminiFlashcards = await generateFlashcardsFromImage(documentPath);
        
        for (const flashcardData of geminiFlashcards) {
          const flashcard = await storage.createFlashcard({
            userId,
            documentId,
            subject,
            front: flashcardData.question,
            back: flashcardData.answer,
            difficulty: 3,
          });
          createdFlashcards.push(flashcard);
        }
      } else if (document.extractedText) {
        // Use OpenAI for text-based flashcard generation
        flashcardsResult = await generateFlashcards(document.extractedText, subject);
        
        for (const flashcardData of flashcardsResult.flashcards) {
          const flashcard = await storage.createFlashcard({
            userId,
            documentId,
            subject,
            front: flashcardData.front,
            back: flashcardData.back,
            difficulty: flashcardData.difficulty,
          });
          createdFlashcards.push(flashcard);
        }
      } else {
        return res.status(400).json({ message: "Document has no processable content" });
      }

      // Log activity
      await storage.createActivity({
        userId,
        type: "flashcard",
        description: `Generated ${createdFlashcards.length} flashcards for ${subject}`,
        relatedId: documentId,
      });

      res.json(createdFlashcards);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/flashcards", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const flashcards = await storage.getFlashcardsByUserId(userId);
      res.json(flashcards);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/flashcards/due", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const flashcards = await storage.getFlashcardsDue(userId);
      res.json(flashcards);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/flashcards/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const updates = req.body;
      const flashcard = await storage.updateFlashcard(req.params.id, updates);
      res.json(flashcard);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // AI Chat API
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, sessionId, contextDocuments } = req.body;
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;

      let session;
      if (sessionId) {
        const existingSession = await storage.getChatSessionsByUserId(userId);
        session = existingSession.find(s => s.id === sessionId);
      }

      if (!session) {
        session = await storage.createChatSession({
          userId,
          title: message.substring(0, 50) + "...",
          messages: [],
          contextDocuments: contextDocuments || [],
        });
      }

      // Get context from documents if provided
      let context = "";
      if (contextDocuments && contextDocuments.length > 0) {
        for (const docId of contextDocuments) {
          const doc = await storage.getDocument(docId);
          if (doc && doc.extractedText) {
            context += doc.extractedText + "\n\n";
          }
        }
      }

      const messages = session.messages as Array<{ role: 'user' | 'assistant'; content: string }>;
      messages.push({ role: 'user', content: message });

      const aiResponse = await chatWithAI(messages, context);
      messages.push({ role: 'assistant', content: aiResponse });

      await storage.updateChatSession(session.id, { messages });

      // Log activity
      await storage.createActivity({
        userId,
        type: "chat",
        description: `AI Chat session - ${messages.length} messages`,
        relatedId: session.id,
      });

      res.json({ response: aiResponse, sessionId: session.id });
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/chat/sessions", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const sessions = await storage.getChatSessionsByUserId(userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Study Plans API
  app.post("/api/study-plans", async (req, res) => {
    try {
      const { subjects, deadline, level } = req.body;
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;

      const planData = await createStudyPlan(subjects, new Date(deadline), level);
      
      const studyPlan = await storage.createStudyPlan({
        userId,
        title: planData.title,
        subject: subjects.join(', '),
        deadline: new Date(deadline),
        schedule: planData.schedule,
      });

      // Log activity
      await storage.createActivity({
        userId,
        type: "study-plan",
        description: `Created study plan: ${planData.title}`,
        relatedId: studyPlan.id,
      });

      res.json(studyPlan);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/study-plans/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const updates = req.body;
      const plan = await storage.updateStudyPlan(req.params.id, updates);
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/study-plans/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      // Mark as inactive instead of deleting
      const plan = await storage.updateStudyPlan(req.params.id, { isActive: false });
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/mind-maps/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const mindMaps = await storage.getMindMapsByUserId(userId);
      const map = mindMaps.find(m => m.id === req.params.id);
      if (!map) return res.status(404).json({ message: "Mind map not found" });
      await storage.updateMindMap(req.params.id, { data: {} as any }); // soft-delete placeholder
      res.json({ message: "Mind map removed" });
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/flashcards/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      // We don't have a hard delete for flashcards, update nextReview to far future to hide
      const flashcard = await storage.updateFlashcard(req.params.id, {
        nextReview: new Date('2099-12-31'),
      });
      res.json({ message: "Flashcard removed" });
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/study-plans", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const plans = await storage.getStudyPlansByUserId(userId);
      res.json(plans);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Mind Maps API
  app.post("/api/mind-maps", async (req, res) => {
    try {
      const { title, subject, topic } = req.body;
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;

      const mindMapData = await generateMindMapData(topic, subject);
      
      const mindMap = await storage.createMindMap({
        userId,
        title,
        subject,
        data: mindMapData,
      });

      // Log activity
      await storage.createActivity({
        userId,
        type: "mind-map",
        description: `Created mind map: ${title}`,
        relatedId: mindMap.id,
      });

      res.json(mindMap);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/mind-maps", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const mindMaps = await storage.getMindMapsByUserId(userId);
      res.json(mindMaps);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Subjects API
  app.post("/api/subjects", async (req, res) => {
    try {
      const subjectData = insertSubjectSchema.parse(req.body);
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      
      const subject = await storage.createSubject({
        ...subjectData,
        userId,
      });

      res.json(subject);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/subjects", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const subjects = await storage.getSubjectsByUserId(userId);
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Explain Concept API
  app.post("/api/explain", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const { concept, level } = req.body;
      const explanation = await explainConcept(concept, level);
      res.json(explanation);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Activities API
  app.get("/api/activities", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      const limit = parseInt(req.query.limit as string) || 10;
      const activities = await storage.getActivitiesByUserId(userId, limit);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Enhanced AI Features with Gemini
  app.post("/api/ai/explain-concept", async (req, res) => {
    try {
      const { concept, level = 'intermediate' } = req.body;
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      
      const explanation = await geminiExplainConcept(concept, level);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: "chat",
        description: `Explained concept: ${concept} (${level} level)`,
        relatedId: null,
      });

      res.json({ explanation });
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.post("/api/ai/analyze-image", async (req, res) => {
    try {
      const { documentId } = req.body;
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      
      const document = await storage.getDocument(documentId);
      if (!document || !document.fileType?.startsWith('image/')) {
        return res.status(400).json({ message: "Document not found or is not an image" });
      }

      const documentPath = path.join(process.cwd(), 'uploads', document.filename);
      const analysis = await analyzeImage(documentPath);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: "upload",
        description: `Analyzed image: ${document.originalName}`,
        relatedId: documentId,
      });

      res.json({ analysis });
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.post("/api/ai/generate-study-plan", async (req, res) => {
    try {
      const { subject, duration, goals } = req.body;
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      
      const planData = await geminiGenerateStudyPlan(subject, duration, goals);
      
      if (planData) {
        const studyPlan = await storage.createStudyPlan({
          userId,
          title: planData.title,
          subject: planData.subject,
          deadline: new Date(Date.now() + (parseInt(duration) * 24 * 60 * 60 * 1000)), // Convert days to date
          schedule: planData.schedule,
        });

        // Log activity
        await storage.createActivity({
          userId,
          type: "study-plan",
          description: `Generated AI study plan: ${planData.title}`,
          relatedId: studyPlan.id,
        });

        res.json(studyPlan);
      } else {
        res.status(500).json({ message: "Failed to generate study plan" });
      }
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Dashboard stats API
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userId = req.user!.id;
      
      const [documents, flashcards, subjects, activities, totalChatActivities, todayActivities] = await Promise.all([
        storage.getDocumentsByUserId(userId),
        storage.getFlashcardsByUserId(userId),
        storage.getSubjectsByUserId(userId),
        storage.getActivitiesByUserId(userId, 5),
        storage.getActivitiesCountByType(userId, 'chat'),
        storage.getActivitiesTodayByUserId(userId),
      ]);

      const flashcardsDue = flashcards.filter(card => 
        new Date(card.nextReview!) <= new Date()
      ).length;

      const totalProgress = subjects.length > 0 
        ? Math.round(subjects.reduce((sum, s) => sum + (s.progress || 0), 0) / subjects.length)
        : 0;

      // Calculate dynamic study time from today's activities
      let studyTimeToday = 0;
      for (const act of todayActivities) {
        if (act.type === 'chat') studyTimeToday += 5;
        else if (act.type === 'flashcard') studyTimeToday += 10;
        else if (act.type === 'study-plan') studyTimeToday += 20;
        else if (act.type === 'upload') studyTimeToday += 10;
        else if (act.type === 'mind-map') studyTimeToday += 15;
      }

      res.json({
        studyProgress: totalProgress,
        studyTimeToday,
        flashcardsDue,
        aiInteractions: totalChatActivities,
        recentDocuments: documents.slice(0, 3),
        recentActivities: activities,
        subjects: subjects.map(s => ({
          name: s.name,
          progress: s.progress || 0,
          icon: s.icon,
          color: s.color,
        })),
      });
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
