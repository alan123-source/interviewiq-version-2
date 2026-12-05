# Module 8 – Low-Level Design and Module Design

## 1. Introduction to Low-Level Design (LLD)

Low-Level Design describes the internal structure and implementation-level organization of a software system.

While High-Level Design identifies the major system components, Low-Level Design explains how those components are internally organized and interact.

### HLD vs LLD

| HLD | LLD |
|---|---|
| Describes overall system architecture | Describes internal component design |
| Identifies major modules | Identifies classes, services and repositories |
| Defines major communication flows | Defines detailed method and function interactions |
| Uses system architecture diagrams | Uses class, sequence and state diagrams |
| Example: Resume Analysis Module uses Gemini | Example: ResumeAnalysisService calls AIProvider.analyze_resume() |

### Objectives of LLD

- Define responsibilities of individual modules.
- Identify classes and components.
- Define service and repository responsibilities.
- Design interfaces between modules.
- Establish dependency relationships.
- Design important workflows.
- Define error-handling strategies.
- Improve testability and maintainability.

---

## 2. Identifying Module Responsibilities

InterviewIQ uses a modular monolithic architecture.

The backend is divided into business modules with clearly defined responsibilities.

### Initial Backend Modules

| Module | Responsibility |
|---|---|
| Authentication | Registration, login, profile and authentication |
| Resume Management | Resume upload, validation, storage and deletion |
| Resume Analysis | Text extraction and AI-based resume analysis |
| Question Generation | Personalized interview question generation |
| Interview Management | Interview creation, configuration and progress |
| Answer Evaluation | Answer evaluation and feedback generation |
| Performance Analytics | Scores, trends and performance reports |
| Administration | User and platform management |

### Single Responsibility Principle

Each module should have one clear business responsibility.

For example:

- Resume Management handles uploaded resume files.
- Resume Analysis extracts and analyzes resume information.
- Question Generation creates interview questions.

Resume Management should not directly contain all Gemini question-generation logic.

Separating responsibilities makes modules easier to maintain and test.

---

## 3. Internal Structure of a Module

Each major backend module can follow a layered structure.

Example:

```text
interviews/
│
├── router.py
├── schemas.py
├── models.py
├── service.py
└── repository.py
```

### Router Layer

Responsibilities:

- Receive HTTP requests.
- Validate request data through schemas.
- Call the appropriate service.
- Return HTTP responses.
- Apply endpoint dependencies.

### Schema Layer

Defines the input and output data structures.

Example:

```python
class InterviewCreate(BaseModel):
    resume_id: UUID
    difficulty: str
    question_count: int
```

### Model Layer

Defines database entities using SQLAlchemy.

Example:

```python
class Interview(Base):
    __tablename__ = "interviews"

    id = mapped_column(primary_key=True)
    user_id = mapped_column(ForeignKey("users.id"))
    status = mapped_column(String)
```

### Service Layer

Contains application workflows and business rules.

Example responsibilities:

- Verify resume ownership.
- Validate interview configuration.
- Request question generation.
- Create an interview session.
- Coordinate database operations.

### Repository Layer

Handles database access.

Example operations:

- Create an interview.
- Retrieve an interview.
- Update interview status.
- Retrieve interview history.

**Important:** The repository should focus on persistence rather than application business rules.

---

## 4. Controller-Service-Repository Pattern

This pattern separates HTTP handling, business logic and database access.

Example: Creating an interview.

```text
Frontend
   |
   v
Interview Router
   |
   v
Interview Service
   |
   v
Interview Repository
   |
   v
PostgreSQL
```

### Responsibilities

| Component | Responsibility |
|---|---|
| Router / Controller | HTTP request and response handling |
| Service | Business logic |
| Repository | Database operations |
| Model | Database structure |
| Schema | Request and response validation |

In FastAPI, the router commonly performs the controller's role. A separate controller class is not mandatory.

### Why use this pattern?

- Separates responsibilities.
- Improves testability.
- Reduces code duplication.
- Keeps routes small.
- Makes business logic easier to reuse.
- Reduces database coupling.

Not every small operation needs a complicated abstraction. Use repositories and additional classes where they provide meaningful separation.

