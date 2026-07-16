import "dotenv/config";
import { pool } from "../server/db.ts";
import { sql } from "drizzle-orm";
import { db } from "../server/db.ts";
import * as schema from "../shared/schema.ts";

async function main() {
  console.log("Pushing schema to database...");
  try {
    // Create users table manually if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "username" text NOT NULL UNIQUE,
        "password" text NOT NULL,
        "email" text,
        "created_at" timestamp DEFAULT now()
      );
      
      CREATE TABLE IF NOT EXISTS "documents" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" varchar NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "filename" text NOT NULL,
        "original_name" text NOT NULL,
        "file_type" text NOT NULL,
        "file_size" integer NOT NULL,
        "extracted_text" text,
        "summary" text,
        "uploaded_at" timestamp DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS "flashcards" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" varchar NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "document_id" varchar REFERENCES "documents"("id") ON DELETE SET NULL,
        "subject" text NOT NULL,
        "front" text NOT NULL,
        "back" text NOT NULL,
        "difficulty" integer DEFAULT 1,
        "next_review" timestamp DEFAULT now(),
        "review_count" integer DEFAULT 0,
        "correct_count" integer DEFAULT 0,
        "created_at" timestamp DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS "study_plans" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" varchar NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "title" text NOT NULL,
        "subject" text NOT NULL,
        "deadline" timestamp,
        "schedule" jsonb,
        "progress" integer DEFAULT 0,
        "is_active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS "chat_sessions" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" varchar NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "title" text NOT NULL,
        "messages" jsonb DEFAULT '[]',
        "context_documents" jsonb DEFAULT '[]',
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS "mind_maps" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" varchar NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "title" text NOT NULL,
        "subject" text NOT NULL,
        "data" jsonb NOT NULL,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS "subjects" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" varchar NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "name" text NOT NULL,
        "color" text NOT NULL,
        "icon" text NOT NULL,
        "progress" integer DEFAULT 0,
        "created_at" timestamp DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS "activities" (
        "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" varchar NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "type" text NOT NULL,
        "description" text NOT NULL,
        "related_id" varchar,
        "created_at" timestamp DEFAULT now()
      );
    `);
    console.log("Schema pushed successfully!");
  } catch (error) {
    console.error("Error pushing schema:", error);
  } finally {
    process.exit(0);
  }
}

main();
