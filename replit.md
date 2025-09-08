# StudyMate AI - Korean AI Learning Assistant Platform

## Overview

StudyMate AI is a comprehensive educational platform designed for Korean students from middle school to university level. The platform provides AI-powered learning assistance with grade-level appropriate content generation, real-time document creation, and collaborative features. Built with modern web technologies, it offers both Claude and GPT model integrations with cost-optimized caching systems.

**Recent Changes (January 8, 2025):**
- Successfully imported GitHub project to Replit environment
- Configured Next.js for port 5000 with proper host settings (0.0.0.0)
- Modified middleware to handle missing Supabase environment variables gracefully
- Installed Ollama for local AI model support (though models need to be downloaded separately)
- Set up deployment configuration for autoscale deployment
- Project is now running successfully in development mode

## User Preferences

Preferred communication style: Simple, everyday language (Korean preferred).

## System Architecture

### Frontend Architecture
- **Framework**: Next.js 15+ with TypeScript and App Router
- **UI Framework**: Tailwind CSS with shadcn/ui component library
- **State Management**: Zustand for client-side state and React Context for artifacts
- **Animations**: Framer Motion for smooth transitions and interactions
- **Theme System**: next-themes with dark/light mode support and custom color schemes

### Backend Architecture
- **Runtime**: Node.js with Next.js API routes
- **Database**: Supabase for PostgreSQL with real-time subscriptions
- **Authentication**: Supabase Auth with email/password and social providers
- **File Storage**: Supabase Storage for document and media files
- **Caching**: Multi-tier caching with Upstash Redis and database-level caching

### AI Integration Architecture
- **Primary Models**: Anthropic Claude 3 Haiku and OpenAI GPT models
- **Local LLM Support**: Ollama integration for offline usage with grade-specific model selection
- **Cost Optimization**: 3-layer caching system (Redis → Database → API) achieving 70%+ cache hit rates
- **Grade-Level Adaptation**: Dynamic prompt engineering and vocabulary adjustment based on student level
- **Document Processing**: Intelligent content filtering and formatting for different academic levels

### Real-time Features
- **Collaborative Editing**: WebSocket-based real-time document collaboration
- **Live Preview**: Split-screen artifacts system similar to Claude's interface
- **Streaming Responses**: Server-sent events for real-time AI response streaming
- **Auto-save**: Debounced automatic saving with conflict resolution

### Document Generation System
- **Export Formats**: PowerPoint (PPTX), Word (DOCX), PDF generation
- **Template Engine**: Grade-specific templates for presentations, reports, and letters
- **Academic Sources**: Integration with arXiv and PubMed for research materials
- **Citation Management**: Automatic citation formatting in multiple academic styles

### Security and Performance
- **Middleware**: Custom authentication and route protection
- **Rate Limiting**: API usage controls and budget management
- **Error Boundaries**: Comprehensive error handling with graceful fallbacks
- **Code Splitting**: Dynamic imports for optimal bundle sizes
- **SSR/SSG**: Strategic server-side rendering for performance

## External Dependencies

### Core Infrastructure
- **Supabase**: PostgreSQL database, authentication, real-time subscriptions, and file storage
- **Vercel**: Hosting platform with edge functions and CDN
- **Upstash Redis**: High-performance caching layer for API optimization

### AI and ML Services
- **Anthropic Claude API**: Primary AI model for content generation and chat
- **OpenAI API**: Alternative AI model with GPT-4 support
- **Ollama**: Local LLM runtime for offline AI capabilities

### Academic and Research APIs
- **arXiv API**: Academic paper search and retrieval for STEM subjects
- **PubMed API**: Medical and life sciences research paper access
- **Korean Academic Databases**: Integration with domestic research sources

### Document Processing
- **PptxGenJS**: PowerPoint generation library for presentations
- **jsPDF**: PDF document creation and export
- **docx**: Microsoft Word document generation
- **Mammoth**: Word document parsing and conversion

### UI and Experience
- **Radix UI**: Accessible component primitives for complex interactions
- **React Hook Form**: Form validation and state management
- **Monaco Editor**: Code editing capabilities with syntax highlighting
- **React Markdown**: Markdown rendering with math and code support

### Development and Analytics
- **Next Bundle Analyzer**: Bundle size optimization and analysis
- **Highlight.js**: Syntax highlighting for code blocks
- **KaTeX**: Mathematical expression rendering
- **date-fns**: Date manipulation and formatting utilities

### File Processing
- **html2canvas**: Screenshot generation for document previews
- **file-saver**: Client-side file download functionality
- **PDF-parse**: PDF text extraction for document analysis