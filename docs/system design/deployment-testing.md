# Module 15: Deployment, Testing & Final Architecture Review

## 1. Introduction

So far, we have designed the architecture of InterviewIQ 2.0, including its frontend, backend, database, APIs, AI integration, security, and data flows.

But designing an application is only one part of software engineering.

We must also answer:

- How will we test that the application works correctly?
- How will we deploy it so real users can access it?
- How will we protect production data?
- How will we detect and fix errors?
- How will we handle increased traffic?
- How will we update the application without breaking it?

This module covers these areas and performs the final architecture review.

**Important:** This is still Phase 0. We are documenting decisions and planning implementation, not deploying the application yet.

---

## 2. Application Environments

Software applications generally use multiple environments. Each environment serves a different purpose.

### 2.1 Development environment

The development environment is where we build and test features locally.

For InterviewIQ:

- Next.js runs locally.
- FastAPI runs locally.
- PostgreSQL runs locally or through a development database.
- AI integration uses development API credentials.
- Test resumes and sample users are used.

Example:

| Component | Development configuration |
|---|---|
| Frontend | Local Next.js server |
| Backend | Local FastAPI server |
| Database | Local PostgreSQL |
| AI | Gemini development API key |
| File storage | Local development storage or a test storage provider |

Example local addresses:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000`
- API documentation: `http://localhost:8000/docs`

### 2.2 Testing environment

The testing environment verifies that individual features and components work correctly.

It should use:

- Test database.
- Test user accounts.
- Mock AI responses where appropriate.
- Sample PDF files.
- Automated test execution.

Testing should not accidentally modify real user data.

### 2.3 Staging environment

Staging is a production-like environment used before releasing changes to real users.

For example:

- Frontend: `staging.example.com`
- Backend: `api-staging.example.com`
- Database: Separate staging PostgreSQL database.

Staging helps identify deployment and configuration problems before production.

### 2.4 Production environment

Production is the live application used by real users.

It contains:

- Production frontend.
- Production backend.
- Production PostgreSQL database.
- Private file storage.
- Production AI credentials.
- Monitoring and error reporting.

**Important:** Development, testing, staging, and production must not share the same production database or sensitive credentials.

---

## 3. Deployment Architecture

Deployment means making our application available on servers or cloud infrastructure so users can access it over the internet.

InterviewIQ has three primary application components:

1. Next.js frontend.
2. FastAPI backend.
3. PostgreSQL database.

It also depends on external AI services and file storage.

### 3.1 Overall deployment architecture

```mermaid
flowchart TD
    U[User Browser]
    DNS[Domain and DNS]
    FE[Next.js Frontend]
    API[FastAPI Backend]
    DB[(PostgreSQL)]
    AI[Gemini API]
    FS[Private File Storage]

    U --> DNS
    DNS --> FE
    FE -->|HTTPS REST API| API
    API --> DB
    API --> AI
    API --> FS
```

### 3.2 Frontend deployment

The Next.js application is deployed to a hosting platform that supports Next.js.

Responsibilities:

- Deliver frontend pages.
- Render server-side content when required.
- Handle client-side interactions.
- Communicate with the FastAPI backend.
- Manage frontend environment configuration.

The frontend should communicate with the backend through a configured API base URL.

For example:

```env
NEXT_PUBLIC_API_URL=https://api.example.com
```

This is an illustrative production configuration. The actual domain will be selected later.

### 3.3 Backend deployment

FastAPI is deployed on a server or container hosting platform.

Responsibilities:

- Handle API requests.
- Authenticate users.
- Enforce authorization.
- Execute business logic.
- Access PostgreSQL.
- Communicate with Gemini.
- Process file uploads.
- Return responses to the frontend.

The backend must not depend on local development paths or hardcoded secrets.

### 3.4 Database deployment

PostgreSQL should be deployed using a managed database service or a properly maintained database server.

A managed PostgreSQL service can reduce operational work by providing features such as:

- Automated backups.
- Database monitoring.
- Maintenance support.
- Connection management.
- Recovery options.

The production database must be separate from the development database.

### 3.5 Domain and HTTPS

A domain gives users a stable address for accessing the application.

