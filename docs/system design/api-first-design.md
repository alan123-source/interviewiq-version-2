# Module 10 – API-First Design

**Project:** InterviewIQ 2.0  
**Phase:** Phase 0 – Architecture and System Design  
**Document:** API-First Design  
**Status:** Proposed API contract

---

## 1. Introduction to API-First Design

API stands for Application Programming Interface.

An API allows two software systems or components to communicate with each other.

In InterviewIQ, we have two major application layers:

- Frontend: Next.js
- Backend: FastAPI

The frontend handles the user interface, while the backend handles business logic, authentication, database operations, and AI processing.

The frontend communicates with the backend through APIs.

### What is API-First Design?

API-First Design is an approach in which API contracts are planned and defined before implementing the frontend and backend.

Instead of building both sides independently and deciding their communication later, we first agree on:

- API endpoints.
- HTTP methods.
- Request formats.
- Response formats.
- Authentication requirements.
- Error responses.
- Status codes.
- Validation rules.

Both frontend and backend developers can then work using the same contract.

### Why is API-First Design important for InterviewIQ?

Our development sequence is:

1. Frontend development.
2. Backend development.
3. Frontend-backend integration.

Without predefined API contracts, the frontend may expect one response format while the backend returns another.

For example, the frontend might expect:

```json
{
  "user": {
    "name": "Alan"
  }
}
```

But the backend might return:

```json
{
  "name": "Alan"
}
```

Both contain the user's name, but their structures differ.

This creates unnecessary integration problems.

API-First Design prevents these mismatches.

---

## 2. Understanding REST APIs

We will use REST-style APIs for communication between Next.js and FastAPI.

REST stands for Representational State Transfer.

It is an architectural style used to design network APIs.

REST APIs commonly use HTTP methods to perform operations on resources.

### Important HTTP methods

| Method | Purpose | InterviewIQ example |
|---|---|---|
| GET | Retrieve data | Get user profile |
| POST | Create or trigger an operation | Register a user |
| PUT | Replace or update a resource | Replace interview settings |
| PATCH | Partially update a resource | Update user name |
| DELETE | Delete a resource | Delete a resume |

### Example

Suppose we want to retrieve a user's resumes.

```http
GET /api/v1/resumes
```

To upload a resume:

```http
POST /api/v1/resumes
```

To delete a resume:

```http
DELETE /api/v1/resumes/{resume_id}
```

### REST resource naming conventions

Use nouns rather than action names wherever possible.

Good:

```http
GET /api/v1/interviews
POST /api/v1/interviews
GET /api/v1/interviews/{interview_id}
```

Avoid:

```http
GET /api/v1/getInterviews
POST /api/v1/createInterview
```

The HTTP method already communicates the operation.

Some operations, such as starting an interview or generating questions, are actions rather than ordinary CRUD operations. These can be represented through clearly named action subresources.

---

## 3. API Versioning

API versioning allows us to introduce changes without unexpectedly breaking existing clients.

We will use URL-based versioning.

Example:

```http
/api/v1/auth/login
/api/v1/resumes
/api/v1/interviews
```

If a future version introduces breaking changes, we can create:

```http
/api/v2/...
```

### Why version APIs?

Imagine InterviewIQ has a mobile application in the future.

If we make a breaking change to an existing API, older clients may stop working.

Versioning gives us a way to support different API contracts during a transition.

**InterviewIQ decision:** Use `/api/v1` for the initial API.

---

## 4. API Base URL and Structure

During local development, FastAPI may run at:

```text
http://localhost:8000
```

Our API base URL will be:

```text
http://localhost:8000/api/v1
```

In production, the frontend will communicate with the deployed backend using HTTPS.

### API structure

```text
/api/v1
│
├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── POST /refresh
│   ├── POST /logout
│   └── GET  /me
│
├── /users
│   ├── GET   /me
│   └── PATCH /me
│
├── /resumes
│   ├── POST   /
│   ├── GET    /
│   ├── GET    /{resume_id}
│   ├── DELETE /{resume_id}
│   └── GET    /{resume_id}/analyses
│
├── /resume-analyses
│   ├── POST /{analysis_id}/retry
│   └── GET  /{analysis_id}
│
├── /interviews
│   ├── POST / 
│   ├── GET  /
│   ├── GET  /{interview_id}
│   ├── POST /{interview_id}/start
│   ├── POST /{interview_id}/complete
│   └── GET  /{interview_id}/questions
│
├── /questions
│   └── GET /{question_id}
│
├── /answers
│   ├── POST /
│   └── GET  /{answer_id}
│
├── /evaluations
│   ├── POST /{answer_id}/generate
│   └── GET  /{evaluation_id}
│
└── /analytics
    └── GET /dashboard
```

