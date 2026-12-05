# Module 7 – High-Level System Architecture (HLD)

## 1. Introduction to High-Level Design

High-Level Design (HLD) describes the overall structure of a software system. It identifies the major components, their responsibilities, communication mechanisms, data flows, external integrations, and deployment architecture.

HLD focuses on the overall system rather than the internal implementation of individual functions or classes.

### Objectives of HLD

- Identify major system components.
- Define responsibilities of each component.
- Establish communication between components.
- Design data flow between components.
- Identify external integrations.
- Define database and file storage architecture.
- Identify important system workflows.
- Establish a foundation for Low-Level Design.

### HLD vs LLD

| HLD | LLD |
|---|---|
| Overall system architecture | Internal component design |
| Identifies major components | Identifies classes, methods and functions |
| Defines communication between components | Defines internal interactions |
| Uses architecture diagrams | Uses class and sequence diagrams |
| Example: Next.js communicates with FastAPI | Example: InterviewService calls InterviewRepository |

**InterviewIQ example:** HLD defines that the Resume Analysis Module communicates with Gemini through an AI integration layer. LLD defines how the service, provider interface, adapter, schemas and repository are implemented.

---

## 2. Identifying Major System Components

InterviewIQ 2.0 consists of the following major components.

### 2.1 Frontend – Next.js

The frontend provides the user interface and allows users to interact with the platform.

Responsibilities:

- User registration and login.
- Dashboard.
- Resume upload.
- Resume analysis results.
- Interview configuration.
- Interview interface.
- Answer submission.
- Performance analytics.
- Profile management.

Technology:

- Next.js App Router.
- TypeScript.
- Tailwind CSS.

### 2.2 Backend – FastAPI

The backend handles application business logic and coordinates communication between different components.

Responsibilities:

- Authentication and authorization.
- User management.
- Resume management.
- Resume analysis coordination.
- Question generation.
- Interview management.
- Answer evaluation.
- Performance analytics.
- Administration.

Technology:

- Python.
- FastAPI.
- SQLAlchemy.
- Alembic.

Architecture: Modular Monolith with layered internal organization.

### 2.3 Database – PostgreSQL

PostgreSQL stores structured application information.

Examples:

- User accounts.
- Resume metadata.
- Resume analysis records.
- Interview sessions.
- Questions.
- Submitted answers.
- Evaluation results.
- Performance history.

SQLAlchemy is used for database access, and Alembic manages database migrations.

### 2.4 AI Integration Layer

The AI integration layer connects the backend with external AI providers.

Initial provider: Google Gemini.

Responsibilities:

- Resume analysis.
- Interview question generation.
- Answer evaluation.
- Structured AI response generation.
- AI response validation.
- Error handling and retry coordination.

A provider abstraction will reduce direct coupling between business modules and the Gemini SDK.

### 2.5 File Storage

File storage maintains uploaded resume files.

Possible options:

- Local filesystem for development.
- Amazon S3.
- Google Cloud Storage.
- Other compatible object storage providers.

PostgreSQL stores resume metadata and file references, while the actual PDF files are stored in file storage.

### 2.6 Background Processing

Background processing handles tasks that may take a long time.

Examples:

- Resume analysis.
- Large document processing.
- AI question generation.
- AI answer evaluation.

Long-running tasks should be handled through background workers when appropriate, rather than blocking HTTP requests.

A background worker can run using the same backend codebase and does not require a microservices architecture.

---

## 3. Overall System Architecture

The overall architecture connects the frontend, backend, database, AI provider, file storage and background processing components.

### Architecture Structure