Example:

- `interviewiq.example.com` — frontend.
- `api.example.com` — backend.

HTTPS encrypts communication between users and the application.

TLS certificates should be configured for production domains.

Passwords, access tokens, uploaded resumes, and API requests must not be transmitted over unencrypted HTTP in production.

---

## 4. Production Environment Configuration

Applications need different configuration values in different environments.

We should use environment variables instead of hardcoding configuration inside source code.

Example backend configuration:

```env
APP_ENV=production
DATABASE_URL=postgresql+psycopg://...
SECRET_KEY=...
GEMINI_API_KEY=...
FRONTEND_URL=https://interviewiq.example.com
```

Example frontend configuration:

```env
NEXT_PUBLIC_API_URL=https://api.example.com
```

These are examples of configuration names, not actual credentials.

### Important security rules

1. Never commit `.env` files containing secrets to GitHub.
2. Add sensitive environment files to `.gitignore`.
3. Maintain an `.env.example` containing placeholder values.
4. Store production secrets in the hosting provider's secret-management facility.
5. Use separate credentials for development and production.
6. Rotate credentials if they are exposed.
7. Never expose private backend API keys through `NEXT_PUBLIC_` variables.

The frontend may expose its public API URL, but it must never expose the Gemini API key, database credentials, or JWT signing secret.

---

## 5. Database Deployment and Migration Strategy

Database deployment requires special attention because production contains real user information.

### 5.1 Database migrations

We use Alembic to manage database schema changes.

Suppose we add a new column to the `users` table.

Instead of manually modifying the production database, we create an Alembic migration.

Typical workflow:

1. Modify SQLAlchemy models.
2. Generate a migration.
3. Review the generated migration.
4. Test it against a development database.
5. Apply it to staging.
6. Verify application compatibility.
7. Apply it to production during deployment.

Example command:

```bash
alembic upgrade head
```

This applies migrations up to the latest revision.

**Never assume an automatically generated migration is correct. Review it before applying it to production.**

### 5.2 Backups

A database backup is a copy of database information that can be restored if data is lost or corrupted.

Production backup strategy should include:

- Automated regular backups.
- Appropriate backup retention.
- Secure backup storage.
- Restricted backup access.
- Periodic restoration tests.

A backup is useful only if it can actually be restored.

### 5.3 Connection pooling

Opening a new database connection for every request is inefficient.

Connection pooling allows the application to reuse a managed set of database connections.

SQLAlchemy supports connection pooling.

We should configure pool size and overflow limits according to the hosting environment and database capacity.

### 5.4 Production database security

- Use a dedicated database account for the application.
- Grant only the required permissions.
- Do not expose PostgreSQL publicly unless necessary.
- Restrict database network access.
- Encrypt connections where supported.
- Keep backups protected.
- Avoid logging passwords or sensitive user information.

---

## 6. File Storage Deployment

InterviewIQ allows users to upload resumes.

The uploaded PDF files should not be stored directly inside the production application directory.

A better approach is private object storage.

Examples of object storage services include Amazon S3 and compatible cloud storage services.

### Proposed architecture

```mermaid
flowchart TD
    U[User]
    FE[Next.js]
    API[FastAPI]
    DB[(PostgreSQL)]
    S[Private Object Storage]

    U --> FE
    FE --> API
    API -->|Store PDF| S
    API -->|Store metadata and reference| DB
```

The database stores information such as:

- Resume ID.
- User ID.
- Original filename.
- Storage reference.
- Upload status.
- Creation timestamp.

The actual PDF is stored in private object storage.

### Security requirements

- Validate file type and size.
- Generate safe storage filenames.
- Prevent executable uploads.
- Keep uploaded resumes private.
- Verify resource ownership before download.
- Avoid publicly accessible resume URLs.
- Use short-lived signed URLs if direct temporary access is required.
- Implement deletion policies for both database metadata and stored files.

The exact storage provider will be selected during implementation.

---

## 7. AI Provider Deployment

InterviewIQ initially uses Gemini for AI-related operations.

The production backend communicates with Gemini through our AI integration layer.

```text
FastAPI
   |
   v
AI Integration Layer
   |
   v
Gemini Adapter
   |
   v
Gemini API
```

