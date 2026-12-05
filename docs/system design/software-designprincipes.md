# Module 5 – Software Design Principles

## InterviewIQ 2.0

**Phase:** Phase 0 – Architecture and System Design  
**Module:** 5 – Software Design Principles  
**Status:** Completed

---

# 5.1 Introduction to Software Design Principles

## What are Software Design Principles?

Software design principles are guidelines that help developers organize and structure software systems.

They help us build applications that are:

- Maintainable
- Readable
- Reusable
- Testable
- Scalable
- Reliable
- Easy to extend

Without proper design principles, an application can become difficult to understand, modify, debug, and maintain as it grows.

### Why are they important?

Consider InterviewIQ.

Initially, we may have only a few features:

- User authentication
- Resume upload
- AI question generation
- Mock interviews
- Answer evaluation
- Performance analytics

As new features are introduced, the codebase becomes larger.

If all functionality is tightly connected, changing one feature may affect several other features.

Software design principles help us control this complexity.

## Design Principles vs Design Patterns

| Design Principles | Design Patterns |
|---|---|
| General guidelines for good software design | Reusable solutions to recurring design problems |
| Explain how we should approach design decisions | Explain how to structure a solution |
| Example: Single Responsibility Principle | Example: Factory Pattern |

**Example:**

- Principle: A class should have one primary responsibility.
- Pattern: Use the Factory Pattern to create objects without exposing their construction details to clients.

---

# 5.2 Separation of Concerns (SoC)

## What is Separation of Concerns?

Separation of Concerns is a software design principle that divides an application into different components, where each component handles a specific responsibility or concern.

Instead of implementing the entire application in one place, we separate different functionalities into independent components.

### Example: Resume Upload in InterviewIQ

When a user uploads a resume, several operations are required:

1. Receive the uploaded file.
2. Validate the file type.
3. Check the file size.
4. Store the file.
5. Extract text from the PDF.
6. Save resume information in the database.

A poorly designed application may implement all these operations inside one API endpoint.

A better design separates them:

| Component | Responsibility |
|---|---|
| Resume API Route | Receives HTTP requests |
| Resume Service | Coordinates the upload workflow |
| File Validator | Validates file type and size |
| File Storage | Stores the uploaded file |
| Resume Repository | Handles resume database operations |
| Resume Processor | Extracts text from the resume |

### Separation at Different Levels

**1. Frontend and Backend Separation**

- Frontend handles the user interface.
- Backend handles business logic and APIs.

**2. Backend and Database Separation**

- Backend handles application operations.
- Database stores application data.

**3. Business Logic and External Services Separation**

- Business logic handles application rules.
- External integration components communicate with services such as Gemini.

### Benefits

- Better maintainability
- Improved code readability
- Easier testing
- Reusability
- Reduced coupling
- Easier debugging

### SoC vs SRP

Separation of Concerns is a broad principle that separates responsibilities across an application.

Single Responsibility Principle is more specific: a class or module should have one primary responsibility and one main reason to change.

---

# 5.3 DRY – Don't Repeat Yourself

## What is DRY?

DRY stands for Don't Repeat Yourself.

It is a software design principle that encourages developers to avoid duplicating the same knowledge, business rules, or logic in multiple places.

Instead, common logic should be maintained in a single appropriate location and reused wherever required.

### Example in InterviewIQ

Suppose multiple parts of the application need to validate uploaded PDF files.

Without DRY:

- Resume upload endpoint contains PDF validation.
- Resume processing endpoint contains similar PDF validation.
- Another endpoint contains another copy of the same validation logic.

If the validation rule changes, developers must update multiple places.

This increases the possibility of errors.

With DRY:

Create a reusable file validation component and use it wherever the same validation rule is required.

### Where DRY Can Be Applied

In InterviewIQ:

- File validation rules
- Authentication token validation
- Resume text cleaning
- Question response validation
- Common error handling
- Reusable frontend components
- Shared response schemas

### Benefits

- Reduces code duplication.
- Makes maintenance easier.
- Reduces inconsistent business rules.
- Makes changes easier.
- Improves reusability.

### Important Consideration

DRY does not mean combining every similar-looking piece of code.

For example:

- Resume upload may allow PDF files up to 5 MB.
- Profile image upload may allow JPG or PNG files up to 2 MB.

Although both involve file validation, their rules are different.

We should reuse genuinely shared logic without forcing unrelated requirements into one abstraction.

---

# 5.4 KISS – Keep It Simple, Stupid

## What is KISS?

KISS stands for Keep It Simple, Stupid.

It is a design principle that encourages developers to choose the simplest solution that correctly satisfies the requirements.

Software should not become unnecessarily complicated.

### Example in InterviewIQ

Suppose we are building the first version of InterviewIQ.

We need:

- User authentication
- Resume management
- AI question generation
- Mock interviews
- Answer evaluation
- Performance analytics