```text
Users
  |
  v
Next.js Frontend
  |
  | HTTPS / REST API / JSON
  v
FastAPI Backend
  |
  +-- Authentication Module
  +-- Resume Management Module
  +-- Resume Analysis Module
  +-- Question Generation Module
  +-- Interview Management Module
  +-- Answer Evaluation Module
  +-- Performance Analytics Module
  +-- Administration Module
  |
  +-- PostgreSQL Database
  |
  +-- Private File Storage
  |
  +-- AI Provider Abstraction
  |       |
  |       v
  |     Gemini API
  |
  +-- Background Processing
          |
          v
      Background Worker
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| Next.js | User interface and frontend interactions |
| FastAPI | Backend APIs and business logic |
| PostgreSQL | Structured application data |
| File Storage | Uploaded resume files |
| Gemini | AI-powered operations |
| Background Worker | Long-running processing |
| AI Provider Layer | External AI integration abstraction |

The backend is organized as a modular monolith. The modules share one application runtime and communicate through controlled internal interfaces.

---

## 4. Frontend–Backend Communication

The frontend and backend are separate applications that communicate through HTTP APIs.

### Example: User Login

**Step 1:** User enters email and password in the Next.js application.

**Step 2:** Frontend sends an HTTP request.

```http
POST /api/v1/auth/login
Content-Type: application/json
```

Request body:

```json
{
  "email": "user@example.com",
  "password": "userpassword"
}
```

**Step 3:** FastAPI receives the request.

**Step 4:** Backend validates the credentials.

**Step 5:** Backend generates the authentication response.

**Step 6:** Frontend processes the response and updates the UI.

Example response:

```json
{
  "access_token": "example-token",
  "token_type": "bearer"
}
```

The actual token-storage strategy and authentication response contract will be finalized during API and security design.

### Communication Technologies

InterviewIQ initially uses:

- HTTP/HTTPS for communication.
- REST for API design.
- JSON for structured request and response data.
- Multipart form data for file uploads.

### Why REST?

- Simple request-response communication.
- Easy integration with Next.js.
- Supported by FastAPI.
- Easy API documentation through OpenAPI.
- Suitable for the current application requirements.

GraphQL and gRPC are not required for the initial version.

---

## 5. API Gateway and Request Flow

An API Gateway acts as an entry point for client requests and can provide:

- Request routing.
- Authentication enforcement.
- Rate limiting.
- Request transformation.
- Monitoring.

API Gateways are commonly used in microservices architectures where requests must be routed to multiple independent services.

However, InterviewIQ currently uses a modular monolith.

Therefore, a separate API Gateway service is not required for the MVP.

FastAPI can expose the REST APIs directly. A reverse proxy or gateway can be introduced later if deployment, security or traffic requirements justify it.

### InterviewIQ Request Flow

```text
Browser
   |
   v
Next.js Frontend
   |
   v
HTTP Request
   |
   v
FastAPI
   |
   v
Middleware
   |
   v
API Router
   |
   v
Authentication / Dependencies
   |
   v
Service Layer
   |
   v
Repository Layer
   |
   v
PostgreSQL
   |
   v
HTTP Response
   |
   v
Next.js Frontend
   |
   v
Browser UI
```

### Request Processing Steps

1. User performs an action in the frontend.
2. Next.js sends an HTTP request.
3. FastAPI receives the request.
4. Middleware processes the request.
5. Router matches the endpoint.
6. Authentication and dependencies are resolved.
7. Pydantic validates request data.
8. Service executes business logic.
9. Repository performs database operations when required.
10. Backend returns an HTTP response.
11. Frontend processes the response and updates the UI.

---

## 6. Component Interaction Architecture

InterviewIQ contains eight major logical business modules.

| Module | Main responsibility |
|---|---|
| Authentication | User registration, login and profile management |
| Resume Management | Upload, validation, storage and deletion |
| Resume Analysis | Extract and analyze resume information |
| Question Generation | Generate personalized interview questions |
| Interview Management | Manage interview sessions and progress |
| Answer Evaluation | Evaluate submitted answers |
| Performance Analytics | Scores, trends and reports |
| Administration | User and platform management |

### Module Interactions

| Module | Interacts with |
|---|---|
| Authentication | User data and authorization |
| Resume Management | File storage and database |
| Resume Analysis | Resume Management and AI integration |
| Question Generation | Resume Analysis and AI integration |
| Interview Management | Question Generation and database |
| Answer Evaluation | Interview Management and AI integration |
| Performance Analytics | Interview and Evaluation data |
| Administration | User and platform management |

### Example: Starting an Interview

1. Frontend sends an interview creation request.
2. Interview Management validates the request.
3. Backend verifies resume ownership.
4. Resume Analysis data is retrieved.
5. Question Generation prepares personalized questions.
6. Interview Management creates the interview session.
7. Questions are saved.
8. Interview details are returned to the frontend.

These are logical interactions inside one backend application, not HTTP calls between separate microservices.

Modules should communicate through defined internal service interfaces and avoid uncontrolled access to other modules' data.

---

## 7. Data Flow Architecture

Data flow architecture describes how information moves through different components of a system.

### 7.1 User Registration Flow

```text
User
  |
  v