The Gemini API key must be stored securely on the backend.

### Production considerations

1. Configure the correct production API key.
2. Monitor API usage.
3. Handle rate-limit responses.
4. Handle temporary provider failures.
5. Set reasonable request timeouts.
6. Validate AI-generated responses.
7. Monitor token consumption and cost.
8. Avoid sending unnecessary personal information to the provider.
9. Keep prompts and model configurations versioned.

AI requests may fail even when our application is working correctly.

For example:

- Provider unavailable.
- Rate limit exceeded.
- Request timeout.
- Invalid response.
- Malformed structured output.

The application must handle these failures gracefully.

---

## 8. Background Processing and Deployment

Some InterviewIQ operations may take longer than normal API requests.

Examples:

- Resume analysis.
- Large AI question-generation requests.
- Extensive answer evaluation.

If these operations become too slow for normal request-response processing, we can introduce background workers.

### Background processing architecture

```mermaid
flowchart TD
    U[User]
    API[FastAPI]
    Q[Job Queue]
    W[Background Worker]
    AI[Gemini API]
    DB[(PostgreSQL)]

    U --> API
    API --> DB
    API --> Q
    Q --> W
    W --> AI
    W --> DB
```

The API can return a job identifier and a processing status while the worker performs the longer operation.

Possible statuses:

- Pending.
- Processing.
- Completed.
- Failed.

For the MVP, we will not introduce a queue system without a demonstrated need.

When background processing becomes necessary, we will select an appropriate queue and worker technology based on workload and operational requirements.

---

## 9. Docker and Containerization

Docker packages an application and its dependencies into a container.

A container helps make the application environment more consistent across development and deployment.

### 9.1 Why Docker?

Without containerization, differences between developer machines and production servers can cause problems.

For example:

- Different Python versions.
- Different system dependencies.
- Different package versions.
- Missing configuration.

Docker helps reduce these inconsistencies.

### 9.2 Docker in InterviewIQ

We can eventually create:

- A frontend Docker image.
- A backend Docker image.
- A local PostgreSQL container.

Docker Compose can run multiple services together during local development.

Illustrative architecture:

```text
InterviewIQ
│
├── frontend container
│
├── backend container
│
└── postgres container
```

Docker is useful, but it does not mean every component must be containerized immediately.

We will introduce it when it improves development or deployment consistency.

---

## 10. CI/CD Pipeline

CI/CD stands for Continuous Integration and Continuous Delivery or Deployment.

It automates checks and deployment steps when code changes are pushed to the repository.

### 10.1 Continuous Integration (CI)

CI automatically checks whether new code works correctly.

For InterviewIQ, a CI pipeline could perform:

1. Checkout repository.
2. Install dependencies.
3. Run linting.
4. Run frontend type checking.
5. Run backend tests.
6. Run frontend tests.
7. Build the frontend.
8. Validate the backend application.

### 10.2 Continuous Delivery and Deployment

After successful checks, the application can be prepared for deployment or automatically deployed according to the release policy.

A possible workflow:

```mermaid
flowchart TD
    A[Developer Pushes Code]
    B[GitHub Actions]
    C[Install Dependencies]
    D[Lint and Type Check]
    E[Run Tests]
    F[Build Application]
    G{All Checks Pass?}
    H[Deploy to Staging]
    I[Production Approval]
    J[Deploy to Production]

    A --> B --> C --> D --> E --> F --> G
    G -->|No| K[Stop Pipeline]
    G -->|Yes| H --> I --> J
```

### 10.3 GitHub Actions

GitHub Actions can automate this workflow directly from our GitHub repository.

We can maintain workflow files under:

```text
.github/
└── workflows/
    ├── frontend-ci.yml
    ├── backend-ci.yml
    └── deployment.yml
```

These are proposed files. We will create them during implementation.

**Our initial goal:** automate code quality checks, tests, and builds before automating production deployment.

---

## 11. Testing Strategy

Testing verifies that the application behaves as expected.

We should not wait until the entire application is complete before testing.

Testing must happen throughout development.

### 11.1 Unit testing

Unit testing checks individual functions or components in isolation.

