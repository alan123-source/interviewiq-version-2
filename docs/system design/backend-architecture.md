# ADR-001: Modular Monolithic Backend Architecture

**Status:** Accepted

## Context

InterviewIQ 2.0 is an AI-powered interview preparation platform being developed initially by a solo developer.

The application contains multiple business capabilities, including authentication, resume management, resume analysis, question generation, interview management, answer evaluation, performance analytics, and administration.

The architecture must support maintainability, testability, controlled dependencies, and future growth without introducing unnecessary infrastructure complexity.

## Options Considered

1. Traditional Monolithic Architecture
2. Modular Monolithic Architecture
3. Microservices Architecture

## Decision

Use a **Modular Monolithic Architecture** for the initial backend.

The backend will be implemented using FastAPI and organized into independent business modules with controlled internal communication.

Each module will follow a layered structure where appropriate:

- Router Layer
- Schema Layer
- Service Layer
- Repository Layer
- Model Layer

## Reasons

- Suitable for a solo developer.
- Provides clear business module boundaries.
- Keeps deployment and infrastructure simple.
- Supports independent testing of business logic.
- Reduces distributed-system complexity.
- Allows future extraction of modules when justified by actual requirements.

## Consequences

### Positive

- Clear separation of responsibilities.
- Easier development and debugging.
- Simpler deployment.
- Lower initial infrastructure costs.
- Better maintainability compared with an unstructured monolith.

### Negative

- All modules share the same application runtime.
- Individual modules cannot be independently deployed or scaled.
- Developers must maintain strict module boundaries.

## Future Considerations

If a particular workload requires independent scaling, deployment, or fault isolation, that business module can be evaluated for extraction into a separate service.

Microservices will not be introduced without a demonstrated architectural need.