Enter Registration Details
  |
  v
Next.js Registration Page
  |
  v
FastAPI Registration Endpoint
  |
  v
Validate Input
  |
  v
Hash Password
  |
  v
Save User Record
  |
  v
PostgreSQL
  |
  v
Return Registration Response
  |
  v
Frontend
```

### 7.2 Resume Upload and Analysis Flow

```text
User
  |
  v
Next.js Resume Upload
  |
  v
FastAPI Upload Endpoint
  |
  v
File Validation
  |
  v
Store PDF in File Storage
  |
  v
Save Resume Metadata in PostgreSQL
  |
  v
Create Analysis Job
  |
  v
Background Processing
  |
  v
Extract Resume Text
  |
  v
Gemini Resume Analysis
  |
  v
Validate Structured AI Output
  |
  v
Save Analysis Result
  |
  v
Update Analysis Status
  |
  v
Frontend Displays Results
```

Important considerations:

- Validate file type and file size.
- Store files securely.
- Do not expose private file paths.
- Preserve uploaded resumes if AI processing fails.
- Track analysis status.
- Support appropriate retry operations.

### 7.3 Interview Question Generation Flow

```text
User Selects Resume
        |
        v
Selects Interview Configuration
        |
        v
Frontend Sends Request
        |
        v
FastAPI Validates Request
        |
        v
Retrieve Resume Analysis
        |
        v
Question Generation Service
        |
        v
Gemini Generates Questions
        |
        v
Validate AI Response
        |
        v
Save Questions in PostgreSQL
        |
        v
Create Interview Session
        |
        v
Return Questions to Frontend
```

### 7.4 Answer Evaluation Flow

```text
User Submits Answer
        |
        v
FastAPI Receives Answer
        |
        v
Validate Interview Ownership
        |
        v
Save Submitted Answer
        |
        v
Commit Database Transaction
        |
        v
Create Evaluation Job
        |
        v
Background Worker Calls Gemini
        |
        v
Evaluate Answer
        |
        v
Validate Evaluation Output
        |
        v
Save Evaluation
        |
        v
Update Evaluation Status
        |
        v
Frontend Retrieves Result
```

**Important reliability principle:** Save the user's answer independently of AI evaluation. A Gemini failure must not cause the submitted answer to disappear.

---

## 8. AI Workflow Architecture

AI functionality is a central part of InterviewIQ.

The three major AI workflows are:

### 8.1 Resume Analysis

```text
PDF
 |
 v
Text Extraction
 |
 v
Gemini Analysis
 |
 v
Structured Resume Output
 |
 v
Output Validation
 |
 v
PostgreSQL
```

### 8.2 Question Generation

```text
Resume Analysis
 |
 v
Interview Preferences
 |
 v
Gemini
 |
 v
Question Validation
 |
 v
PostgreSQL
```

### 8.3 Answer Evaluation

```text
Question + Submitted Answer
 |
 v
Gemini
 |
 v
Structured Evaluation
 |
 v
Output Validation
 |
 v
PostgreSQL
```

### AI Provider Abstraction

```text
Resume Analysis Service
Question Generation Service
Answer Evaluation Service
          |
          v
     AI Provider
          |
          v
     Gemini Adapter
          |
          v
      Gemini API