---

## 5. Class and Component Design

A class represents an object with related data and behavior.

For InterviewIQ, possible classes include:

```text
User
Resume
ResumeAnalysis
Interview
Question
Answer
Evaluation
```

These may be SQLAlchemy models or domain-level objects depending on the design.

### Example: Interview Domain

```text
Interview
│
├── id
├── user_id
├── resume_id
├── difficulty
├── status
├── created_at
│
├── start()
├── complete()
├── cancel()
└── get_progress()
```

The attributes represent interview information.

The methods represent possible operations.

This is an illustrative domain model, not necessarily the exact final SQLAlchemy implementation.

### Class Design Principles

- Keep classes focused.
- Avoid classes with unrelated responsibilities.
- Prefer composition when it simplifies relationships.
- Avoid unnecessary inheritance.
- Keep dependencies explicit.
- Design public methods around meaningful operations.

---

## 6. Service Design

Services coordinate business operations.

For InterviewIQ, examples include:

| Service | Responsibilities |
|---|---|
| AuthService | Registration and authentication workflows |
| ResumeService | Resume management |
| ResumeAnalysisService | Resume analysis workflow |
| QuestionGenerationService | Question generation |
| InterviewService | Interview lifecycle management |
| AnswerEvaluationService | Evaluation workflow |
| AnalyticsService | Performance calculations |

### Example: InterviewService

A simplified conceptual workflow:

```python
def create_interview(user_id, request):
    resume = resume_service.get_owned_resume(
        user_id,
        request.resume_id
    )

    analysis = resume_analysis_service.get_latest_analysis(
        resume.id
    )

    questions = question_service.generate_questions(
        analysis,
        request.difficulty,
        request.question_count
    )

    return interview_repository.create(
        user_id,
        resume.id,
        questions
    )
```

This illustrates how a service coordinates other application capabilities.

The final implementation should handle AI latency, transactions, job processing and failure recovery carefully.

### Service Design Guidelines

- Services should contain business logic.
- Avoid putting HTTP-specific behavior inside services.
- Avoid directly exposing database implementation details.
- Keep operations focused.
- Use explicit dependencies.
- Make important workflows testable.

---

## 7. Repository Design

Repositories provide an abstraction around database operations.

Example:

```text
InterviewRepository
│
├── create()
├── get_by_id()
├── get_by_user()
├── update_status()
└── delete()
```

A service can call these operations without needing to know the details of SQLAlchemy queries.

### Example

```python
interview = interview_repository.get_by_id(
    interview_id
)
```

The repository handles the actual database retrieval.

### Repository Guidelines

- Keep database queries in the appropriate repository.
- Avoid placing business rules inside repositories.
- Use transactions appropriately.
- Handle database errors consistently.
- Avoid unnecessary database calls.
- Enforce ownership and authorization through the appropriate service or query boundary.

Repositories are an architectural choice, not a mandatory FastAPI requirement.

---

## 8. Interface Design and Module Communication

Modules should not freely access each other's internal implementation.

Instead, they should expose well-defined operations.

Example:

```text
Question Generation Module
          |
          v
Resume Analysis Interface
          |
          v
Resume Analysis Service
```

The Question Generation Module needs analyzed resume information.

It should request that information through an exposed operation rather than directly modifying the Resume Analysis module's database records.

### Example Internal Interfaces

| Module | Example exposed operation |
|---|---|
| Resume Management | get_owned_resume() |
| Resume Analysis | get_latest_analysis() |
| Question Generation | generate_questions() |
| Interview Management | create_interview() |
| Answer Evaluation | evaluate_answer() |
| Analytics | get_performance_summary() |

### Benefits

- Reduced coupling.
- Clear module ownership.
- Easier testing.
- Easier maintenance.
- Controlled changes.

Avoid circular dependencies.

For example:

```text
Module A → Module B → Module A
```

This makes the architecture difficult to understand and maintain.

A better design establishes a clear dependency direction.

---

## 9. Dependency Management

Dependency management describes how one component obtains and uses another component.

Example:

InterviewService may depend on:

