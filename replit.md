# Document Conversion App

## Overview

A web application for converting documents between multiple formats (PDF, DOCX, XLSX, JPG, PNG, TXT). The app provides a drag-and-drop interface for file uploads and processes conversions server-side, allowing users to download converted files instantly. Built with a focus on speed, security, and user experience, following Material Design principles and modern SaaS file handling patterns.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**Routing**: Wouter for client-side routing (lightweight React router alternative)

**UI Component Library**: shadcn/ui components built on Radix UI primitives
- Provides accessible, customizable components following the "New York" style variant
- Uses Tailwind CSS for styling with a custom design system
- Theme configuration supports light/dark modes with HSL color definitions

**State Management**: 
- TanStack Query (React Query) for server state management and caching
- Custom hooks for UI interactions (toast notifications, mobile detection)
- React Hook Form with Zod for form validation (via @hookform/resolvers)

**File Upload**: react-dropzone for drag-and-drop file upload functionality

**Design System**:
- Typography: Inter font family from Google Fonts
- Spacing: Tailwind's standard spacing scale (2, 4, 6, 8, 12, 16, 20, 24)
- Custom color palette based on neutral base with primary accent colors
- Consistent border radius and shadow definitions

**Key Design Decisions**:
- Component-based architecture with reusable UI primitives
- Path aliases (@/, @shared, @assets) for cleaner imports
- Responsive design with mobile-first approach
- Focus on accessibility through Radix UI primitives

### Backend Architecture

**Framework**: Express.js with TypeScript (Node.js)

**Development vs Production**:
- Development mode: Uses Vite dev server middleware for HMR and SSR
- Production mode: Serves pre-built static files from dist/public directory
- Separate entry points (index-dev.ts, index-prod.ts) for environment-specific setup

**File Processing**:
- Multer middleware for handling multipart/form-data file uploads
- File size limit: 50MB per upload
- Temporary storage in uploads/ directory during processing
- Converted files stored in converted/ directory

**Document Conversion Engine**:
- PDF operations: pdf-lib for creation, pdf-parse for text extraction
- DOCX: mammoth for reading, docx library for creation
- XLSX: xlsx (SheetJS) for spreadsheet operations
- Images: sharp for image format conversions
- Text extraction and conversion to various formats

**Storage Strategy**:
- Currently using in-memory storage (MemStorage class) for conversion metadata
- Designed with IStorage interface for easy migration to persistent database
- File system used for actual file storage during conversion process

**API Design**:
- RESTful endpoint: POST /api/convert
- Accepts multipart form data with file and targetFormat
- Returns conversion metadata including status and file paths
- Error handling for unsupported formats and file size violations

### Data Model

**Conversion Schema** (defined in shared/schema.ts):
- id: UUID primary key
- originalFilename: Name of uploaded file
- originalFormat: Source file format (pdf, docx, xlsx, jpg, png, txt)
- targetFormat: Desired output format
- originalSize: Human-readable file size
- convertedSize: Size of converted file
- status: Conversion status (pending, completed, failed)
- convertedContent: Extracted or converted content
- filePath: Path to original uploaded file
- convertedFilePath: Path to converted output file
- createdAt: Timestamp

**Format Support Matrix**:
- PDF → txt, docx
- DOCX → pdf, txt
- XLSX → csv, txt
- JPG → png, pdf
- PNG → jpg, pdf
- TXT → pdf, docx

**Schema Validation**: Zod schemas with Drizzle integration for type-safe data operations

### Database Configuration

**ORM**: Drizzle ORM configured for PostgreSQL (via @neondatabase/serverless)

**Migration Setup**:
- Migrations stored in ./migrations directory
- Schema definitions in shared/schema.ts
- PostgreSQL dialect with connection pooling support

**Current State**: Schema is defined and ready, but application uses in-memory storage by default. Database integration requires DATABASE_URL environment variable and running migrations.

**Migration Path**: The IStorage interface allows seamless transition from MemStorage to database-backed storage without changing business logic.

## External Dependencies

### Third-Party Services

**Database**: 
- Neon Database (serverless PostgreSQL) configured but optional
- Connection string required via DATABASE_URL environment variable
- Session storage support via connect-pg-simple for PostgreSQL-backed sessions

### Core Libraries

**File Processing**:
- mammoth: Extract text from DOCX files
- xlsx (SheetJS): Excel/spreadsheet operations
- pdf-lib: PDF creation and manipulation
- pdf-parse: Extract text content from PDFs
- sharp: High-performance image processing
- docx: Create Word documents programmatically

**Frontend Framework**:
- React 18+ with TypeScript
- Vite for build tooling and development server
- Wouter for routing
- TanStack Query for data fetching

**UI Components**:
- Radix UI: Accessible component primitives (20+ component packages)
- Tailwind CSS: Utility-first styling
- class-variance-authority: Type-safe variant management
- lucide-react: Icon library

**Form Handling**:
- react-hook-form: Form state management
- zod: Schema validation
- @hookform/resolvers: Integration between react-hook-form and Zod

**Development Tools**:
- tsx: TypeScript execution for development
- esbuild: Fast production bundling
- Replit-specific plugins for development experience

### Build and Deployment

**Build Process**:
1. Frontend: Vite bundles React app to dist/public
2. Backend: esbuild bundles Express server to dist/index.js
3. Platform: Node.js, ESM modules

**Environment Requirements**:
- Node.js runtime
- Optional: PostgreSQL database (Neon or compatible)
- File system access for uploads and conversions

**Scripts**:
- dev: Development mode with hot reload
- build: Production build for both client and server
- start: Run production server
- db:push: Push schema changes to database