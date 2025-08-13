# Overview

MWAKENYA is an AI-powered academic question-solving web application that allows users to take photos of academic questions and receive detailed, human-like answers. The platform supports questions from elementary to PhD level across multiple subjects including mathematics, science, geography, and literature. The application uses OpenAI's GPT-4o model for image analysis and question solving, integrated with Stripe for premium subscriptions and built on a modern full-stack architecture.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built as a Single Page Application (SPA) using React with TypeScript. The UI framework leverages shadcn/ui components built on top of Radix UI primitives and styled with Tailwind CSS. The application uses Wouter for client-side routing and React Query (TanStack Query) for state management and API calls. The design follows a mobile-first approach with responsive layouts optimized for photo capture workflows.

## Backend Architecture
The backend uses Express.js with TypeScript running on Node.js. The server follows a RESTful API design pattern with middleware for authentication, request logging, and error handling. Routes are modularly organized with separation of concerns between authentication, question processing, and subscription management. The application uses session-based authentication with PostgreSQL session storage.

## Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes core entities: users (with Replit Auth integration), questions (with image URLs and AI-generated answers), usage tracking (for rate limiting), and sessions (for authentication state). The database is configured for Neon serverless PostgreSQL deployment.

## Authentication System
Authentication is handled through Replit's OpenID Connect (OIDC) system using Passport.js with the OpenID Client strategy. The system supports automatic user provisioning, session management with PostgreSQL storage, and integrates with the subscription system for premium user identification. Session cookies are configured with security best practices including HTTP-only and secure flags.

## AI Integration
The application integrates with OpenAI's GPT-4o model for image analysis and question solving. The AI service extracts text from uploaded images, identifies academic subjects, generates detailed educational answers, and provides confidence ratings. The system includes error handling for API failures and supports both single and bulk question processing workflows.

## File Upload System
File uploads are handled using Multer middleware with memory storage for temporary processing. The system validates file types (images only), enforces size limits (10MB), and processes images as base64 for AI analysis. Uploaded images are stored as URLs in the database for question history tracking.

## Payment Processing
Stripe integration handles subscription management with support for multiple plan types (daily, weekly, monthly). The system includes secure payment processing, webhook handling for subscription updates, customer management, and automatic subscription status synchronization with user accounts.

## Rate Limiting
Usage tracking is implemented at the database level with daily limits for free users. The system tracks question counts per user per day and enforces limits before allowing new question submissions. Premium users have unlimited access, with subscription status validation for each request.

# External Dependencies

## Core Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **OpenAI API**: GPT-4o model for image analysis and question answering
- **Stripe**: Payment processing and subscription management
- **Replit Auth**: OpenID Connect authentication service

## Development Tools
- **Vite**: Frontend build tool and development server
- **Drizzle Kit**: Database schema management and migrations
- **TypeScript**: Type safety across frontend and backend
- **Tailwind CSS**: Utility-first CSS framework

## UI Libraries
- **Radix UI**: Accessible component primitives
- **shadcn/ui**: Pre-built component library
- **Lucide React**: Icon system
- **React Hook Form**: Form state management

## Backend Libraries
- **Express.js**: Web application framework
- **Passport.js**: Authentication middleware
- **Multer**: File upload handling
- **React Query**: Server state management
- **Wouter**: Lightweight routing for React