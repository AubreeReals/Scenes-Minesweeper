# Minesweeper Game

## Overview

This is a modern web-based Minesweeper game built with React, TypeScript, and Express. The application features multiple art styles, custom difficulty settings, and enhanced gameplay mechanics including a "triple chance" mode and mobile-friendly controls.

## System Architecture

The application follows a full-stack architecture with:

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand for global state management
- **Build Tool**: Vite for development and production builds
- **3D Graphics**: React Three Fiber (@react-three/fiber) with Drei components

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database**: PostgreSQL with Drizzle ORM
- **Session Management**: Connect-pg-simple for PostgreSQL session storage
- **Development**: Hot module replacement via Vite middleware

## Key Components

### Game Engine
- **Minesweeper Logic**: Custom implementation with mine generation, cell revelation, and win/lose conditions
- **Multiple Difficulties**: Beginner (9x9, 10 mines), Intermediate (16x16, 40 mines), Expert (16x30, 99 mines), plus custom difficulty support
- **Enhanced Features**: Safe first click, mine probability display, double/half mine modes, triple chance system

### Art Style System
- **Multiple Themes**: Modern, Classic, Google, ONESHOT, MLG styles
- **Inverted Variants**: Each theme can be inverted for alternative color schemes
- **Dynamic Styling**: CSS classes and styling applied based on selected art style

### Mobile Support
- **Responsive Design**: Tailwind CSS breakpoints for mobile optimization
- **Touch Controls**: Flag toggle button for mobile devices
- **Gesture Support**: Right-click alternative for flagging on touch devices

### Audio System
- **Sound Effects**: Hit and success sounds with mute/unmute functionality
- **Background Music**: Support for background audio tracks
- **Audio Management**: Zustand store for centralized audio control

## Data Flow

1. **Game Initialization**: User selects difficulty and art style preferences
2. **Board Generation**: Minesweeper utils generate board with randomly placed mines
3. **User Interaction**: Cell clicks trigger game logic through Zustand actions
4. **State Updates**: Game state (board, status, timer) updates trigger re-renders
5. **Visual Feedback**: Art style system applies appropriate styling and animations
6. **Game Completion**: Win/lose conditions trigger status updates and audio feedback

## External Dependencies

### UI Libraries
- **Radix UI**: Comprehensive component library for accessibility and functionality
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Type-safe component variants

### Development Tools
- **Drizzle Kit**: Database schema management and migrations
- **ESBuild**: Fast bundling for production builds
- **TSX**: TypeScript execution for development server

### Database Integration
- **Neon Database**: Serverless PostgreSQL via @neondatabase/serverless
- **Connection Pooling**: Built-in connection management for scalability

## Deployment Strategy

The application is configured for deployment on Google Cloud Run with:

- **Container Runtime**: Node.js 20 environment
- **Port Configuration**: Express server on port 5000, externally mapped to port 80
- **Build Process**: Vite builds client assets, ESBuild bundles server code
- **Environment Variables**: Database URL and other secrets via environment configuration
- **Static Assets**: Client build output served from Express server

The deployment uses a single container approach where Express serves both API routes and static frontend assets, with Vite middleware providing hot reloading in development.

## Changelog
- June 17, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.