```

The AI provider abstraction defines the expected operations, while the Gemini adapter implements them using Google's SDK.

Benefits:

- Easier provider replacement.
- Centralized API configuration.
- Consistent error handling.
- Easier testing.
- Reduced coupling.

### AI Design Considerations

- Validate structured outputs.
- Protect API keys.
- Configure timeouts.
- Handle rate limits.
- Track failed jobs.
- Monitor token usage and costs.
- Avoid blindly trusting AI-generated output.

Detailed AI implementation decisions will be covered in Module 12.

---

## 9. File Upload and Storage Architecture

InterviewIQ allows users to upload resume files in PDF format.

PostgreSQL and file storage have different responsibilities.

| PostgreSQL | File Storage |
|---|---|
| Resume ID | Actual PDF file |
| User ID | File contents |
| Original filename | Binary file data |
| Storage key | Stored object |
| Upload timestamp | File itself |
| Processing status | |

Example database record:

```json
{
  "id": "resume-101",
  "user_id": "user-001",
  "original_filename": "alan_resume.pdf",
  "storage_key": "private-resumes/user-001/resume-101.pdf",
  "status": "uploaded"
}
```

The storage key is an internal reference, not a publicly accessible URL.

### File Upload Architecture

```text
Next.js
   |
   v
FastAPI
   |
   v
File Validation
   |
   v
Private File Storage
   |
   v
Save Metadata in PostgreSQL
```

### Security Considerations

- Restrict accepted file types.
- Validate file contents, not just extensions.
- Set maximum file sizes.
- Generate safe storage names.
- Prevent path traversal.
- Restrict access to uploaded files.
- Protect storage credentials.
- Apply appropriate retention and deletion policies.

**Current direction:** Use a storage abstraction. Local storage can be used for development, while the production storage provider remains undecided.

---

## 10. Background Processing Architecture

Some operations take longer than normal HTTP requests.

Examples:

- Resume analysis.
- Large PDF processing.
- AI question generation.
- AI answer evaluation.

Executing every operation directly inside an HTTP request can lead to long waiting times and request timeouts.

Background processing allows long-running work to execute separately.

### Basic Architecture

```text
FastAPI Application
       |
       v
   Create Job
       |
       v
    Job Queue
       |
       v
 Background Worker
       |
       +------> Gemini API
       |
       +------> PostgreSQL
