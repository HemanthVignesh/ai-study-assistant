import * as fs from "fs";
import { GoogleGenAI } from "@google/genai";

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function summarizeArticle(text: string): Promise<string> {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return "AI summarization service is currently unavailable. Please try again later.";
        }

        const prompt = `Please summarize the following text concisely while maintaining key points:\n\n${text}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text || "Something went wrong";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Unable to generate summary at this time. Please try again later.";
    }
}

export interface Sentiment {
    rating: number;
    confidence: number;
}

export async function analyzeSentiment(text: string): Promise<Sentiment> {
    try {
        const systemPrompt = `You are a sentiment analysis expert. 
Analyze the sentiment of the text and provide a rating
from 1 to 5 stars and a confidence score between 0 and 1.
Respond with JSON in this format: 
{'rating': number, 'confidence': number}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json",
                responseSchema: {
                    type: "object",
                    properties: {
                        rating: { type: "number" },
                        confidence: { type: "number" },
                    },
                    required: ["rating", "confidence"],
                },
            },
            contents: text,
        });

        const rawJson = response.text;

        if (rawJson) {
            const data: Sentiment = JSON.parse(rawJson);
            return data;
        } else {
            throw new Error("Empty response from model");
        }
    } catch (error) {
        throw new Error(`Failed to analyze sentiment: ${error}`);
    }
}

export async function analyzeImage(imagePath: string): Promise<string> {
    try {
        const imageBytes = fs.readFileSync(imagePath);

        const contents = [
            {
                inlineData: {
                    data: imageBytes.toString("base64"),
                    mimeType: "image/jpeg",
                },
            },
            `Analyze this image in detail and describe its key elements, context,
and any notable aspects. Focus on educational content, text, diagrams, or study materials if present.`,
        ];

        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: contents,
        });

        return response.text || "";
    } catch (error) {
        throw new Error(`Failed to analyze image: ${error}`);
    }
}

export async function generateFlashcardsFromImage(imagePath: string): Promise<Array<{question: string, answer: string}>> {
    try {
        const imageBytes = fs.readFileSync(imagePath);

        const contents = [
            {
                inlineData: {
                    data: imageBytes.toString("base64"),
                    mimeType: "image/jpeg",
                },
            },
            `Analyze this image and extract key educational concepts to create flashcards. 
Generate 3-5 flashcards based on the content shown in the image.
Focus on important facts, definitions, processes, or concepts.
Respond with JSON in this format:
[{"question": "What is...", "answer": "...explanation..."}]`,
        ];

        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            question: { type: "string" },
                            answer: { type: "string" },
                        },
                        required: ["question", "answer"],
                    },
                },
            },
            contents: contents,
        });

        const rawJson = response.text;
        if (rawJson) {
            return JSON.parse(rawJson);
        }
        return [];
    } catch (error) {
        console.error("Failed to generate flashcards from image:", error);
        return [];
    }
}

export async function explainConcept(concept: string, level: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'): Promise<string> {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return "AI explanation service is currently unavailable. Please try again later.";
        }

        const levelPrompts = {
            beginner: "Explain this concept in simple terms that a beginner can understand. Use analogies and examples.",
            intermediate: "Provide a detailed explanation suitable for someone with some background knowledge.",
            advanced: "Give an in-depth explanation with technical details and nuanced aspects."
        };

        const prompt = `${levelPrompts[level]} Concept to explain: ${concept}`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text || "Unable to explain concept at this time.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        return "Unable to explain concept at this time. Please try again later.";
    }
}

export async function generateStudyPlan(subject: string, duration: string, goals: string): Promise<any> {
    const prompt = `Create a personalized study plan for the following:
Subject: ${subject}
Duration: ${duration}
Goals: ${goals}

Generate a detailed study plan with daily tasks, milestones, and recommended resources.
Respond with JSON in this format:
{
  "title": "Study Plan Title",
  "subject": "${subject}",
  "duration": "${duration}",
  "goals": ["goal1", "goal2"],
  "schedule": [
    {
      "week": 1,
      "tasks": ["task1", "task2"],
      "milestone": "milestone description"
    }
  ],
  "resources": ["resource1", "resource2"]
}`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            config: {
                responseMimeType: "application/json",
            },
            contents: prompt,
        });

        const rawJson = response.text;
        if (rawJson) {
            return JSON.parse(rawJson);
        }
        return null;
    } catch (error) {
        throw new Error(`Failed to generate study plan: ${error}`);
    }
}