# StudyMate AI

## Overview

StudyMate AI is an AI-powered learning assistant platform designed for Korean students from middle school to university level. The application provides personalized educational support through AI-driven chat, document generation (PPT, reports, letters), and academic resource management. Built with Next.js 15 and TypeScript, the platform focuses on cost-effective operation with advanced caching strategies and budget management systems.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: Next.js 15.5 with TypeScript and App Router
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for grade-specific themes
- **State Management**: Zustand for artifact state management
- **Animation**: Framer Motion for smooth UI transitions
- **Code Editor**: Monaco Editor with grade-appropriate templates

### Backend Architecture
- **Authentication & Database**: Supabase for user management, session handling, and data persistence
- **AI Integration**: Multi-model support with Anthropic Claude 3 Haiku as primary model for cost optimization
- **Caching Strategy**: Three-tier caching system:
  - L1: Upstash Redis for 10ms response times
  - L2: Supabase database caching for 50ms responses  
  - L3: Direct AI API calls as fallback
- **Document Processing**: Server-side document generation using PptxGenJS, jsPDF, and DOCX libraries
- **File Upload**: Drag-and-drop file processing with support for PDF, Word, and images

### Data Architecture
- **Grade-Level Adaptation**: Dynamic content filtering and vocabulary adjustment based on student grade (middle/high/university)
- **Conversation Management**: Structured chat history with artifact attachment support
- **Document Templates**: Pre-built templates for different document types and grade levels
- **Training Data**: JSONL format training samples for grade-specific content generation

### Security & Performance
- **Middleware**: Supabase authentication middleware for route protection
- **Error Handling**: Comprehensive error boundaries and graceful degradation
- **Bundle Optimization**: Code splitting with dynamic imports for performance
- **Real-time Features**: WebSocket support for collaborative editing (infrastructure ready)

### Cost Optimization System
- **Budget Management**: Daily spending limits with automatic service throttling at 90% usage
- **Token Optimization**: Prompt compression and response length limiting
- **Cache Hit Tracking**: 70%+ cache hit rate targeting for API cost reduction
- **Model Selection**: Claude 3 Haiku chosen for 92% cost reduction compared to GPT-4

## External Dependencies

### Core Services
- **Supabase**: Primary backend-as-a-service for authentication, database, and file storage
- **Upstash Redis**: Distributed caching layer for response time optimization
- **Anthropic Claude API**: Primary AI model for content generation and chat responses

### Development & UI Libraries
- **shadcn/ui & Radix UI**: Component library foundation for consistent UI patterns
- **Monaco Editor**: Code editing capabilities with syntax highlighting
- **React Hook Form & Zod**: Form handling with type-safe validation
- **React Markdown**: Markdown rendering with LaTeX math support via KaTeX

### Document Processing
- **PptxGenJS**: PowerPoint generation for presentation documents
- **jsPDF**: PDF document creation for reports and academic papers
- **DOCX**: Microsoft Word document generation
- **html2canvas**: Screenshot functionality for document previews

### Academic Integration
- **arXiv API**: Academic paper search and retrieval
- **Korean Academic Sources**: Integration with Korean research databases
- **Citation Management**: APA/MLA style citation formatting

### Monitoring & Analytics
- **Token Counting**: js-tiktoken for accurate API usage tracking
- **Performance Monitoring**: Built-in performance tracking for response times
- **Cost Analytics**: Real-time budget monitoring and usage reporting