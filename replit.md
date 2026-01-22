# ProConnect - Professional Networking Platform

## Overview

ProConnect is a LinkedIn-style professional networking platform that enables users to build professional profiles, connect with others, find jobs, and engage with content. The application features user profiles with work experience and education, company pages, job listings with applications, a social feed with posts and comments, and a connection/networking system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state caching and synchronization
- **Styling**: Tailwind CSS with CSS custom properties for theming (light/dark mode support)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Build Tool**: Vite for development and production builds

The frontend follows a page-based structure with reusable components. Pages include Home (feed), Profile, Jobs, Network, Companies, and Search. Components are organized into feature-specific components (post-card, job-card, user-card) and shared UI primitives.

### Backend Architecture
- **Framework**: Express.js 5 with TypeScript
- **HTTP Server**: Node.js HTTP server wrapping Express
- **Session Management**: express-session with MemoryStore (development) or connect-pg-simple (production-ready)
- **API Design**: RESTful JSON API under `/api/*` routes

The server handles authentication, CRUD operations for all entities, and serves the static frontend in production. In development, Vite middleware provides hot module replacement.

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` - shared between frontend and backend
- **Migrations**: Drizzle Kit for database migrations (`drizzle-kit push`)
- **Validation**: Zod schemas generated from Drizzle schemas via drizzle-zod

The storage layer uses an interface pattern (`IStorage`) allowing for easy swapping between in-memory storage (development) and database storage (production).

### Database Schema
Core entities include:
- **Users**: Professional profiles with headline, bio, location, photos
- **WorkExperiences**: Employment history linked to users
- **Educations**: Academic background
- **Skills**: User skills with endorsement support
- **Connections**: Bidirectional connection requests with pending/accepted status
- **Companies**: Company pages with founder, industry, size
- **Jobs**: Job postings linked to companies
- **JobApplications**: User applications to jobs
- **Posts**: Social feed content with author
- **PostLikes/Comments**: Engagement on posts

### Authentication
- Session-based authentication using express-session
- Sessions stored in memory during development
- User passwords stored in database (should be hashed in production)
- Session cookie with 24-hour expiration
- Security: All user objects are sanitized before being sent to clients (password field removed from API responses)

## Recent Changes (January 2026)
- Implemented complete full-stack professional networking platform
- Fixed critical security vulnerability: password field now removed from all API responses
- All user-related API endpoints return sanitized user objects without password
- Improved null handling for user display names throughout the UI

### Build System
- **Development**: `tsx` for TypeScript execution with Vite dev server
- **Production Build**: 
  - Frontend: Vite builds to `dist/public`
  - Backend: esbuild bundles server to `dist/index.cjs`
  - Select dependencies are bundled to reduce cold start times

## External Dependencies

### Database
- **PostgreSQL**: Primary database, configured via `DATABASE_URL` environment variable
- **Drizzle ORM**: Database access and query building

### UI Framework
- **Radix UI**: Headless UI primitives for accessible components
- **shadcn/ui**: Pre-styled component library
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

### State & Data Fetching
- **TanStack Query**: Server state management and caching
- **Zod**: Runtime validation for API requests

### Development Tools
- **Vite**: Frontend build tool and dev server
- **TypeScript**: Type checking across full stack
- **Replit plugins**: Development banner, error overlay, cartographer for Replit environment