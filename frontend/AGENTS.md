<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# InterviewIQ 2.0 – Project Development Guidelines

## 1. Project Overview

InterviewIQ is an AI-powered interview preparation and assessment platform.

The application enables users to:
- Register and manage accounts.
- Upload resumes and extract technical skills.
- Configure personalized technical interviews.
- Participate in interview sessions.
- Submit answers and receive evaluations.
- View interview history.
- Track performance and interview readiness.
- Identify skill gaps.
- Receive personalized learning recommendations.

Future capabilities include RAG-based interviews, voice interviews, coding interviews and ML-based readiness scoring.

## 2. Technology Stack

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- Shadcn UI
- Lucide React
- React Hook Form
- Zod
- TanStack Query when justified
- Zustand when justified
- Recharts
- Sonner
- Fetch API
- Vitest
- React Testing Library
- Playwright

Use versions compatible with the installed project. Verify package APIs and local Next.js documentation before implementation.

## 3. Architecture Principles

Follow the architecture decisions established in Phase 0.

- Feature-based architecture.
- Separation of concerns.
- Modular and maintainable components.
- Strict TypeScript.
- Server Components by default.
- Client Components only when interactivity requires them.
- Centralized API client.
- Separate service layer.
- Reusable validation schemas.
- Mock services before backend integration.
- Follow SOLID, DRY, KISS and YAGNI.
- Avoid unnecessary abstractions and dependencies.

Never independently change accepted Phase 0 architecture decisions. Propose an Architecture Decision Record (ADR) update before making architectural changes.

## 4. Folder Responsibilities

- `src/app/`: Routes, layouts and route-level composition.
- `src/components/ui/`: Generic reusable UI primitives.
- `src/components/layout/`: Shared navigation and layout components.
- `src/components/shared/`: Cross-feature components.
- `src/features/`: Feature-specific components, hooks, services, schemas and types.
- `src/hooks/`: Shared React hooks.
- `src/lib/`: API infrastructure, utilities, mock infrastructure and validation helpers.
- `src/services/`: Application service layer.
- `src/types/`: Shared TypeScript types.
- `src/constants/`: Shared application constants.
- `src/stores/`: Client-side state management.
- `tests/`: Automated tests.
- `docs/frontend/`: Frontend architecture and implementation documentation.

Create directories and files only when they are required. Do not create empty placeholder files.

## 5. Coding Standards

- Use TypeScript for all application code.
- Avoid `any`; use appropriate types.
- Use meaningful variable and function names.
- Keep components focused and reasonably small.
- Extract reusable logic when justified.
- Avoid unnecessary prop drilling.
- Keep business logic outside presentation components.
- Prefer composition over unnecessarily complex components.
- Maintain consistent naming conventions.
- Handle errors explicitly.
- Do not leave broken buttons, links or placeholder interactions.

## 6. Next.js and React Guidelines

- Follow the installed Next.js version and its local documentation.
- Read relevant documentation under `node_modules/next/dist/docs/` before implementing framework-specific features.
- Use App Router conventions.
- Prefer Server Components.
- Add `"use client"` only when browser APIs, state, effects or event handlers require it.
- Use Next.js navigation and image optimization facilities appropriately.
- Follow current Next.js metadata and loading/error handling conventions.
- Avoid unnecessary client-side rendering.
- Respect framework deprecation notices.

## 7. API and Service Architecture

- Never implement API requests directly inside UI components.
- Use centralized API infrastructure.
- Keep feature service modules separate.
- Define request and response types.
- Centralize HTTP error handling.
- Match the API contracts established in Phase 0.
- Keep mock services replaceable with actual FastAPI services.
- Never hardcode secrets or API keys in frontend code.

## 8. Mock Data Rules

- Centralize mock data.
- Keep mock data consistent across features.
- Simulate service responses through service modules.
- Clearly identify simulated AI evaluations and recommendations.
- Never present mock functionality as real AI processing.
- Do not implement actual voice processing or code execution during the frontend-only phase.

## 9. State Management

- Use local React state for simple component interactions.
- Use Zustand only for justified shared client state.
- Use TanStack Query where server-state management is needed.
- Avoid unnecessary global state.
- Preserve interview answers when navigating between questions.
- Keep state ownership clear.

## 10. Forms and Validation

- Use React Hook Form for complex forms.
- Use Zod for validation.
- Keep validation schemas separate from UI components.
- Display accessible validation messages.
- Handle loading, success and error states.
- Prevent invalid submissions.

## 11. UI and Accessibility

- Follow the established InterviewIQ design system.
- Maintain consistent spacing, typography, colors and component styles.
- Support desktop, tablet and mobile.
- Use semantic HTML.
- Provide accessible labels.
- Support keyboard navigation.
- Maintain visible focus indicators.
- Handle loading, error, empty and success states.
- Avoid inaccessible interactions.

## 12. Security

- Never expose secrets in frontend code.
- Never treat frontend-only authentication as secure authentication.
- Do not store sensitive credentials in insecure browser storage.
- Prepare authentication according to Phase 0 security decisions.
- Validate user input.
- Handle unauthorized and expired sessions appropriately.

## 13. Testing Requirements

- Test important utility functions.
- Test reusable component behavior.
- Test form validation.
- Test important user interactions.
- Test critical user journeys using Playwright.
- Run linting and TypeScript checks.
- Verify production builds.
- Fix errors before marking a feature complete.

## 14. Development Sequence

Follow this order without skipping phases:

1. Phase 1 – Frontend foundations.
2. Phase 2 – Complete frontend using mock data.
3. Phase 3 – FastAPI backend foundations.
4. Phase 4 – Backend feature development.
5. Phase 5 – Frontend-backend integration.

Do not implement backend functionality during Phases 1 and 2.

## 15. Implementation Workflow

For every feature:

1. Review relevant Phase 0 requirements and API contracts.
2. Identify routes and components.
3. Identify types, schemas and services.
4. Plan required files.
5. Provide complete implementation.
6. Explain important code briefly.
7. Integrate components.
8. Add mock services where required.
9. Test interactions and edge cases.
10. Verify responsive behavior.
11. Run lint and build checks.
12. Update documentation.

Do not generate the entire application in one attempt. Implement one logical task at a time and verify it before proceeding.

## 16. Important Rules

- Phase 0 architecture is the source of truth.
- Do not silently change project requirements.
- Do not over-engineer.
- Do not introduce unnecessary packages.
- Do not duplicate existing components.
- Do not create empty folders unnecessarily.
- Do not claim incomplete functionality is implemented.
- Prioritize maintainability, reliability and correctness.

The objective is to build a complete, production-oriented InterviewIQ frontend that can integrate cleanly with the planned FastAPI backend.
