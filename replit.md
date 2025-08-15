# Overview

This is a document verification system built with React and Express.js that processes identity documents through OCR text extraction, fuzzy matching, and AI-powered analysis. The application follows a three-step onboarding process where users enter their personal details, upload identity documents, and receive automated verification results.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes (August 15, 2025)

## Enhanced Features Implemented
- **Photo Upload & AI Verification**: Customers can now upload photos which are verified against submitted documents using OpenAI GPT-4o vision capabilities
- **Date Format Update**: Changed date of birth format from YYYY-MM-DD to DD-MM-YYYY as requested (e.g., 22-03-1998)
- **Email/Mobile OTP Verification**: Implemented comprehensive OTP system with SendGrid email integration and SMS simulation
- **Enhanced Document Processing**: Added support for document type classification (DOCUMENT vs PHOTO)
- **Improved Fuzzy Matching**: Updated algorithm to handle DD-MM-YYYY date format with multiple format variations
- **Error Toast Notification System**: Comprehensive user-friendly error handling with specialized toast notifications for different error types
- **Global Error Boundary**: React error boundary component to catch and display application crashes gracefully

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui styling system
- **State Management**: TanStack React Query for server state management
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **File Handling**: Multer middleware for document uploads with local file storage
- **Development**: Hot module replacement via Vite integration in development mode

## Data Storage
- **Database**: PostgreSQL using Neon serverless for cloud hosting
- **Schema**: Four main tables - users, customers, documents, and verification results
- **ORM**: Drizzle ORM with schema validation using Zod for runtime type safety
- **File Storage**: Local filesystem storage for uploaded documents in uploads directory

## Document Processing Pipeline
- **OCR Processing**: Tesseract.js for text extraction from images and PDFs
- **PDF Handling**: pdf2pic library converts PDF pages to images before OCR processing
- **Fuzzy Matching**: Custom algorithm compares extracted text against customer data
- **AI Verification**: OpenAI GPT-4o provides intelligent analysis of unclear matches

## External Dependencies
- **Database**: Neon PostgreSQL serverless database
- **OCR Service**: Tesseract.js for optical character recognition
- **AI Service**: OpenAI API for intelligent document verification analysis
- **PDF Processing**: pdf2pic for PDF to image conversion
- **UI Components**: Radix UI primitives with shadcn/ui component system
- **Image Processing**: Sharp library for image optimization and manipulation