Example:

Testing a function that calculates an interview score.

```python
def calculate_score(obtained: int, maximum: int) -> float:
    if maximum <= 0:
        raise ValueError("Maximum score must be positive")

    return (obtained / maximum) * 100
```

Test:

```python
def test_calculate_score():
    assert calculate_score(8, 10) == 80
```

Unit tests should cover normal inputs, invalid inputs, and boundary cases.

### 11.2 Integration testing

Integration testing verifies that multiple components work together.

Examples:

- FastAPI endpoint with SQLAlchemy.
- Authentication service with PostgreSQL.
- Resume upload with storage.
- Interview service with question-generation service.

We should use an isolated test database and clean up test data.

### 11.3 API testing

API testing verifies that endpoints behave according to their documented contracts.

Example:

```text
POST /api/v1/auth/register
```

Test cases:

- Valid registration.
- Invalid email.
- Missing password.
- Duplicate email.
- Invalid request body.
- Correct response structure.
- Correct HTTP status code.

FastAPI's TestClient and HTTPX are suitable tools for API testing.

### 11.4 Frontend testing

Frontend testing checks whether UI components behave correctly.

Examples:

- Login form validation.
- Registration form.
- Resume upload component.
- Interview dashboard.
- Loading states.
- Error messages.

Possible tools include Vitest and React Testing Library.

### 11.5 End-to-end testing

End-to-end (E2E) testing verifies a complete user journey from the browser.

Example InterviewIQ workflow:

1. User registers.
2. User logs in.
3. User uploads a resume.
4. Resume analysis is requested.
5. User views extracted skills.
6. User starts an interview.
7. User submits an answer.
8. User receives evaluation feedback.

Playwright is a suitable option for browser-based E2E testing.

### 11.6 Security testing

Security testing checks whether the application protects user information and prevents unauthorized actions.

Examples:

- Accessing another user's resume.
- Accessing protected endpoints without authentication.
- Invalid JWT tokens.
- SQL injection attempts.
- Malicious file uploads.
- Brute-force login attempts.
- Exposed API secrets.
- Improper CORS configuration.

A critical rule: every user-owned resource must be checked against the authenticated user's identity on the backend.

### 11.7 Performance testing

Performance testing evaluates how the system behaves under different workloads.

Examples:

- Multiple users logging in simultaneously.
- Multiple resume uploads.
- Concurrent interview sessions.
- Slow AI provider responses.
- Database query performance.

We should measure:

- API response time.
- Error rate.
- Database connection usage.
- AI request latency.
- Resource consumption.

Load testing can be introduced when the application is ready for realistic traffic testing.

### 11.8 AI quality testing

Traditional software tests cannot fully measure the quality of AI-generated answers.

InterviewIQ needs a separate AI evaluation strategy.

Examples:

**Resume analysis testing**
- Are skills extracted correctly?
- Is experience represented accurately?
- Does the output follow the expected schema?

**Question generation testing**
- Are questions relevant to the resume?
- Is the difficulty appropriate?
- Are duplicate questions avoided?

**Answer evaluation testing**
- Is the feedback relevant?
- Does the score match the evaluation rubric?
- Does the model invent facts?
- Is the feedback consistent across similar answers?

We should maintain a small versioned collection of sample inputs and expected quality criteria.

Whenever we change prompts or models, we should run regression evaluations against this collection.

---

## 12. Testing Pyramid

The testing pyramid describes how testing effort can be distributed.

```text
             /\
            /  \
           / E2E\
          /------\
         /Integr. \
        /----------\
       / Unit Tests \
      /--------------\
```

### Unit tests

- Many tests.
- Fast execution.
- Test individual functions and components.

### Integration tests

- Moderate number.
- Test interactions between components.
- Verify database and API behavior.

### E2E tests

- Smaller number.
- Test important complete user journeys.
- Usually slower and more expensive to maintain.

We should not rely only on E2E testing. A healthy testing strategy uses all three levels.

---

## 13. Proposed Testing Tools