This is a proposed route structure. We can adjust it as detailed requirements become clearer.

---

## 5. Request and Response Structure

An API request contains information sent from the frontend to the backend.

An API response contains the result returned by the backend.

### 5.1 Request components

A request can contain:

- HTTP method.
- URL.
- Headers.
- Path parameters.
- Query parameters.
- Request body.

Example:

```http
POST /api/v1/auth/login
Content-Type: application/json
```

Request body:

```json
{
  "email": "alan@example.com",
  "password": "example-password"
}
```

### 5.2 Response components

A response contains:

- HTTP status code.
- Response headers.
- Response body.

Example:

```http
200 OK
```

Response body:

```json
{
  "access_token": "example-access-token",
  "token_type": "bearer",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Alan",
    "email": "alan@example.com",
    "role": "user"
  }
}
```

This is an illustrative response. Real tokens must be generated by the backend.

### 5.3 JSON

JSON stands for JavaScript Object Notation.

It is a lightweight format for exchanging structured data.

We will use JSON for most API requests and responses.

Exception: Resume uploads will use multipart form data because they contain files.

---

## 6. HTTP Status Codes

HTTP status codes communicate the result of an API request.

### 2xx – Success

| Status | Meaning | Example |
|---|---|---|
| 200 | OK | Profile retrieved |
| 201 | Created | Account registered |
| 202 | Accepted | AI processing started |
| 204 | No Content | Resource deleted |

### 4xx – Client errors

| Status | Meaning | Example |
|---|---|---|
| 400 | Bad Request | Invalid operation |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | User lacks permission |
| 404 | Not Found | Resume does not exist |
| 409 | Conflict | Email already registered |
| 413 | Content Too Large | Resume exceeds upload limit |
| 415 | Unsupported Media Type | Invalid upload format |
| 422 | Unprocessable Content | Validation failure |
| 429 | Too Many Requests | Rate limit exceeded |

### 5xx – Server errors

| Status | Meaning | Example |
|---|---|---|
| 500 | Internal Server Error | Unexpected backend failure |
| 502 | Bad Gateway | Upstream service failure |
| 503 | Service Unavailable | Temporary service outage |
| 504 | Gateway Timeout | Upstream request timed out |

The backend must use status codes consistently.

For example, invalid login credentials should not return HTTP 500. They should return an appropriate authentication error, normally 401.

---

## 7. Standard API Response Format

A consistent response structure makes frontend development easier.

We will use the following general success response structure:

```json
{
  "data": {
    "id": "resource-id",
    "name": "Example"
  },
  "message": "Operation completed successfully"
}
```

For list responses, we can use:

```json
{
  "data": [
    {
      "id": "resume-1",
      "filename": "resume.pdf"
    },
    {
      "id": "resume-2",
      "filename": "updated_resume.pdf"
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 10,
    "total_items": 2,
    "total_pages": 1
  }
}
```

The `pagination` object is used for paginated collection endpoints.

