# Overview

This is a quantum cryptography application built with modern web technologies. The application simulates quantum key distribution protocols and provides secure messaging capabilities using quantum-inspired encryption methods. Users can generate quantum keys, encrypt/decrypt messages and files, and communicate securely using various quantum protocols including BB84, E91, and SARG04.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses **React 18** with **TypeScript** for type safety and modern component patterns. State management is handled through **React Query** for server state and local React state for UI interactions. The application uses **Wouter** for lightweight client-side routing and **shadcn/ui** components built on **Radix UI** primitives for accessible, customizable UI components.

The design system leverages **Tailwind CSS** with a custom dark theme optimized for quantum/cybersecurity aesthetics. The component structure follows atomic design principles with reusable UI components, layout components (navbar, sidebar), and page-level components for different application sections.

## Backend Architecture
The server is built with **Express.js** and **TypeScript**, following RESTful API patterns. The architecture uses middleware-based request handling with comprehensive error handling and logging. Session management is implemented using PostgreSQL-backed session storage for scalability.

Authentication is handled through **Replit's OpenID Connect (OIDC)** integration using Passport.js strategies. The server implements custom middleware for authentication checks and user session management.

## Database Layer
**Drizzle ORM** is used with **PostgreSQL** (specifically Neon serverless) for type-safe database operations. The schema includes:
- Users and authentication sessions
- User preferences for quantum protocols
- Quantum keys with metadata and protocol information
- Encrypted messages with sender/recipient relationships
- File attachments for multimedia messaging
- Protocol sessions for tracking quantum key distribution

The database design supports multiple quantum protocols and maintains audit trails for cryptographic operations.

## Quantum Simulation Engine
Custom quantum mechanics simulation implements three protocols:
- **BB84**: Basic quantum key distribution with polarization states
- **E91**: Entanglement-based protocol with improved security
- **SARG04**: Enhanced protocol with better noise resistance

The simulator provides realistic quantum state management, key generation rates, error correction, and quantum decoherence modeling.

## File Processing
**Multer** handles file uploads with memory storage and size limits. **Sharp** provides image processing capabilities for optimization and format conversion. Files are encrypted using quantum-derived keys before storage.

## Development Tools
**Vite** provides fast development builds with HMR support. **ESBuild** handles production bundling for optimal performance. The project includes comprehensive TypeScript configuration with path mapping and strict type checking.

# External Dependencies

## Database Service
- **Neon Serverless PostgreSQL**: Cloud-hosted PostgreSQL database with serverless scaling
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Authentication Provider
- **Replit OIDC**: OpenID Connect authentication through Replit's identity service
- **Passport.js**: Authentication middleware with OIDC strategy support

## UI Component Library
- **Radix UI**: Headless, accessible React components for complex UI patterns
- **shadcn/ui**: Pre-styled component library built on Radix primitives
- **Lucide React**: SVG icon library with consistent styling

## Development Platform Integration
- **Replit Vite Plugins**: Development banner, error overlay, and cartographer integration for enhanced Replit IDE experience

## Encryption Libraries
- **CryptoJS**: Client-side cryptographic functions for AES encryption and hashing
- **Node.js Crypto**: Server-side cryptographic operations for secure key handling

## Styling and Design
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **PostCSS**: CSS processing with autoprefixer for cross-browser compatibility
- **Google Fonts**: Web fonts (Inter, Fira Code) for typography system