| Area | Proposed tool |
|---|---|
| Backend unit testing | pytest |
| Backend API testing | FastAPI TestClient / HTTPX |
| Backend linting | Ruff |
| Backend type checking | mypy, where useful |
| Frontend testing | Vitest |
| Frontend component testing | React Testing Library |
| Browser E2E testing | Playwright |
| CI/CD | GitHub Actions |
| API exploration | FastAPI OpenAPI / Swagger UI |

These are proposed tools, not a requirement to install everything immediately.

We should begin with the tools that support our actual implementation and expand the testing stack as the project grows.

---

## 14. Monitoring and Observability

Deploying an application does not mean our work is finished.

We need to know whether it is working correctly after deployment.

Observability helps us understand the internal state of the application through logs, metrics, and traces.

### 14.1 Logging

Logs record events that occur inside the application.

Examples:

```text
User registered successfully
Resume upload started
Resume analysis completed
AI provider request failed
Database connection error
```

Logs should include useful context, such as request IDs and timestamps.

Never log:

- Passwords.
- JWT secrets.
- API keys.
- Full sensitive resume contents.
- Unnecessary personal information.

### 14.2 Metrics

Metrics are numerical measurements of application behavior.

Examples:

- Number of registered users.
- API request count.
- API error rate.
- Average response time.
- Resume analysis success rate.
- AI request latency.
- AI usage and cost.
- Database connection utilization.

### 14.3 Health checks

A health endpoint indicates whether the application is operating properly.

Possible endpoints:

```text
GET /health
GET /ready
```

A basic health endpoint indicates whether the application process is running.

A readiness endpoint can check whether essential dependencies, such as the database, are available.

We should avoid exposing sensitive internal configuration through these endpoints.

### 14.4 Error monitoring

Error monitoring helps developers identify failures that occur in production.

We should capture:

- Unexpected backend exceptions.
- Frontend runtime errors.
- Failed API requests.
- AI provider failures.
- Important processing failures.

Monitoring tools can be selected during implementation.

---

## 15. Reliability, Scalability and Performance

Scalability means the application can handle increased usage without major performance degradation.

We should design for reasonable future growth without overengineering the MVP.

### 15.1 Stateless backend

The FastAPI application should avoid storing important user session state only in server memory.

Persistent information should be stored in PostgreSQL or an appropriate storage system.

This makes it easier to run multiple backend instances later.

### 15.2 Horizontal scaling

Horizontal scaling means adding more application instances rather than only increasing the capacity of one server.

For example:

```text
              Load Balancer
                    |
          ---------------------
          |                   |
      FastAPI 1            FastAPI 2
          |                   |
          ------- PostgreSQL -
```

This can help handle increased traffic.

It is a future scaling option, not something required for the initial release.

### 15.3 Database performance

We can improve database performance through:

- Appropriate indexes.
- Efficient SQL queries.
- Connection pooling.
- Pagination.
- Query optimization.
- Avoiding unnecessary repeated queries.

### 15.4 AI performance

AI requests may take longer than normal database operations.

We should use:

- Appropriate request timeouts.
- Bounded retries.
- Rate-limit handling.
- Background processing when justified.
- Response caching only where safe and appropriate.
- Monitoring of token usage and cost.

### 15.5 Reliability

The application should handle temporary failures without losing user data.

For example, if Gemini becomes unavailable during resume analysis:

1. The application records the failure.
2. The resume remains stored.
3. The analysis status is updated.
4. The user receives a useful error or retry message.
5. A controlled retry can be attempted where appropriate.

---

## 16. Deployment Rollback and Release Strategy

A deployment can introduce unexpected bugs.

A rollback strategy allows us to return to a previously working application version.

Example:

1. Version 1.0 is deployed.
2. Version 1.1 introduces an authentication issue.
3. The issue is identified.
4. The application is returned to the previous stable version.
5. The bug is fixed and tested.
6. A corrected release is deployed.

Database migrations require special care.

Rolling back application code does not automatically reverse a database migration safely.

For important schema changes, prefer backward-compatible migrations:

1. Add new structures without immediately removing old ones.
2. Deploy application code that supports the transition.
3. Migrate or backfill data if necessary.
4. Verify the new implementation.
5. Remove obsolete structures in a later release.

We should also retain a clear release history using Git tags or equivalent versioning.