A complicated initial architecture might introduce:

- Multiple microservices
- Kubernetes
- Message brokers
- Multiple databases
- Distributed communication
- Complex infrastructure

However, these technologies may not be necessary for the initial requirements.

A simpler approach is to begin with:

- Next.js frontend
- FastAPI backend
- PostgreSQL database
- SQLAlchemy ORM
- Gemini AI integration

The backend can be organized into separate logical modules while running as one application.

### Example

Instead of writing unnecessarily complicated logic for a simple eligibility check:

```python
def can_start_interview(user):
    if user.is_active == True:
        return True
    else:
        return False
```

We can simplify it:

```python
def can_start_interview(user):
    return user.is_active
```

### Benefits

- Easier understanding
- Faster development
- Easier debugging
- Reduced maintenance effort
- Fewer unnecessary dependencies

### Important Consideration

KISS does not mean:

- Putting the entire application in one file.
- Ignoring security.
- Avoiding proper architecture.
- Removing necessary error handling.

It means avoiding unnecessary complexity while maintaining good design.

---

# 5.5 YAGNI – You Aren't Gonna Need It

## What is YAGNI?

YAGNI stands for You Aren't Gonna Need It.

It is a software development principle that encourages developers not to implement features or functionality until they are actually required.

Developers sometimes build features based on assumptions about what might be needed in the future.

This increases development time and complexity.

### Example in InterviewIQ

Suppose InterviewIQ initially needs:

- Resume-based question generation
- Mock interviews
- AI answer evaluation
- Performance analytics

We might imagine adding:

- Video interview recording
- Speech recognition
- Facial expression analysis
- Automated job applications
- Advanced candidate recommendations
- Multiple AI provider marketplace

These features may be useful in the future, but they are not required for the initial MVP.

Following YAGNI, we focus on implementing the required features first.

### Benefits

- Reduces unnecessary development.
- Saves time and resources.
- Keeps the codebase simple.
- Reduces maintenance complexity.
- Helps deliver the MVP faster.

### KISS vs YAGNI

| KISS | YAGNI |
|---|---|
| Keep the implementation simple | Avoid implementing unnecessary features |
| Focuses on simplicity | Focuses on necessity |
| Avoid unnecessary complexity in solutions | Avoid unnecessary functionality |

**Example:**

- KISS: Use a simple modular backend instead of unnecessary distributed infrastructure.
- YAGNI: Do not build video interview analysis before it is required.

---

# 5.6 SOLID Principles

SOLID is a collection of five important object-oriented software design principles.

They help developers create maintainable, flexible, reusable, and extensible software.

SOLID stands for:

1. Single Responsibility Principle
2. Open/Closed Principle
3. Liskov Substitution Principle
4. Interface Segregation Principle
5. Dependency Inversion Principle

## 1. Single Responsibility Principle (SRP)

### Definition

A class or module should have one primary responsibility and one main reason to change.

A component should not handle multiple unrelated responsibilities.

### Example in InterviewIQ

Avoid creating one large service that handles:

- Resume uploads
- Question generation
- Interview management
- Answer evaluation
- Analytics

Instead, divide the responsibilities:

| Service | Responsibility |
|---|---|
| ResumeService | Resume management |
| QuestionGenerationService | Question generation |
| InterviewService | Interview management |
| AnswerEvaluationService | Answer evaluation |
| AnalyticsService | Performance analytics |

### Benefits

- Easier maintenance
- Better testing
- Improved readability
- Reduced coupling

## 2. Open/Closed Principle (OCP)

### Definition

Software entities should be open for extension but closed for modification.

This means new functionality should be added without repeatedly changing existing, stable code.

### Example in InterviewIQ

Initially, InterviewIQ uses Google Gemini for AI question generation.

Later, we may want to support OpenAI.

Instead of modifying the question-generation service whenever the AI provider changes, we can define a common AI provider contract.

Different providers implement that contract.

For example:

- GeminiProvider
- OpenAIProvider

The question-generation service interacts with the common contract rather than depending directly on a particular provider.

### Benefits

- Easier extension
- Reduced modification of existing code
- Improved maintainability
- Better flexibility

## 3. Liskov Substitution Principle (LSP)

### Definition

Objects of a parent type should be replaceable with objects of its child types without breaking the expected behavior of the application.

In simple words, different implementations of the same contract should behave as expected when substituted for one another.

### Example in InterviewIQ

Suppose we define a common AI provider contract.

Both GeminiProvider and OpenAIProvider implement it.

If QuestionGenerationService expects an AI provider, either implementation should be usable without breaking the workflow.

Each implementation must:

- Accept the expected input.
- Return the expected output structure.
- Follow the agreed error-handling behavior.
- Respect the contract's behavioral expectations.

### Benefits