### Standard error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The provided data is invalid",
    "details": [
      {
        "field": "email",
        "message": "Invalid email address"
      }
    ]
  }
}
```

### Benefits

- Consistent frontend error handling.
- Easier debugging.
- Predictable response structures.
- Easier API documentation.

The backend should avoid exposing stack traces, internal database errors, or sensitive information in error responses.

---

## 8. Authentication and Authorization in APIs

Most InterviewIQ endpoints will require authentication.

We will use JWT-based authentication.

JWT stands for JSON Web Token.

A JWT is a token containing claims that can be verified by the backend.

### Authentication flow

1. User enters email and password.
2. Frontend sends login request.
3. Backend verifies credentials.
4. Backend issues an access token.
5. Frontend uses the token when calling protected APIs.
6. Backend validates the token before processing protected requests.

Example request:

```http
GET /api/v1/users/me
Authorization: Bearer <access_token>
```

### Access token and refresh token

**Access token:**

- Used to authenticate API requests.
- Should have a relatively short lifetime.

**Refresh token:**

- Used to obtain a new access token.
- Should have a longer lifetime.
- Must be protected carefully.
- Should support revocation or session termination.

For the proposed web application, we should prefer secure, HttpOnly, Secure, appropriately configured SameSite cookies for refresh-token storage.

Access-token storage should be designed carefully to reduce exposure to cross-site scripting.

We should not store sensitive authentication tokens in ordinary local storage without evaluating the risks.

### Authorization

Authentication verifies identity.

Authorization checks permissions.

Example:

A user requests:

```http
GET /api/v1/resumes/{resume_id}
```

The backend must verify:

- The user is authenticated.
- The resume exists.
- The resume belongs to the authenticated user.

A user must not be able to access another user's resume by changing the UUID.

---

## 9. Designing InterviewIQ Authentication APIs

### 9.1 Register

**Endpoint**

```http
POST /api/v1/auth/register
```

Request:

```json
{
  "name": "Alan",
  "email": "alan@example.com",
  "password": "StrongPassword123!"
}
```

Success:

```http
201 Created
```

Response:

```json
{
  "data": {
    "id": "user-uuid",
    "name": "Alan",
    "email": "alan@example.com",
    "role": "user"
  },
  "message": "Account created successfully"
}
```

Validation:

- Name must not be empty.
- Email must have a valid format.
- Email must be unique.
- Password must meet the defined password policy.

The response must never contain the password or password hash.

### 9.2 Login

**Endpoint**

```http
POST /api/v1/auth/login
```

Request:

```json
{
  "email": "alan@example.com",
  "password": "StrongPassword123!"
}
```

Success:

```http
200 OK
```

Response:

```json
{
  "data": {
    "access_token": "example-token",
    "token_type": "bearer",
    "expires_in": 900,
    "user": {
      "id": "user-uuid",
      "name": "Alan",
      "email": "alan@example.com",
      "role": "user"
    }
  }
}
```

The refresh token should be delivered through the selected secure cookie strategy rather than exposed unnecessarily in the JSON body.

### 9.3 Refresh token

**Endpoint**

```http
POST /api/v1/auth/refresh
```

Purpose:

Obtain a new access token using a valid refresh-token session.

The refresh token is sent through the configured secure cookie.

### 9.4 Logout

**Endpoint**

```http
POST /api/v1/auth/logout
```

Purpose:

- Revoke the current refresh-token session.
- Clear the refresh-token cookie.
- End the authenticated session.

### 9.5 Get current user

**Endpoint**

```http
GET /api/v1/auth/me
```

Success:

```json
{
  "data": {
    "id": "user-uuid",
    "name": "Alan",
    "email": "alan@example.com",
    "role": "user"
  }
}
```

---

## 10. Designing Resume APIs

Resume management is a core InterviewIQ feature.

### 10.1 Upload resume

**Endpoint**

```http
POST /api/v1/resumes
```

Content type:

```http
Content-Type: multipart/form-data
```

Request fields:

- `file`: PDF document.

The backend should:

1. Authenticate the user.
2. Validate file type and size.
3. Generate a safe storage name.
4. Store the uploaded file.
5. Extract resume text.
6. Create the resume database record.
7. Initiate resume analysis.
8. Return the resource and its processing status.

Because analysis may take time, the upload endpoint should not wait for every AI operation to finish.

Example response:

```http
202 Accepted
```

```json
{
  "data": {
    "id": "resume-uuid",
    "filename": "alan_resume.pdf",
    "status": "processing"
  },
  "message": "Resume uploaded successfully. Processing has started."
}
```

### 10.2 List resumes

```http
GET /api/v1/resumes?page=1&page_size=10
```

Returns the authenticated user's resumes.

### 10.3 Get resume details

```http
GET /api/v1/resumes/{resume_id}
```

Returns metadata and processing status.

The API should not expose file storage credentials or internal storage paths.

### 10.4 Get resume analysis history

```http
GET /api/v1/resumes/{resume_id}/analyses
```

Returns previous analyses associated with that resume.

### 10.5 Delete resume

```http
DELETE /api/v1/resumes/{resume_id}
```

Deletes the user's resume according to the application's retention policy.

The backend must also coordinate deletion of the stored PDF and related records.

---

## 11. Designing AI Processing APIs

AI processing can take longer than normal database operations.

We should design the APIs around asynchronous processing.

### What is asynchronous processing?

In synchronous processing, the request waits until the operation finishes.

Example:

A user uploads a resume and waits for the AI model to complete the entire analysis.

This can cause long response times and timeouts.

In asynchronous processing:

1. The user submits a request.
2. The backend accepts it.
3. The backend creates a processing job.
4. A worker performs the AI operation.
5. The result is stored.
6. The frontend retrieves the updated status and result.

### InterviewIQ processing states

For resume analysis:

- pending
- processing
- completed
- failed

For answer evaluation:

- pending
- processing
- completed
- failed

### Checking analysis status

```http
GET /api/v1/resume-analyses/{analysis_id}
```

Processing response:

```json
{
  "data": {
    "id": "analysis-uuid",
    "status": "processing",
    "result": null
  }
}
```

Completed response:

```json
{
  "data": {
    "id": "analysis-uuid",
    "status": "completed",
    "result": {
      "technical_skills": [
        "Python",
        "React",
        "Node.js"
      ],
      "strengths": [
        "Backend development"
      ],
      "skill_gaps": [
        "System design"
      ]
    }
  }
}
```

The actual result structure will be formally defined using the resume-analysis schema.

### Important architecture decision

We will initially design the API to support asynchronous processing.

The specific background-processing technology will be selected when implementing the backend. We do not need to commit to a queue system during this API-design module.

---

## 12. Designing Interview APIs

Interview sessions are one of the main features of InterviewIQ.

### 12.1 Create interview

```http
POST /api/v1/interviews
```

Request:

```json
{
  "resume_id": "resume-uuid",
  "title": "Backend Developer Mock Interview",
  "interview_type": "technical",
  "configuration": {
    "difficulty": "intermediate",
    "question_count": 10,
    "duration_minutes": 30,
    "topics": [
      "Python",
      "Data Structures",
      "DBMS"
    ]
  }
}
```

The backend validates the resume ownership and interview configuration.

It creates the interview and initiates question generation.

Example:

```http
202 Accepted
```

```json
{
  "data": {
    "id": "interview-uuid",
    "status": "generating_questions"
  },
  "message": "Interview creation started"
}
```

### 12.2 Get interview

```http
GET /api/v1/interviews/{interview_id}
```

Returns interview details and current status.

### 12.3 List interviews

```http
GET /api/v1/interviews?page=1&page_size=10
```

Returns the authenticated user's interview history.

### 12.4 Start interview

```http
POST /api/v1/interviews/{interview_id}/start
```

Transitions an eligible interview into the in-progress state.

### 12.5 Get interview questions

```http
GET /api/v1/interviews/{interview_id}/questions
```

Returns the questions associated with the interview.

### 12.6 Complete interview

```http
POST /api/v1/interviews/{interview_id}/complete
```

Marks the interview as completed after validating the allowed state transition.

---

## 13. Designing Answer and Evaluation APIs

### 13.1 Submit answer

```http
POST /api/v1/answers
```

Request:

```json
{
  "question_id": "question-uuid",
  "answer_text": "Python is a high-level programming language..."
}
```

The backend should:

1. Authenticate the user.
2. Verify question and interview ownership.
3. Validate the interview state.
4. Create a new answer attempt.
5. Initiate evaluation.
6. Return the answer and processing status.

Example:

```http
202 Accepted
```

```json
{
  "data": {
    "id": "answer-uuid",
    "question_id": "question-uuid",
    "attempt_number": 1,
    "evaluation_status": "pending"
  },
  "message": "Answer submitted successfully"
}
```

### 13.2 Generate evaluation

```http
POST /api/v1/evaluations/{answer_id}/generate
```

This endpoint can be used to initiate a re-evaluation when allowed by the business rules.

The system must avoid accidental duplicate processing from repeated requests. An idempotency mechanism or a clear processing-state check can help.

### 13.3 Get evaluation

```http
GET /api/v1/evaluations/{evaluation_id}
```

Returns the evaluation status and result.

Example completed result:

```json
{
  "data": {
    "id": "evaluation-uuid",
    "status": "completed",
    "score": 85.5,
    "feedback": "Good explanation with room for more technical depth.",
    "evaluation_data": {
      "correctness": 90,
      "clarity": 85,
      "technical_depth": 80,
      "strengths": [
        "Clear explanation"
      ],
      "improvements": [
        "Discuss time complexity"
      ]
    }
  }
}
```

The evaluation is stored as a separate record so that multiple evaluations can be preserved.

---

## 14. Pagination, Filtering and Sorting

When a user has many resumes or interviews, returning every record in one response is inefficient.

Pagination divides a large collection into smaller pages.

### Example

```http
GET /api/v1/interviews?page=1&page_size=10
```

Parameters:

- `page`: Page number.
- `page_size`: Number of records per page.

Example response:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "page_size": 10,
    "total_items": 45,
    "total_pages": 5
  }
}
```