---

## 17. Production Security Checklist

Before making InterviewIQ available to real users, verify the following.

### Authentication and authorization

- Passwords are securely hashed using bcrypt.
- JWT signing secrets are protected.
- Refresh tokens use an appropriate secure cookie strategy.
- Protected endpoints require authentication.
- User-owned resources enforce ownership checks.
- Administrative endpoints enforce role-based authorization.

### API security

- HTTPS is enabled.
- CORS allows only intended frontend origins.
- Request data is validated.
- Rate limiting is configured appropriately.
- Error responses do not expose internal secrets.
- File uploads are validated.

### Infrastructure security

- Production secrets are not committed to GitHub.
- Database access is restricted.
- File storage is private.
- Backups are protected.
- Dependencies are regularly updated.
- Production logs do not expose sensitive data.

### AI security

- Gemini API keys remain on the backend.
- User input is treated as untrusted.
- Prompt injection risks are considered.
- AI outputs are validated.
- Sensitive information is not unnecessarily sent to external AI services.

---

## 18. Cost Management

InterviewIQ has multiple potential sources of operating costs.

| Component | Potential cost |
|---|---|
| Frontend hosting | Hosting and bandwidth |
| Backend hosting | Compute and memory |
| PostgreSQL | Database storage and compute |
| File storage | Storage and data transfer |
| Gemini | API usage and tokens |
| Domain | Domain registration and renewal |
| Monitoring | Monitoring and error-reporting usage |

We should monitor costs from the beginning.

Important practices:

- Set provider usage alerts where available.
- Avoid unnecessary AI calls.
- Limit uploaded file sizes.
- Track token consumption.
- Use appropriate model selection.
- Avoid retaining unnecessary files.
- Monitor database and hosting resource usage.

The exact hosting providers and budget will be selected later, based on actual deployment needs.

---

## 19. Final InterviewIQ 2.0 Architecture

We can now combine the decisions from all 15 Phase 0 modules.

### 19.1 Final architecture

```mermaid
flowchart TB
    USER[User Browser]

    subgraph FRONTEND[Frontend Layer]
        NEXT[Next.js + TypeScript]
        UI[Pages and Components]
        CLIENT[API Client]
    end

    subgraph BACKEND[FastAPI Modular Monolith]
        API[API Layer]
        AUTH[Authentication]
        RESUME[Resume Management]
        ANALYSIS[Resume Analysis]
        QUESTIONS[Question Generation]
        INTERVIEW[Interview Management]
        EVALUATION[Answer Evaluation]
        ANALYTICS[Performance Analytics]
        SERVICES[Service and Repository Layers]
        AIADAPTER[AI Provider Adapter]
        STORAGE[Storage Integration]
    end

    DB[(PostgreSQL)]
    GEMINI[Gemini API]
    FILES[Private File Storage]
    WORKER[Future Background Workers]

    USER --> NEXT
    NEXT --> UI
    UI --> CLIENT
    CLIENT --> API
    API --> AUTH
    API --> RESUME
    API --> ANALYSIS
    API --> QUESTIONS
    API --> INTERVIEW
    API --> EVALUATION
    API --> ANALYTICS

    AUTH --> SERVICES
    RESUME --> SERVICES
    ANALYSIS --> SERVICES
    QUESTIONS --> SERVICES
    INTERVIEW --> SERVICES
    EVALUATION --> SERVICES
    ANALYTICS --> SERVICES

    SERVICES --> DB
    SERVICES --> AIADAPTER
    SERVICES --> STORAGE

    AIADAPTER --> GEMINI
    STORAGE --> FILES

    ANALYSIS -. Future async processing .-> WORKER
    EVALUATION -. Future async processing .-> WORKER
```

This is the logical architecture. Some deployment details, such as worker infrastructure and the exact storage provider, remain future implementation decisions.

### 19.2 Final technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js |
| Programming language | TypeScript |
| Styling | Tailwind CSS |
| Backend | FastAPI |
| Backend language | Python |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT + bcrypt |
| AI provider | Google Gemini |
| API style | REST |
| API documentation | OpenAPI / Swagger |
| Backend testing | pytest |
| Frontend testing | Vitest and React Testing Library |
| E2E testing | Playwright |
| Version control | Git and GitHub |
| CI/CD | GitHub Actions |

