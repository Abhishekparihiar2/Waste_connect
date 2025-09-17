# WasteConnect - Construction Material Exchange Platform

## Overview

WasteConnect is a modern web application designed to facilitate the exchange of surplus construction materials between users in the construction industry. The platform enables "Material Owners" to list surplus materials and "Material Seekers" to discover and access these listings through efficient search and filtering capabilities. Built with sustainability in mind, the platform promotes a circular economy by treating construction waste as valuable resources.

The application serves multiple user segments including small-scale contractors, large construction companies, demolition firms, landscape architects, and individual homeowners. Core functionality includes user management, material listings with photo uploads, location-based search, messaging between users, and comprehensive filtering options.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built as a Single Page Application (SPA) using React with TypeScript. The architecture leverages modern React patterns including:
- **Component-based design** using functional components with hooks
- **Routing** implemented with Wouter for lightweight client-side navigation
- **State management** through React Query (TanStack Query) for server state and React hooks for local state
- **Styling** using Tailwind CSS with a custom design system based on construction industry aesthetics
- **UI components** built with Radix UI primitives and shadcn/ui for consistent, accessible interfaces
- **Form handling** using React Hook Form with Zod validation

The frontend follows a feature-based organization with shared components, hooks, and utilities. The build system uses Vite for fast development and optimized production builds.

### Backend Architecture
The server follows a traditional REST API architecture built with Express.js and TypeScript:
- **Route-based organization** with centralized route registration
- **Middleware pattern** for authentication, logging, and error handling
- **Controller-service pattern** through the storage abstraction layer
- **Request/response logging** for debugging and monitoring
- **Error handling** with standardized error responses and status codes

Authentication is handled through Replit's OpenID Connect integration with session-based storage, providing seamless user management for the Replit ecosystem.

### Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations:
- **Schema-first approach** with TypeScript types generated from database schema
- **Relational design** with proper foreign key relationships between users, categories, listings, and messages
- **Session storage** using PostgreSQL for authentication persistence
- **Connection pooling** through Neon's serverless PostgreSQL adapter for scalability

Key database entities include users, categories, listings, conversations, and messages, with proper indexing for search performance.

### Authentication and Authorization
The authentication system is built around Replit's OAuth 2.0 / OpenID Connect integration:
- **OAuth flow** handling with automatic user provisioning
- **Session-based authentication** with secure HTTP-only cookies
- **User profile management** with automatic syncing from Replit identity provider
- **Protected routes** with middleware-based authorization checks
- **Token refresh** handled automatically by the OpenID client

Authorization is role-based with authenticated users having access to create listings, send messages, and manage their profiles.

### Search and Filtering System
The search functionality implements multiple filtering criteria:
- **Full-text search** across listing titles and descriptions
- **Category-based filtering** with predefined material categories
- **Location-based search** with geographical filtering
- **Price range filtering** including free materials
- **Material condition filtering** (new, used, reclaimed)
- **Pagination** for efficient large dataset handling

### Messaging System
Real-time communication between users is facilitated through:
- **Conversation-based messaging** linking users and specific listings
- **Message threading** for organized communication
- **Unread message tracking** for user notification
- **User-to-user direct messaging** for material inquiries

## External Dependencies

### Database and Storage
- **Neon PostgreSQL** - Serverless PostgreSQL database hosting
- **Drizzle ORM** - Type-safe database ORM with migration support
- **connect-pg-simple** - PostgreSQL session store for authentication

### Authentication Services
- **Replit OpenID Connect** - OAuth 2.0 authentication provider
- **OpenID Client** - OAuth client library for token management
- **Passport.js** - Authentication middleware for session handling

### Frontend Libraries
- **React** - Core UI framework with hooks and context
- **Radix UI** - Accessible, unstyled UI component primitives
- **TanStack Query** - Server state management and caching
- **React Hook Form** - Form validation and handling
- **Wouter** - Lightweight client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library for consistent iconography

### Build and Development Tools
- **Vite** - Frontend build tool and development server
- **TypeScript** - Type safety across the entire application
- **ESBuild** - Fast JavaScript bundler for production builds
- **Replit Development Plugins** - Integration with Replit's development environment

### Validation and Schema
- **Zod** - Runtime type validation and schema definition
- **Drizzle Zod** - Integration between database schema and Zod validation

The application is designed to be deployed on Replit's infrastructure with automatic environment provisioning and seamless integration with Replit's authentication system.