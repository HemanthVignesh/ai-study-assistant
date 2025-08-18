import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface SummarizeResponse {
  summary: string;
  keyPoints: string[];
  concepts: string[];
}

export interface FlashcardResponse {
  flashcards: Array<{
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

export interface StudyPlanResponse {
  title: string;
  schedule: Array<{
    day: number;
    topics: string[];
    duration: number;
    activities: string[];
  }>;
  milestones: string[];
}

export async function summarizeText(text: string): Promise<SummarizeResponse> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return {
        summary: "AI summarization service is currently unavailable. Please try again later.",
        keyPoints: ["Service unavailable"],
        concepts: [],
      };
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at summarizing educational content. Provide a clear summary, key points, and main concepts. Respond with JSON in this format: { 'summary': string, 'keyPoints': string[], 'concepts': string[] }",
        },
        {
          role: "user",
          content: `Please summarize this text and extract key points and concepts:\n\n${text}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content!);
    return {
      summary: result.summary,
      keyPoints: result.keyPoints || [],
      concepts: result.concepts || [],
    };
  } catch (error) {
    console.error("OpenAI API Error:", error);
    return {
      summary: "Unable to generate summary at this time. Please try again later.",
      keyPoints: ["Technical error occurred"],
      concepts: [],
    };
  }
}

export async function generateFlashcards(text: string, subject: string): Promise<FlashcardResponse> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return { flashcards: [] };
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at creating educational flashcards. Create 5-10 flashcards from the given content. Each flashcard should have a clear question/prompt on the front and a comprehensive answer on the back. Rate difficulty from 1-5. Respond with JSON in this format: { 'flashcards': [{ 'front': string, 'back': string, 'difficulty': number }] }",
        },
        {
          role: "user",
          content: `Create flashcards for ${subject} from this content:\n\n${text}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content!);
    return {
      flashcards: result.flashcards || [],
    };
  } catch (error) {
    console.error("OpenAI API Error:", error);
    return { flashcards: [] };
  }
}

export async function explainConcept(concept: string, level: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'): Promise<ExplanationResponse> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert educator. Explain concepts at the ${level} level with real-world examples and analogies. Respond with JSON in this format: { 'explanation': string, 'examples': string[], 'difficulty': '${level}' }`,
        },
        {
          role: "user",
          content: `Explain the concept of "${concept}" at a ${level} level with examples.`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content!);
    return {
      explanation: result.explanation,
      examples: result.examples || [],
      difficulty: level,
    };
  } catch (error) {
    throw new Error("Failed to explain concept: " + (error as Error).message);
  }
}

export async function createStudyPlan(subjects: string[], deadline: Date, currentLevel: string): Promise<StudyPlanResponse> {
  try {
    const daysUntilDeadline = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert study planner. Create a personalized study schedule with daily activities, topics, and milestones. Respond with JSON in this format: { 'title': string, 'schedule': [{ 'day': number, 'topics': string[], 'duration': number, 'activities': string[] }], 'milestones': string[] }",
        },
        {
          role: "user",
          content: `Create a ${daysUntilDeadline}-day study plan for subjects: ${subjects.join(', ')}. Student level: ${currentLevel}. Include daily topics, study duration (in minutes), activities, and weekly milestones.`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content!);
    return {
      title: result.title || `Study Plan for ${subjects.join(', ')}`,
      schedule: result.schedule || [],
      milestones: result.milestones || [],
    };
  } catch (error) {
    throw new Error("Failed to create study plan: " + (error as Error).message);
  }
}

export async function chatWithAI(messages: Array<{ role: 'user' | 'assistant'; content: string }>, context?: string): Promise<string> {
  try {
    // Check if API key is available
    if (!process.env.OPENAI_API_KEY) {
      return "I'm sorry, but I'm currently unable to respond as the AI service is not configured. Please try again later or contact support for assistance.";
    }

    const systemMessage = context 
      ? `You are an AI study assistant. Use this context to help answer questions: ${context}`
      : "You are an AI study assistant. Help students learn by providing clear explanations, examples, and guidance.";

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemMessage },
        ...messages,
      ],
    });

    return response.choices[0].message.content!;
  } catch (error) {
    console.error("OpenAI API Error:", error);
    return "I'm experiencing some technical difficulties right now. Please try asking your question again, or I can help you with other study features like flashcards and document management.";
  }
}

export async function generateMindMapData(topic: string, subject: string): Promise<any> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at creating mind maps. Create a hierarchical mind map structure with a central topic and connected subtopics. Respond with JSON in this format: { 'central': string, 'branches': [{ 'title': string, 'subtopics': string[], 'connections': string[] }] }",
        },
        {
          role: "user",
          content: `Create a mind map for the topic "${topic}" in the subject of ${subject}. Include main branches and their subtopics.`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content!);
    return result;
  } catch (error) {
    throw new Error("Failed to generate mind map: " + (error as Error).message);
  }
}