### 19.3 Final architectural decisions

| Area | Decision |
|---|---|
| Architecture style | Modular monolith |
| Frontend/backend | Separate Next.js and FastAPI applications |
| Database | Shared PostgreSQL database |
| Database design | Normalized core tables with selective JSONB |
| API architecture | REST with `/api/v1` |
| Authentication | JWT with secure refresh-token handling |
| AI architecture | Provider abstraction with Gemini initially |
| AI processing | Structured outputs with validation |
| RAG | Deferred until a real retrieval use case exists |
| Traditional ML | Deferred until sufficient data and a justified prediction problem exist |
| File storage | Private object storage abstraction |
| Background processing | Introduce when long-running workloads justify it |
| Deployment | Separate frontend, backend, and database environments |
| Testing | Unit, integration, API, E2E, security, and AI quality testing |
| CI/CD | GitHub Actions |
| Scaling | Stateless backend and future horizontal scaling |

---

## 20. Decisions We Are Intentionally Deferring

Not every architectural decision must be finalized before coding.

The following decisions can be made when we have implementation requirements and actual usage data.

| Decision | Why deferred? |
|---|---|
| Frontend hosting provider | Depends on deployment requirements and budget |
| Backend hosting provider | Depends on resource requirements |
| PostgreSQL hosting provider | Depends on hosting and operational needs |
| Object storage provider | Depends on deployment environment |
| Background queue technology | Depends on processing workload |
| Exact Gemini model version | Depends on quality, latency, and pricing |
| Rate-limit thresholds | Depends on expected usage |
| Advanced monitoring platform | Depends on operational needs |
| Separate ML service | Not justified for the initial application |
| Separate vector database | Not justified without a clear RAG requirement |

Deferring a decision is not the same as forgetting it. It means we will make that decision when enough information is available.

---

## 21. Final Phase 0 Completion Checklist

Before beginning implementation, verify that the architecture documentation is organized and consistent.

### Documentation checklist

- [ ] Software architecture fundamentals
- [ ] Requirements engineering
- [ ] User stories and use cases
- [ ] Functional feature breakdown
- [ ] Software design principles
- [ ] Architecture pattern selection
- [ ] High-level system architecture
- [ ] Low-level design and module design
- [ ] Database design
- [ ] API-first design
- [ ] Application security design
- [ ] AI engineering architecture
- [ ] RAG architecture
- [ ] ML and advanced interview architecture
- [ ] Deployment, testing and final architecture review

### Architecture checklist

- [ ] Frontend and backend responsibilities are defined.
- [ ] Major business modules are identified.
- [ ] Database entities and relationships are documented.
- [ ] API contracts are planned.
- [ ] Authentication and authorization are designed.
- [ ] AI integration is separated from business logic.
- [ ] Resume file storage is designed.
- [ ] Testing strategy is documented.
- [ ] Deployment strategy is documented.
- [ ] Deferred decisions are recorded.

---

## 22. What Comes Next? Phase 1 – Project Setup and Foundations

Completing Phase 0 means we have a documented architecture and a development direction.

Now we can move into implementation.

Our next phase should establish the actual project foundations.

### Proposed Phase 1 roadmap

| Module | Work |
|---|---|
| 1 | Repository inspection and project structure |
| 2 | Development environment and tooling |
| 3 | Frontend Next.js setup |
| 4 | Backend FastAPI setup |
| 5 | PostgreSQL configuration |
| 6 | SQLAlchemy and Alembic setup |
| 7 | Environment configuration and security foundations |
| 8 | Logging and error-handling foundations |
| 9 | Testing infrastructure |
| 10 | Git workflow and CI foundations |

The frontend-first development strategy remains:

**Frontend → Backend → Integration**

We will use the API contracts designed in Module 10 so the frontend can initially work with mock data while the backend is being developed.

### Final principle

Do not start adding features randomly.

Build a stable foundation first, follow the architecture, test each module, and integrate components through clearly defined contracts.

**End of Phase 0 documentation.**