- Reliable substitution
- Better flexibility
- Improved testability
- Consistent behavior

## 4. Interface Segregation Principle (ISP)

### Definition

Clients should not be forced to depend on methods or operations they do not use.

Instead of creating one large interface containing many unrelated operations, create smaller and focused interfaces.

### Example in InterviewIQ

Imagine one large interface called AIService containing:

- Generate questions
- Evaluate answers
- Analyze resumes
- Generate reports

Not every component needs all these operations.

Instead, define focused contracts:

| Interface | Responsibility |
|---|---|
| QuestionGenerator | Generates interview questions |
| AnswerEvaluator | Evaluates interview answers |
| ResumeAnalyzer | Analyzes resume content |

This allows each service to depend only on the functionality it needs.

### Benefits

- Reduced unnecessary dependencies
- Better modularity
- Easier implementation
- Improved maintainability

## 5. Dependency Inversion Principle (DIP)

### Definition

High-level modules should not depend directly on low-level modules.

Both should depend on abstractions.

In simple words, important business logic should not be tightly coupled to specific technologies or implementations.

### Example in InterviewIQ

QuestionGenerationService is high-level business logic.

Gemini SDK is a low-level external implementation detail.

If QuestionGenerationService directly depends on the Gemini SDK, changing providers becomes difficult.

Instead:

1. Define an AI provider abstraction.
2. Implement GeminiProvider using that abstraction.
3. Make QuestionGenerationService depend on the abstraction.

Now the business logic is less dependent on a particular AI provider.

### Benefits

- Reduced coupling
- Easier testing
- Improved flexibility
- Easier replacement of external services

---

# 5.7 Dependency Direction and Dependency Injection

## 1. What is a Dependency?

A dependency is something that a component needs to perform its work.

For example, an InterviewService may need:

- Database access
- Question generation
- Interview repository

These are dependencies of InterviewService.

## 2. Dependency Direction

Dependency direction describes which components depend on which other components.

A well-designed application should avoid unnecessary dependencies from important business logic toward specific infrastructure implementations.

### Example in InterviewIQ

Poor design:

QuestionGenerationService directly depends on the Gemini SDK.

If Gemini is replaced, the business logic may need modification.

Better design:

QuestionGenerationService depends on an AI provider contract.

GeminiProvider implements that contract.

The business logic does not need to know the internal implementation details of Gemini.

### Proposed Dependency Relationships

| Module | Depends on |
|---|---|
| Resume Management | Resume repository and file storage abstraction |
| Resume Analysis | Resume content and processing components |
| Question Generation | Resume analysis data and AI provider contract |
| Interview Management | Question generation and interview repository |
| Answer Evaluation | AI provider contract and answer repository |
| Performance Analytics | Stored interview and evaluation data |

These are logical relationships for Phase 0. Exact interfaces and dependency details will be finalized during low-level design.

## 3. What is Dependency Injection (DI)?

Dependency Injection is a technique in which a component receives the dependencies it needs from an external source instead of creating those dependencies internally.

### Example

Without Dependency Injection:

```python
class QuestionGenerationService:

    def __init__(self):
        self.ai_provider = GeminiProvider()
```

Here, QuestionGenerationService creates its own GeminiProvider.

This creates tight coupling.

With Dependency Injection:

```python
class QuestionGenerationService:

    def __init__(self, ai_provider):
        self.ai_provider = ai_provider
```

Now the provider is supplied from outside.

The service does not need to know how the provider is created.

### Types of Dependency Injection

**1. Constructor Injection**

Dependencies are supplied through the constructor.

```python
class InterviewService:

    def __init__(self, repository):
        self.repository = repository
```

**2. Setter Injection**

Dependencies are supplied through a setter method after object creation.

**3. Method Injection**

Dependencies are supplied directly to a method when it is called.

## 4. Dependency Injection in FastAPI

FastAPI provides a dependency injection mechanism through `Depends`.

Example:

```python
from fastapi import Depends

def get_database():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@app.get("/resumes")
def get_resumes(db = Depends(get_database)):
    return db.query(Resume).all()
```

Here:

- `get_database()` provides a database session.
- `Depends()` injects the session into the endpoint.
- The `finally` block ensures that the session is closed.

This is an example of framework-supported dependency injection.

## 5. DIP vs DI

| Dependency Inversion Principle | Dependency Injection |
|---|---|
| A software design principle | A design technique |
| Defines how dependencies should be structured | Defines how dependencies are supplied |
| Encourages dependence on abstractions | Supplies required implementations externally |

**Remember:** DIP is a principle; DI is one technique that helps implement it.

---

# 5.8 Applying Design Principles to InterviewIQ

This lesson combines all the principles and applies them to actual InterviewIQ workflows.

## 1. Resume Upload Workflow

When a user uploads a resume, the system needs to:

1. Receive the uploaded file.
2. Validate the file type.
3. Check the file size.
4. Store the file.
5. Extract text from the PDF.
6. Save resume metadata.

Instead of implementing everything inside one API endpoint, responsibilities are separated.

### Proposed Components

| Component | Responsibility |
|---|---|
| Resume API Route | Receives HTTP requests |
| Resume Service | Coordinates the upload workflow |
| File Validator | Validates uploaded files |
| File Storage | Stores the uploaded file |
| Resume Repository | Handles database operations |
| Resume Processor | Extracts text from the resume |

### Principles Applied

- **SoC:** Each component handles a separate concern.
- **SRP:** Each component has one primary responsibility.
- **DRY:** Common validation rules can be reused.
- **KISS:** Use a straightforward workflow without unnecessary infrastructure.

## 2. AI Question Generation

InterviewIQ initially uses Google Gemini for generating interview questions.

In the future, we may want to support OpenAI or another provider.

Instead of directly coupling business logic to Gemini, we define an AI provider abstraction.

Different providers implement the same contract.

### Principles Applied

- **DIP:** Business logic depends on an abstraction.
- **OCP:** New providers can be introduced without rewriting the question-generation workflow.
- **LSP:** Each provider must follow the expected contract.
- **ISP:** Focused interfaces prevent services from depending on unused operations.
- **DI:** The selected provider is supplied to the service.

## 3. AI Evaluation Failure

Suppose a user submits an answer, but Gemini is temporarily unavailable.

The system should not lose the submitted answer.

A better workflow is:

1. Receive the answer.
2. Save the answer in PostgreSQL.
3. Send the saved answer for AI evaluation.
4. If evaluation succeeds, store the result.
5. If evaluation fails, retain the answer and allow evaluation to be retried.

### Principles Applied

- **SoC:** Answer storage and AI evaluation are separate responsibilities.
- **SRP:** Interview Management and Answer Evaluation have distinct responsibilities.
- **KISS:** Start with a simple failure-handling and retry mechanism.
- **YAGNI:** Avoid introducing a complex distributed processing platform before requirements justify it.

This is also an important reliability decision: AI failure should not result in user-data loss.

## 4. Performance Analytics

Suppose a user completes five mock interviews.

The analytics module needs to calculate:

- Average interview score.
- Number of completed interviews.
- Strongest technical skills.
- Weakest technical skills.
- Performance improvement over time.

Analytics should retrieve previously stored interview and evaluation results instead of calling Gemini to evaluate everything again.

### Principles Applied

- **SoC:** Analytics is separate from answer evaluation.
- **DRY:** Existing evaluation results are reused.
- **KISS:** Use stored data for the initial analytics implementation.

## 5. Summary: Applying All Principles

| Principle | Application in InterviewIQ |
|---|---|
| Separation of Concerns | Separate frontend, backend, database, business logic and AI integrations |
| DRY | Reuse common validation and processing logic |
| KISS | Start with a modular monolith |
| YAGNI | Defer unnecessary features and infrastructure |
| SRP | Give each module a clear responsibility |
| OCP | Allow new AI providers through a common contract |
| LSP | Ensure provider implementations follow their contracts |
| ISP | Keep interfaces focused on specific operations |
| DIP | Keep business logic independent of concrete AI SDKs |
| DI | Supply dependencies rather than constructing them inside business services |

## 6. Design Guidelines for InterviewIQ 2.0

Based on the principles studied, the following guidelines will guide our architecture:

1. **Modular Structure:** Organize the backend into modules with clear responsibilities.
2. **Clear Boundaries:** API routes, services, repositories and external integrations should have distinct roles.
3. **Controlled Dependencies:** Modules should interact through clearly defined contracts.
4. **Provider Independence:** Keep Gemini-specific code isolated from business logic.
5. **Reusable Logic:** Avoid duplicating business rules and validation.
6. **Simple Implementation:** Avoid unnecessary abstractions and infrastructure.
7. **Future Flexibility:** Allow reasonable extension without implementing hypothetical features.
8. **Testability:** Design components so their dependencies can be replaced with test doubles where appropriate.

These are architectural guidelines, not a finalized folder structure or implementation. Concrete decisions will be made in the upcoming architecture and low-level design modules.

---

# Module 5 – Completion Checklist

- [x] 5.1 Introduction to Software Design Principles
- [x] 5.2 Separation of Concerns
- [x] 5.3 DRY – Don't Repeat Yourself
- [x] 5.4 KISS – Keep It Simple, Stupid
- [x] 5.5 YAGNI – You Aren't Gonna Need It
- [x] 5.6 SOLID Principles
- [x] 5.7 Dependency Direction and Dependency Injection
- [x] 5.8 Applying Design Principles to InterviewIQ

**Module 5 Status: COMPLETED**

**Next Module: Module 6 – Architecture Pattern Selection**