### Filtering

Filtering returns records that match specific conditions.

Example:

```http
GET /api/v1/interviews?status=completed
```

### Sorting

Sorting changes the order of returned records.

Example:

```http
GET /api/v1/interviews?sort_by=created_at&order=desc
```

### Design rules

- Set a maximum page size.
- Validate filter and sorting parameters.
- Allowlist sortable fields.
- Always apply user ownership restrictions.
- Avoid returning unnecessary large fields in list responses.

---

## 15. API Validation

Validation ensures that incoming requests contain acceptable data.

We will use Pydantic with FastAPI for request and response validation.

Example:

A registration request should validate:

- Name is not empty.
- Email is valid.
- Password satisfies the password policy.

A resume upload should validate:

- File extension and actual content.
- File size.
- Allowed MIME type.
- User authorization.
- Storage limits.

An interview request should validate:

- Resume exists and belongs to the user.
- Question count is within the allowed range.
- Difficulty is supported.
- Interview type is valid.

### Where should validation happen?

**Frontend validation:**

Provides immediate feedback and improves user experience.

**Backend validation:**

Enforces rules and protects the application.

Frontend validation must never be treated as a replacement for backend validation.

---

## 16. Rate Limiting and API Protection

Rate limiting restricts how frequently a client can call an API.

