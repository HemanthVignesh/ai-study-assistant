import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertDocumentSchema, insertFlashcardSchema, insertStudyPlanSchema,
  insertChatSessionSchema, insertMindMapSchema, insertSubjectSchema,
  insertActivitySchema
} from "@shared/schema";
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

      const userId = "user1"; // TODO: Get from authentication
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
      const userId = "user1"; // TODO: Get from authentication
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

  // Flashcards API
  app.post("/api/flashcards/generate", async (req, res) => {
    try {
      const { documentId, subject } = req.body;
      const userId = "user1"; // TODO: Get from authentication
      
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
      const userId = "user1"; // TODO: Get from authentication
      const flashcards = await storage.getFlashcardsByUserId(userId);
      res.json(flashcards);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.get("/api/flashcards/due", async (req, res) => {
    try {
      const userId = "user1"; // TODO: Get from authentication
      const flashcards = await storage.getFlashcardsDue(userId);
      res.json(flashcards);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/flashcards/:id", async (req, res) => {
    try {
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
      const userId = "user1"; // TODO: Get from authentication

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
      const userId = "user1"; // TODO: Get from authentication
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
      const userId = "user1"; // TODO: Get from authentication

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

  app.get("/api/study-plans", async (req, res) => {
    try {
      const userId = "user1"; // TODO: Get from authentication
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
      const userId = "user1"; // TODO: Get from authentication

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
      const userId = "user1"; // TODO: Get from authentication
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
      const userId = "user1"; // TODO: Get from authentication
      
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
      const userId = "user1"; // TODO: Get from authentication
      const subjects = await storage.getSubjectsByUserId(userId);
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // Explain Concept API
  app.post("/api/explain", async (req, res) => {
    try {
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
      const userId = "user1"; // TODO: Get from authentication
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
      const userId = "user1"; // TODO: Get from authentication
      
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
      const userId = "user1"; // TODO: Get from authentication
      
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
      const userId = "user1"; // TODO: Get from authentication
      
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
      const userId = "user1"; // TODO: Get from authentication
      
      const [documents, flashcards, subjects, activities] = await Promise.all([
        storage.getDocumentsByUserId(userId),
        storage.getFlashcardsByUserId(userId),
        storage.getSubjectsByUserId(userId),
        storage.getActivitiesByUserId(userId, 5),
      ]);

      const flashcardsDue = flashcards.filter(card => 
        new Date(card.nextReview!) <= new Date()
      ).length;

      const totalProgress = subjects.length > 0 
        ? Math.round(subjects.reduce((sum, s) => sum + (s.progress || 0), 0) / subjects.length)
        : 0;

      res.json({
        studyProgress: totalProgress,
        studyTimeToday: 154, // minutes - this would come from session tracking
        flashcardsDue,
        aiInteractions: activities.filter(a => a.type === 'chat').length,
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