- InterviewRepository.
- ResumeService.
- QuestionGenerationService.

Instead of creating every dependency inside the service, we can inject dependencies.

### Dependency Injection

FastAPI provides `Depends` for resolving request-level dependencies.

Conceptual example:

```python
def get_current_user():
    # Validate token and return authenticated user
    pass
```

```python
@router.get("/profile")
def get_profile(
    user = Depends(get_current_user)
):
    return user
```

For application services, dependencies can also be supplied through constructors or explicit function parameters.

### Benefits

- Easier testing.
- Reduced coupling.
- Easier replacement of implementations.
- Explicit dependencies.
- Better separation of concerns.

### Dependency Direction

A module should depend on stable interfaces rather than unnecessary implementation details.

For example, QuestionGenerationService should depend on an AI provider contract rather than directly importing the Gemini SDK throughout its business logic.

---

## 10. Sequence Diagrams

A sequence diagram illustrates how components interact over time.

It is especially useful for documenting workflows.

### Example: Resume Upload

```mermaid
sequenceDiagram
    actor User
    participant FE as Next.js
    participant API as FastAPI
    participant RS as ResumeService
    participant FS as FileStorage
    participant DB as PostgreSQL

    User->>FE: Select PDF
    FE->>API: Upload request
    API->>RS: Validate and process upload
    RS->>FS: Store PDF
    FS-->>RS: Storage reference
    RS->>DB: Save resume metadata
    DB-->>RS: Resume record
    RS-->>API: Upload result
    API-->>FE: Success response
    FE-->>User: Display upload status
```

### Example: Answer Evaluation

```mermaid
sequenceDiagram
    actor User
    participant FE as Next.js
    participant API as FastAPI
    participant AS as AnswerService
    participant DB as PostgreSQL
    participant Q as JobQueue
    participant W as Worker
    participant AI as Gemini

    User->>FE: Submit answer
    FE->>API: POST answer
    API->>AS: Save answer
    AS->>DB: Insert answer
    DB-->>AS: Saved
    AS->>Q: Enqueue evaluation job
    API-->>FE: Accepted response
    Q->>W: Deliver job
    W->>AI: Evaluate answer
    AI-->>W: Evaluation result
    W->>DB: Save evaluation and status
    FE->>API: Retrieve evaluation status
    API->>DB: Read status
    API-->>FE: Current evaluation status
```

The sequence diagram makes the order of operations and component responsibilities clear.

---

## 11. State Diagrams

A state diagram represents the different states of an entity and the transitions between them.

This is useful for InterviewIQ because resumes, interviews and evaluations have lifecycles.

### Resume Analysis States

```mermaid
stateDiagram-v2
    [*] --> UPLOADED
    UPLOADED --> PENDING
    PENDING --> PROCESSING
    PROCESSING --> COMPLETED
    PROCESSING --> FAILED
    FAILED --> PENDING: Retry
    COMPLETED --> [*]
```

### Interview States

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> IN_PROGRESS: Start
    IN_PROGRESS --> COMPLETED: Finish
    IN_PROGRESS --> CANCELLED: Cancel
    CREATED --> CANCELLED: Cancel
    COMPLETED --> [*]
    CANCELLED --> [*]
```

### Evaluation States

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> PROCESSING
    PROCESSING --> COMPLETED
    PROCESSING --> FAILED
    FAILED --> PENDING: Retry
    COMPLETED --> [*]
```

### Why are state diagrams important?

- Define valid lifecycle transitions.
- Prevent invalid operations.
- Help implement business rules.
- Improve testing.
- Make frontend status handling clearer.

For example, an interview should not transition from `COMPLETED` back to `IN_PROGRESS` unless an explicit reopening feature is designed.

---

## 12. Error Handling Design

Each module should handle errors consistently.

Examples:

| Error | Expected behavior |
|---|---|
| Resume not found | Return appropriate not-found response |
| Unauthorized access | Reject request |
| Invalid interview configuration | Return validation error |
| Gemini timeout | Preserve data and handle retry |
| Database failure | Roll back transaction where appropriate |
| Invalid AI output | Reject or retry according to policy |