It helps protect the application from:

- Brute-force login attempts.
- Automated abuse.
- Excessive AI requests.
- Accidental repeated submissions.
- Resource exhaustion.

InterviewIQ should consider different limits for different operations.

Example:

| Endpoint category | Protection |
|---|---|
| Login | Strict rate limit |
| Registration | Rate limit |
| Resume upload | File and frequency limits |
| AI question generation | Usage limits |
| Answer evaluation | Usage limits |
| Normal GET requests | Reasonable request limits |

The exact thresholds should be selected based on expected usage and deployment capacity.

For AI operations, rate limiting should be combined with usage quotas and duplicate-request protection.

---

## 17. CORS and Frontend-Backend Communication

CORS stands for Cross-Origin Resource Sharing.

Browsers enforce same-origin restrictions to control requests between different origins.

An origin consists of:

- Scheme.
- Host.
- Port.

For example:

Frontend:

```text
http://localhost:3000
```

Backend:

```text
http://localhost:8000
```

These are different origins because their ports differ.

FastAPI must be configured to allow the intended frontend origin.

In production, the allowed origins should be explicitly configured.

Avoid allowing every origin when credentials or authentication cookies are involved.

If using cookies for refresh-token authentication:

- Configure credentialed CORS correctly.
- Use explicit allowed origins.
- Configure cookie attributes appropriately.
- Consider CSRF protection for cookie-authenticated state-changing requests.

CORS is not an authentication mechanism.

---

## 18. OpenAPI and API Documentation

OpenAPI is a standard specification for describing HTTP APIs.

FastAPI automatically generates OpenAPI documentation from:

- Routes.
- Request models.
- Response models.
- Parameters.
- Validation rules.

FastAPI provides interactive documentation, commonly available at:

```text
/docs
```

It also provides an alternative documentation interface at:

```text
/redoc
```

### Why is this useful?

- Frontend developers can understand API contracts.
- Developers can test endpoints.
- Request and response formats are documented.
- Integration becomes easier.
- API documentation can be shared with the team.

For InterviewIQ, OpenAPI will be an important source of truth alongside our planned API contract documentation.

---

## 19. Frontend-First Development Using Mock APIs

This is one of the most important sections for our development strategy.

We decided to build the frontend first.

But the backend will not exist yet.

How can the frontend communicate with an API that has not been implemented?

We use mock data and mock API responses.

### What is mock data?

Mock data is sample data used during development to simulate real backend responses.

Example:

```json
{
  "data": {
    "id": "resume-001",
    "filename": "alan_resume.pdf",
    "status": "completed"
  }
}
```

The frontend can use this response to build:

- Resume cards.
- Resume details.
- Analysis dashboards.
- Processing indicators.
- Error states.

Later, the actual FastAPI backend will return responses matching the same contract.

### Proposed frontend API organization

