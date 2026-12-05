
# Module 01: Software Architecture Fundamentals

## 1. Introduction

Software architecture defines the overall structure of a
software system, including its components, responsibilities,
communication mechanisms, and design principles.

It acts as a blueprint for software development.

## 2. Purpose of Software Architecture

- Organize system components.
- Define component responsibilities.
- Establish communication between components.
- Improve maintainability.
- Reduce unnecessary dependencies.
- Support scalability and reliability.
- Guide implementation decisions.

## 3. InterviewIQ 2.0 - Major Components

### Frontend
Technology: Next.js + TypeScript

Responsibilities:
- User interface
- User interactions
- Dashboard
- Resume upload interface
- Interview interface
- Displaying evaluation results

### Backend
Technology: Python + FastAPI

Responsibilities:
- Authentication
- Business logic
- Resume processing
- Interview management
- AI service orchestration
- API endpoints

### Database
Technology: PostgreSQL

Responsibilities:
- Store user information
- Store resume metadata
- Store interview sessions
- Store questions and answers
- Store evaluation results

### AI Services
Technology: Google Gemini

Responsibilities:
- Resume analysis
- Interview question generation
- Answer evaluation
- Feedback generation

## 4. Important Architecture Concepts

### Component
An individual building block of a software system.

### Layer
A logical grouping of components with related responsibilities.

### Coupling
The degree of dependency between components.
Lower coupling is generally desirable.

### Cohesion
The degree to which responsibilities within a component
are related.
Higher cohesion is generally desirable.

### Scalability
The ability of a system to handle increasing workloads.

### Maintainability
The ease of modifying, debugging and extending software.

### Reliability
The ability of a system to perform correctly over time.

### Availability
The degree to which a system remains accessible.

## 5. Architecture Goals for InterviewIQ

- Maintainable architecture for a solo developer.
- Clear separation of frontend and backend.
- Well-defined API contracts.
- Secure handling of user information.
- Modular backend organization.
- Reusable frontend components.
- Reliable AI integration.
- Ability to introduce future features without major redesign.

## 6. Initial Architectural Direction

InterviewIQ 2.0 will investigate and adopt a modular
monolith architecture with API-first design.

The final justification will be recorded in the
architecture decision records.

## 7. Development Sequence

1. Frontend development.
2. Backend development.
3. Frontend-backend integration.

API contracts will be designed before implementation.

## 8. Phase 0 Constraint

No application code will be written during Phase 0.

All architectural decisions, documentation and diagrams
must be reviewed before Phase 1 begins.
