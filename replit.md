# replit.md

## Overview

ABSAaa is an AI-Based Study Assistant designed to help students upload documents, create flashcards, generate personalized study plans, and interact with AI for enhanced learning experiences. The application supports document processing with OCR capabilities, automated content summarization, spaced repetition learning, and visual concept mapping.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **State Management**: TanStack Query for server state and React hooks for local state
- **Routing**: Wouter for client-side routing
- **Theme System**: Custom theme provider with light/dark mode switching

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured route handlers
- **File Processing**: Multer for file uploads with support for PDFs, DOCX, PPTX, TXT, and image files
- **Session Management**: Express sessions with PostgreSQL session store
- **Error Handling**: Centralized error handling middleware with structured responses

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle Kit for migrations and schema definition
- **File Storage**: Local file system storage for uploaded documents
- **Data Validation**: Zod schemas integrated with Drizzle for type-safe database operations

### Authentication and Authorization
- **User Management**: Simple username/password authentication system
- **Session Storage**: PostgreSQL-backed session management using connect-pg-simple
- **User Context**: Hardcoded user ID ("user1") for development - authentication system needs implementation

### Core Features Architecture
- **Document Processing**: Multi-format file upload with text extraction capabilities
- **OCR Integration**: Tesseract.js for handwritten text recognition from images
- **AI Processing**: OpenAI GPT-4o integration for text summarization, flashcard generation, and chat functionality
- **Spaced Repetition**: Custom algorithm for flashcard review scheduling
- **Study Planning**: AI-generated personalized study schedules with progress tracking
- **Mind Mapping**: Visual concept mapping with JSON-based data structure

## External Dependencies

### AI Services
- **OpenAI API**: GPT-4o model for natural language processing, content summarization, flashcard generation, concept explanation, and conversational AI
- **Tesseract.js**: Client-side OCR library for extracting text from images and handwritten notes

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database access layer with automatic migration support

### UI and Styling
- **Shadcn/ui**: Pre-built accessible UI components
- **Radix UI**: Headless UI primitives for complex interactions
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Fast build tool with hot module replacement
- **TanStack Query**: Data fetching and caching library
- **React Hook Form**: Form validation and management
- **Class Variance Authority**: Type-safe component variants

### File Processing
- **Multer**: Multipart form data handling for file uploads
- **Various file parsers**: Support for PDF, DOCX, PPTX text extraction (implementation pending)

### Utilities
- **Date-fns**: Date manipulation and formatting
- **Nanoid**: Unique ID generation
- **Wouter**: Lightweight React router
- **Clsx**: Conditional CSS class composition