```text
frontend/
└── src/
    ├── app/
    │   ├── login/
    │   ├── register/
    │   └── dashboard/
    ├── components/
    ├── features/
    │   ├── auth/
    │   ├── resumes/
    │   ├── interviews/
    │   └── analytics/
    ├── lib/
    │   ├── api/
    │   │   ├── client.ts
    │   │   ├── auth.ts
    │   │   ├── resumes.ts
    │   │   ├── interviews.ts
    │   │   └── evaluations.ts
    │   └── mocks/
    │       ├── auth.ts
    │       ├── resumes.ts
    │       └── interviews.ts
    └── types/
        ├── auth.ts
        ├── resume.ts
        └── interview.ts
```

This is a proposed organization. The exact structure will be finalized during frontend architecture and implementation.

### Mock API workflow

1. Define the API contract.
2. Define TypeScript types matching the contract.
3. Create mock API functions.
4. Build frontend components using mock functions.
5. Complete the backend using the same contract.
6. Replace mock implementations with real API calls.
7. Test integration.

The UI should not depend directly on hardcoded sample data inside individual components.

Instead, it should consume a consistent API layer.

This makes switching from mock data to real backend data much easier.

---

## 20. API Contract Documentation

We should maintain a central document containing the API definitions.

Proposed location:

```text
docs/
└── 02-system-design/
    └── api-contracts/
        ├── README.md
        ├── authentication.md
        ├── users.md
        ├── resumes.md
        ├── resume-analysis.md
        ├── interviews.md
        ├── questions.md
        ├── answers.md
        ├── evaluations.md
        └── analytics.md
```

Each API contract should define:

1. Endpoint.
2. HTTP method.
3. Authentication requirement.
4. Path and query parameters.
5. Request body.
6. Success response.
7. Error responses.
8. Validation rules.
9. Ownership and authorization rules.
10. Processing behavior.

The module-level document provides the overall API strategy. The detailed endpoint contracts can be finalized before frontend implementation.

---

## 21. Important API Design Decisions for InterviewIQ

| Decision | Selected approach |
|---|---|
| API style | REST |
| Backend framework | FastAPI |
| API versioning | URL-based `/api/v1` |
| Data exchange | JSON |
| File upload | Multipart form data |
| Authentication | JWT-based |
| Refresh token | Secure HttpOnly cookie strategy |
| Request validation | Pydantic |
| Response format | Consistent JSON structure |
| Error format | Standard error object |
| Documentation | OpenAPI |
| Pagination | Page-based initially |
| Long AI operations | Asynchronous processing |
| Frontend development | Mock API responses |
| API contract | Defined before implementation |
| CORS | Explicit frontend origin configuration |

---

## 22. Final API Design Checklist

Before implementation, verify:

- [ ] All API resources have been identified.
- [ ] Endpoints use consistent naming.
- [ ] HTTP methods are appropriate.
- [ ] API versioning is defined.
- [ ] Request formats are documented.
- [ ] Response formats are documented.
- [ ] HTTP status codes are consistent.
- [ ] Authentication requirements are defined.
- [ ] Authorization and ownership checks are defined.
- [ ] Validation rules are documented.
- [ ] Error response structure is consistent.
- [ ] Pagination and filtering are planned.
- [ ] Long-running AI operations support asynchronous processing.
- [ ] File upload behavior is defined.
- [ ] Rate limiting is considered.
- [ ] CORS and cookie security are considered.
- [ ] OpenAPI documentation is planned.
- [ ] Frontend mock data matches the API contract.
- [ ] Backend implementation will follow the same contract.

---

## 23. Final Summary

API-First Design ensures that the frontend and backend follow a common communication contract.

For InterviewIQ 2.0, we selected:

- REST APIs.
- FastAPI as the backend framework.
- `/api/v1` for API versioning.
- JSON for normal data exchange.
- Multipart form data for resume uploads.
- JWT-based authentication.
- Pydantic for validation.
- Standard response and error formats.
- OpenAPI for API documentation.
- Asynchronous processing for long-running AI operations.
- Mock API responses for frontend-first development.

The most important decision is that **the frontend and backend must follow the same API contracts**.

This allows us to develop the frontend independently and integrate the real backend later without redesigning the entire application.

---

**Next module: Module 11 – Application Security Design.**

We will design authentication, authorization, password security, JWT handling, secure file uploads, API protection, database security, and application-level threat prevention before implementation.