### Error Response Structure

```json
{
  "error": {
    "code": "INTERVIEW_NOT_FOUND",
    "message": "The requested interview was not found."
  }
}
```

### Important Guidelines

- Use appropriate HTTP status codes.
- Avoid exposing internal stack traces.
- Log unexpected failures.
- Keep error responses consistent.
- Distinguish validation errors from server errors.
- Preserve important user data during external service failures.

---

## 13. Transaction and Workflow Design

A transaction groups related database operations into an atomic unit.

For example, creating an interview may involve:

1. Creating an interview record.
2. Creating associated question records.
3. Updating relevant metadata.

These database changes may need to succeed or roll back together.

However, long-running AI calls should not be kept inside long database transactions.

### Recommended Answer Evaluation Workflow

```text
Save Answer
    |
    v
Commit Transaction
    |
    v
Create Evaluation Job
    |
    v
Worker Calls AI Provider
    |
    v
Validate Result
    |
    v
Save Evaluation
    |
    v
Update Status
```

This prevents an AI failure from causing loss of the submitted answer.

Job processing should also account for duplicate delivery, retries and partial failures.

---

## 14. Proposed InterviewIQ Backend Structure

The following is an illustrative structure for our modular monolithic backend.

```text
backend/
│
├── app/
│   │
│   ├── api/
│   │   ├── v1/
│   │   │   ├── auth.py
│   │   │   ├── resumes.py
│   │   │   ├── interviews.py
│   │   │   └── analytics.py
│   │   │
│   │   └── dependencies.py
│   │
│   ├── modules/
│   │   │
│   │   ├── auth/
│   │   │   ├── router.py
│   │   │   ├── schemas.py
│   │   │   ├── models.py
│   │   │   ├── service.py
│   │   │   └── repository.py
│   │   │
│   │   ├── resumes/
│   │   ├── resume_analysis/
│   │   ├── question_generation/
│   │   ├── interviews/
│   │   ├── answer_evaluation/
│   │   ├── analytics/
│   │   └── administration/
│   │
│   ├── integrations/
│   │   ├── ai/
│   │   │   ├── provider.py
│   │   │   └── gemini_adapter.py
│   │   │
│   │   └── storage/
│   │       └── provider.py
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   ├── logging.py
│   │   └── exceptions.py
│   │
│   ├── database/
│   │   ├── session.py
│   │   └── base.py
│   │
│   └── workers/
│       └── tasks.py
│
├── alembic/
│
└── tests/
    ├── unit/
    ├── integration/
    └── api/
```

This is a proposed design, not a requirement to create every file immediately. We will refine the exact structure as database, API, AI and implementation decisions become clearer.

---

## 15. LLD Design Best Practices

1. Give every module a clear responsibility.
2. Follow separation of concerns.
3. Keep routers thin.
4. Keep business logic in services.
5. Separate database access from business logic.
6. Define clear module interfaces.
7. Avoid circular dependencies.
8. Use dependency injection where useful.
9. Design valid entity state transitions.
10. Keep database transactions short.
11. Handle external service failures.
12. Make business logic independently testable.
13. Avoid unnecessary classes and abstractions.
14. Maintain consistent error handling.

---

## 16. Module 8 – Final Summary

This module established how the internal components of InterviewIQ should be designed.

Key topics covered:

1. Introduction to Low-Level Design.
2. Module responsibilities.
3. Internal module structure.
4. Controller-Service-Repository pattern.
5. Class and component design.
6. Service design.
7. Repository design.
8. Interface and module communication.
9. Dependency management.
10. Sequence diagrams.
11. State diagrams.
12. Error handling.
13. Transaction and workflow design.
14. Proposed backend folder structure.
15. LLD best practices.

### Final Design Direction

InterviewIQ will use a modular monolithic FastAPI backend with clearly defined business modules.

Each module will use layered organization where appropriate. Routers will handle HTTP communication, services will coordinate business logic, repositories will handle database persistence, and external systems will be accessed through controlled interfaces.

Sequence diagrams and state diagrams will document important workflows and entity lifecycles.

**Module 8 – Low-Level Design and Module Design: Completed.**