import { apiRequest } from "./queryClient";

export interface UploadResponse {
  id: string;
  filename: string;
  originalName: string;
  fileType: string;
  fileSize: number;
  extractedText?: string;
  summary?: string;
  uploadedAt: string;
}

export interface ChatResponse {
  response: string;
  sessionId: string;
}

export interface FlashcardGenerateResponse {
  flashcards: Array<{
    id: string;
    front: string;
    back: string;
    difficulty: number;
  }>;
}

export interface ExplanationResponse {
  explanation: string;
  examples: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

// Document API
export const uploadDocument = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch('/api/documents/upload', {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) {
    throw new Error('Upload failed');
  }
  
  return response.json();
};

export const getDocuments = async () => {
  const response = await apiRequest('GET', '/api/documents');
  return response.json();
};

export const getDocument = async (id: string) => {
  const response = await apiRequest('GET', `/api/documents/${id}`);
  return response.json();
};

// Flashcard API
export const generateFlashcards = async (documentId: string, subject: string): Promise<FlashcardGenerateResponse> => {
  const response = await apiRequest('POST', '/api/flashcards/generate', {
    documentId,
    subject,
  });
  return response.json();
};

export const getFlashcards = async () => {
  const response = await apiRequest('GET', '/api/flashcards');
  return response.json();
};

export const getFlashcardsDue = async () => {
  const response = await apiRequest('GET', '/api/flashcards/due');
  return response.json();
};

export const updateFlashcard = async (id: string, updates: any) => {
  const response = await apiRequest('PATCH', `/api/flashcards/${id}`, updates);
  return response.json();
};

// Chat API
export const sendChatMessage = async (message: string, sessionId?: string, contextDocuments?: string[]): Promise<ChatResponse> => {
  const response = await apiRequest('POST', '/api/chat', {
    message,
    sessionId,
    contextDocuments,
  });
  return response.json();
};

export const getChatSessions = async () => {
  const response = await apiRequest('GET', '/api/chat/sessions');
  return response.json();
};

// Study Plans API
export const createStudyPlan = async (subjects: string[], deadline: string, level: string) => {
  const response = await apiRequest('POST', '/api/study-plans', {
    subjects,
    deadline,
    level,
  });
  return response.json();
};

export const getStudyPlans = async () => {
  const response = await apiRequest('GET', '/api/study-plans');
  return response.json();
};

// Mind Maps API
export const createMindMap = async (title: string, subject: string, topic: string) => {
  const response = await apiRequest('POST', '/api/mind-maps', {
    title,
    subject,
    topic,
  });
  return response.json();
};

export const getMindMaps = async () => {
  const response = await apiRequest('GET', '/api/mind-maps');
  return response.json();
};

// Subjects API
export const createSubject = async (name: string, color: string, icon: string) => {
  const response = await apiRequest('POST', '/api/subjects', {
    name,
    color,
    icon,
  });
  return response.json();
};

export const getSubjects = async () => {
  const response = await apiRequest('GET', '/api/subjects');
  return response.json();
};

// AI Explanation API
export const explainConcept = async (concept: string, level: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'): Promise<ExplanationResponse> => {
  const response = await apiRequest('POST', '/api/explain', {
    concept,
    level,
  });
  return response.json();
};

// Activities API
export const getActivities = async (limit?: number) => {
  const url = limit ? `/api/activities?limit=${limit}` : '/api/activities';
  const response = await apiRequest('GET', url);
  return response.json();
};

// Dashboard Stats API
export const getDashboardStats = async () => {
  const response = await apiRequest('GET', '/api/dashboard/stats');
  return response.json();
};