```

### Possible Technologies

- Celery.
- Redis as a broker or supporting infrastructure.
- RabbitMQ.
- Other task queue systems.

The exact technology will be selected later based on AI workloads, deployment constraints and operational requirements.

FastAPI in-process background tasks can support some small tasks, but they are not a substitute for durable job processing for important, long-running AI workflows.

### Job Status Management

| Status | Meaning |
|---|---|
| PENDING | Job created |
| PROCESSING | Worker is executing |
| COMPLETED | Successfully completed |
| FAILED | Processing failed |
| RETRYING | Retry scheduled |

Job tracking allows the frontend to display processing status.

Important concepts:

- Retry: Attempt a failed operation again.
- Timeout: Stop waiting after a defined period.
- Idempotency: Repeating an operation should not create duplicate effects.
- Dead-letter queue: Holds jobs that cannot be processed successfully after the configured retries.

---

## 11. Error Handling and Failure Flows

A good system architecture must account for failures.

| Failure | Expected behavior |
|---|---|
| Invalid login | Return authentication error |
| Invalid PDF | Reject upload |
| File storage unavailable | Report upload failure |
| Gemini unavailable | Preserve original data and mark AI job failed |
| Database unavailable | Return appropriate service error |
| Invalid AI output | Reject or retry according to validation policy |
| Unauthorized resume access | Return forbidden or not-found response according to access policy |
| Duplicate job execution | Prevent duplicate effects through idempotency |

### Centralized Error Handling

We should establish consistent error response structures.

Example:

```json
{
  "error": {
    "code": "RESUME_NOT_FOUND",
    "message": "The requested resume was not found."
  }
}
```

The frontend can use this response to display meaningful error messages.

### Sensitive Information Protection

Error responses and logs should not expose:

- Database credentials.
- Stack traces.
- Internal filesystem paths.
- API keys.
- Sensitive user information.

### Observability

The system should support:

- Application logs.
- Error logs.
- Request IDs.
- Job status tracking.
- Performance measurements.
- Database health monitoring.
- AI API failure monitoring.

These mechanisms help with debugging and production support.

---

## 12. Final HLD – Complete Architecture Diagram

```mermaid
flowchart TB
    U[User] --> FE[Next.js Frontend]

    FE -->|HTTPS REST API| API[FastAPI Application]

    subgraph Backend[Modular Monolithic Backend]
        API --> AUTH[Authentication Module]
        API --> RES[Resume Management]
        API --> RAN[Resume Analysis]
        API --> QG[Question Generation]
        API --> INT[Interview Management]
        API --> EVAL[Answer Evaluation]
        API --> ANA[Performance Analytics]
        API --> ADM[Administration]

        RAN --> AI[AI Provider Abstraction]
        QG --> AI
        EVAL --> AI

        RES --> FS[File Storage]
        RAN --> JOB[Background Job Processing]
        QG --> JOB
        EVAL --> JOB
    end

    AI --> GEM[Google Gemini API]

    AUTH --> DB[(PostgreSQL)]
    RES --> DB
    RAN --> DB
    QG --> DB
    INT --> DB
    EVAL --> DB
    ANA --> DB
    ADM --> DB

    JOB --> DB
```

This diagram represents logical responsibilities and interactions. It does not mean that each module is independently deployed.

---

## 13. HLD Design Decisions

| Area | Decision |
|---|---|
| Overall architecture | Modular monolith |
| Frontend | Next.js |
| Backend | FastAPI |
| Communication | REST over HTTPS |
| API format | JSON |
| Database | PostgreSQL |
| Database access | SQLAlchemy |
| AI provider | Gemini initially |
| AI integration | Provider abstraction |
| Resume storage | Private file storage abstraction |
| Background processing | Worker-based architecture for long-running jobs |
| API Gateway | No separate gateway for MVP |
| Error handling | Consistent centralized error responses |
| Monitoring | Logging, health checks and job monitoring |
| Deployment | Hosting providers to be decided later |

---

## 14. Documentation Structure

Save this document as:

`docs/02-system-design/high-level-system-architecture.md`

Recommended supporting structure:

```text
docs/
│
└── 02-system-design/
    │
    ├── high-level-system-architecture.md
    │
    └── diagrams/
        ├── overall-system-architecture.mmd
        ├── component-interaction.mmd
        ├── resume-analysis-flow.mmd
        ├── question-generation-flow.mmd
        ├── answer-evaluation-flow.mmd
        └── background-processing.mmd
```

The supporting diagram files can be created when needed. The diagrams in this document are initial architectural representations and can be refined during later modules.

---

## 15. Module 7 – Final Summary

High-Level Design establishes the overall structure of InterviewIQ 2.0.

Key concepts covered:

1. HLD and LLD.
2. Major system components.
3. Overall system architecture.
4. Frontend-backend communication.
5. API Gateway and request flow.
6. Component interactions.
7. Data flow architecture.
8. AI workflow architecture.
9. File upload and storage.
10. Background processing.
11. Error handling and failure flows.
12. Final HLD architecture diagram.

### Final Architectural Direction

InterviewIQ 2.0 will use a Next.js frontend communicating with a modular monolithic FastAPI backend through REST APIs.

The backend will use PostgreSQL for structured data, private file storage for resumes, and a Gemini integration layer for AI functionality. Long-running AI operations will be supported through background processing where required.

This architecture provides a maintainable starting point while avoiding unnecessary infrastructure complexity.

**Module 7 – High-Level System Architecture: Completed.**