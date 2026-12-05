1. Project architecture and technology stack
This is one of the most important topics. Interviewers often start with:

"Can you explain the architecture of your project?"
1.1 What is frontend architecture?
Frontend architecture defines how the frontend application is organized, how its components communicate, how data flows, and how different responsibilities are separated.

A good architecture should provide:
- Maintainability.
- Reusability.
- Scalability.
- Separation of concerns.
- Testability.
- Performance.
For InterviewIQ, we selected a feature-based architecture.
1.2 Technology stack
Technology	Purpose	Why we use it
Next.js	Frontend framework	Routing, rendering and application structure
React	UI library	Component-based interfaces
TypeScript	Programming language	Static type safety
Tailwind CSS	Styling	Utility-first styling
shadcn/ui	UI components	Reusable, customizable components
Radix UI	UI primitives	Accessible interactive components
React Hook Form	Form management	Efficient form handling
Zod	Validation	Schema-based validation
TanStack Query	Server state	Caching and API data management
Zustand	Client state	Lightweight shared state
Lucide React	Icons	Consistent icon system
Sonner	Notifications	Toast notifications
Fetch API	HTTP communication	Communicate with backend

1.3 What is Next.js?
Next.js is a React framework that provides additional features such as:
- File-based routing.
- Server-side rendering.
- Static rendering.
- React Server Components.
- API-related application capabilities.
- Image optimization.
- Built-in font optimization.
React vs Next.js
React	Next.js
UI library	React framework
Requires routing library or custom routing	Built-in App Router
Rendering setup is chosen by developer	Provides multiple rendering strategies
More setup for application structure	Provides an application structure

Interview question: Why did you choose Next.js instead of plain React?

Suggested answer:

"I chose Next.js because InterviewIQ is a multi-page application with public pages, authentication pages and a protected dashboard. Its App Router provides file-based routing and layouts. It also supports Server Components, which help reduce unnecessary client-side JavaScript. It provides useful features such as image optimization and server-side rendering."
1.4 What is TypeScript?
TypeScript is a superset of JavaScript that adds static typing.

JavaScript:
function add(a, b) {
  return a + b
}


TypeScript:
function add(a: number, b: number): number {
  return a + b
}


Benefits:
- Detects many errors during development.
- Improves code readability.
- Provides better IDE autocomplete.
- Makes large applications easier to maintain.
- Helps maintain consistent API data structures.
What is an interface?

An interface defines the structure of an object.
interface User {
  id: string
  name: string
  email: string
  image?: string | null
}


What is the difference between type and interface?
Interface	Type
Primarily describes object structures	Can describe objects, unions, primitives and more
Can be extended using extends	Can combine types using intersections
Supports declaration merging	Does not support declaration merging

Example:
type Status = "loading" | "success" | "error"

interface User {
  name: string
}



2. Folder architecture and separation of concerns
Interview question: How did you organize your project?

We use feature-based architecture.

Instead of placing every component in one folder, we organize code based on application features and responsibilities.

Our planned structure:
src/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── (dashboard)/
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── shared/
│   └── forms/
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── profile/
│   ├── resume/
│   ├── interview/
│   ├── analytics/
│   ├── skills/
│   ├── recommendations/
│   └── notifications/
│
├── hooks/
├── lib/
│   ├── api/
│   ├── validations/
│   └── mocks/
│
├── services/
├── types/
├── constants/
└── stores/


2.1 Separation of concerns
Separation of concerns means keeping different responsibilities in different modules.

For example, consider resume management.
- Components: Display resume information.
- Services: Communicate with the resume API.
- Types: Define resume data structures.
- Hooks: Encapsulate reusable feature logic.
- Validation schemas: Validate resume-related forms.
Why is this useful?

Suppose we change the backend API. We should not have to modify every UI component. We can update the relevant service and mapping logic.
2.2 What is feature-based architecture?
Feature-based architecture organizes code by business functionality rather than only by technical type.

For example:
features/
  resume/
    components/
    hooks/
    services/
    types/


This makes each feature easier to understand, maintain and extend.
2.3 What is modularity?
Modularity means dividing a large application into smaller, independent, manageable parts.

For InterviewIQ, authentication, resume management and interview management are separate modules.

Each module has a clearly defined responsibility.
2.4 Important software design principles
Learn these four particularly well.
Principle	Meaning	InterviewIQ example
DRY	Don't Repeat Yourself	Reusable feedback components
KISS	Keep It Simple	Avoid unnecessarily complicated abstractions
SOLID	Five object-oriented design principles	Clear responsibilities and dependencies
YAGNI	You Aren't Gonna Need It	Don't implement voice interviews before they're required

Also understand:
- Single Responsibility Principle: A module should have one primary responsibility.
- Open/Closed Principle: Software should be open for extension but closed for modification.
- Dependency Inversion Principle: High-level modules should depend on abstractions rather than concrete implementations.

3. Design system and UI component architecture
3.1 What is a design system?
A design system is a collection of reusable design rules, tokens and components used throughout an application.

It provides consistency across the application.

A design system includes:
- Color palette.
- Typography.
- Spacing.
- Borders.
- Shadows.
- Responsive breakpoints.
- Component styles.
For InterviewIQ, we established a professional, light SaaS design direction.

Our initial palette includes:
Token	Value
Primary	#4F46E5
Primary dark	#3730A3
Main text	#111827
Background	#F8FAFC
Surface	#FFFFFF
Border	#E2E8F0

3.2 What is Tailwind CSS?
Tailwind is a utility-first CSS framework.

Instead of writing separate CSS classes for every component, we use predefined utility classes.

Traditional CSS:
.card {
  padding: 16px;
  border-radius: 8px;
  background: white;
}


Tailwind:
<div className="rounded-lg bg-white p-4">
  Content
</div>


Benefits:
- Faster styling.
- Consistent design.
- Responsive utilities.
- Less custom CSS.
- Easier component-level styling.
3.3 What is shadcn/ui?
shadcn/ui is a collection of reusable UI components that you add to your project and own as source code.

It is not simply a conventional component library that you import from a package and cannot modify.

We use it for components such as:
- Buttons.
- Inputs.
- Cards.
- Dialogs.
- Dropdowns.
- Avatars.
- Badges.
- Skeletons.
3.4 What is Radix UI?
Radix UI provides low-level, accessible UI primitives.

It handles interaction behavior such as:
- Keyboard navigation.
- Focus management.
- Dialog interactions.
- Accessibility attributes.
shadcn/ui components can use Radix primitives to provide their underlying interaction behavior.
3.5 What are reusable components?
Reusable components are UI elements that can be used in multiple parts of an application.

For example:
interface PageTitleProps {
  title: string
  description: string
}

export function PageTitle({
  title,
  description,
}: PageTitleProps) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">
        {title}
      </h1>

      <p className="text-muted-foreground">
        {description}
      </p>
    </div>
  )
}


The same component can be used in the dashboard, resume page and analytics page.

Why are reusable components important?
- Reduce code duplication.
- Maintain consistent UI.
- Simplify maintenance.
- Improve development speed.

4. Next.js App Router, layouts and routing
This is particularly important because InterviewIQ uses Next.js App Router.
4.1 What is file-based routing?
In Next.js App Router, folders and files inside the app directory determine application routes.

Example:
app/
  page.tsx
  dashboard/
    page.tsx
  profile/
    page.tsx
  interviews/
    page.tsx


Routes:
File	URL
app/page.tsx	/
app/dashboard/page.tsx	/dashboard
app/profile/page.tsx	/profile
app/interviews/page.tsx	/interviews

4.2 What is page.tsx?
page.tsx defines the UI for a particular route.

Example:
export default function DashboardPage() {
  return <h1>Dashboard</h1>
}


4.3 What is layout.tsx?
A layout defines a shared UI structure that can wrap multiple pages.

For example, our dashboard layout can contain:
- Sidebar.
- Header.
- Main content area.
All dashboard pages share this layout.
4.4 What are route groups?
Route groups organize routes without adding their names to the URL.

Example:
app/
  (auth)/
    login/
      page.tsx
    register/
      page.tsx

  (dashboard)/
    dashboard/
      page.tsx
    profile/
      page.tsx


The parentheses create route groups.

The URLs remain:
- /login
- /register
- /dashboard
- /profile
4.5 Server Components vs Client Components
This is a very common Next.js interview question.

Server Components
- Render on the server.
- Can access server-side resources.
- Reduce the amount of JavaScript sent to the browser.
- Are the default in the App Router.
Client Components
- Support state and event handlers.
- Support browser-side interactions.
- Are marked using "use client".
Example:
"use client"

import { useState } from "react"

export function Counter() {
  const [count, setCount] = useState(0)

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  )
}


When should you use Client Components?

When you need:
- useState.
- useEffect.
- Event handlers.
- Browser APIs.
- Interactive UI.
Interview answer:

"We follow a Server Components by default approach. We use Client Components only when interactivity requires them, such as opening a mobile navigation menu or managing interactive form state."

5. Application layouts and navigation
We implemented a dashboard shell with a responsive sidebar and header.
5.1 What is a layout shell?
A layout shell is a shared structural component that provides consistent application navigation and content positioning.

Our dashboard shell includes:
- Sidebar.
- Header.
- Mobile navigation.
- Main content container.
5.2 Why use a sidebar?
A sidebar provides persistent navigation between major application features.

For InterviewIQ:
- Dashboard.
- Resume management.
- Interviews.
- Analytics.
- Skills.
- Recommendations.
- Profile.
5.3 How does responsive navigation work?
Desktop:
- Sidebar remains visible.
- Content is positioned beside it.
Mobile:
- Sidebar becomes a slide-out navigation panel.
- A menu button opens it.
- Content uses the available screen width.
5.4 What is the difference between Link and button?
Link	Button
Used for navigation	Used for actions
Changes the destination	Performs an operation
Next.js <Link>	HTML <button>

Example:
import Link from "next/link"

<Link href="/dashboard">
  Dashboard
</Link>


<button onClick={() => console.log("Clicked")}>
  Save
</button>



6. API architecture and service layer
This is a very important topic for backend-oriented frontend interviews.
6.1 What is an API?
An API (Application Programming Interface) allows two software systems to communicate.

In InterviewIQ:
- Frontend: Next.js.
- Backend: FastAPI.
- Database: PostgreSQL.
The frontend sends HTTP requests to the backend, and the backend processes those requests and returns responses.
6.2 What is REST API?
REST is an architectural style for designing network APIs around resources.

Common HTTP methods:
Method	Purpose	Example
GET	Retrieve data	Get user profile
POST	Create data	Register user
PUT	Replace/update data	Update profile
PATCH	Partially update data	Change user name
DELETE	Delete data	Delete resume

6.3 What is an API client?
An API client is a centralized utility responsible for sending HTTP requests.

We created:

src/lib/api/client.ts

Our API client handles:
- Base API URL.
- HTTP requests.
- Headers.
- Query parameters.
- Response parsing.
- Error handling.
Instead of writing fetch() repeatedly in every component, services use the centralized API client.
6.4 Why centralize API calls?
Imagine we have 20 components making API requests independently.

If the backend URL changes or authentication headers need to be added, we would have to modify many places.

A centralized API client allows us to manage common HTTP behavior in one place.
6.5 What is an API service layer?
The service layer contains feature-specific communication logic.

Example:
// resume-service.ts

import { apiClient } from "@/lib/api/client"
import type { Resume } from "@/types"

export function getResumes() {
  return apiClient<Resume[]>("/resumes")
}


A component calls getResumes() rather than directly implementing HTTP logic.
6.6 What is error handling?
Error handling means detecting failures and responding appropriately.

Common HTTP status codes:
Status	Meaning
200	OK
201	Created
204	No content
400	Bad request
401	Unauthorized
403	Forbidden
404	Not found
422	Validation error
500	Internal server error

We created a centralized ApiError class to represent API failures.
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message)
    this.name = "ApiError"
  }
}


What is the difference between 401 and 403?
- 401: The request is not authenticated or has invalid authentication.
- 403: The user is authenticated but does not have permission to perform the action.
6.7 What is mock data?
Mock data is sample data used during development instead of retrieving actual backend data.

Why did we choose mock services first?

Because our development sequence requires completing the frontend before backend development.

Mock services allow us to build and test the frontend experience independently.

An important distinction: mock data must be clearly identified as simulated, especially AI-generated interview evaluations and readiness scores.

7. Type system and domain models
We created TypeScript interfaces for InterviewIQ's main entities.

You should understand the purpose of each.
Entity	Responsibility
User	Stores user profile information
Resume	Represents an uploaded resume
ResumeAnalysis	Represents extracted resume information
Interview	Represents an interview session/configuration
Question	Represents an interview question
Answer	Represents a user's response
Evaluation	Represents question-level feedback
InterviewResult	Represents overall interview results
AnalyticsOverview	Represents performance statistics
SkillPerformance	Represents performance for a particular skill

7.1 What is a domain model?
A domain model represents important concepts and entities within a business domain.

For InterviewIQ, User, Resume, Interview, Question and Evaluation are domain concepts.
7.2 What are optional properties?
A property followed by ? is optional.
interface User {
  id: string
  name: string
  image?: string | null
}


Here, image may be absent, or its value may be null.
7.3 What is a union type?
A union type allows a variable to have one of several specified types.
type InterviewStatus =
  | "draft"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled"


This prevents arbitrary status strings from being used.

Important: Our frontend domain types are not automatically identical to backend database models or API response schemas. We still need to reconcile request/response contracts before integration.

8. Form handling and validation
We use:
- React Hook Form.
- Zod.
- @hookform/resolvers.
8.1 What is React Hook Form?
React Hook Form is a library for managing forms in React.

It handles:
- Form values.
- Form submission.
- Validation integration.
- Error states.
- Form state.
- Performance optimization.
8.2 What is Zod?
Zod is a TypeScript-first schema validation library.

Example:
import { z } from "zod"

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
})


This schema defines the expected structure and validation rules.
8.3 What is schema validation?
Schema validation checks whether data follows a predefined structure and satisfies specific rules.

For registration, our validation includes:
- Name must contain at least two characters.
- Email must have a valid format.
- Password must contain at least eight characters.
- Confirm password must match password.
- Terms and conditions must be accepted.
8.4 What is client-side validation vs server-side validation?
Client-side	Server-side
Happens in the browser	Happens on the backend
Gives immediate feedback	Enforces validation at the API boundary
Improves user experience	Protects data integrity and security
Can be bypassed	Must be independently enforced

Interview question: Is client-side validation enough?

"No. Client-side validation improves user experience, but it cannot be trusted for security. The backend must independently validate all incoming data."

9. State management
This is another high-priority interview topic.

Not all state belongs in one global store.

We chose three categories.
9.1 Local UI state
Managed using React's useState.

Examples:
- Whether a dialog is open.
- Whether a dropdown is visible.
- Whether a mobile sidebar is open.
const [isOpen, setIsOpen] = useState(false)


9.2 Server state
Server state represents data retrieved from an external source, usually an API.

Examples:
- User profile.
- Uploaded resumes.
- Interview history.
- Analytics.
We selected TanStack Query.

It provides:
- Data caching.
- Loading states.
- Error states.
- Refetching.
- Cache invalidation.
- Server-state synchronization.
Example:
const { data, isLoading, error } = useQuery({
  queryKey: ["resumes"],
  queryFn: getResumes,
})


9.3 Client state
Client state represents application state managed in the browser.

We selected Zustand for shared client state when justified.

Potential InterviewIQ examples:
- Active interview session.
- Answers preserved between interview questions.
- Shared client-side preferences.
Example:
import { create } from "zustand"

interface CounterState {
  count: number
  increment: () => void
}

export const useCounterStore = create<CounterState>((set) => ({
  count: 0,
  increment: () =>
    set((state) => ({ count: state.count + 1 })),
}))


This is an illustrative Zustand example, not an InterviewIQ feature store.
9.4 React useState vs Zustand vs TanStack Query
Feature	useState	Zustand	TanStack Query
Local component state	Yes	Possible	No
Shared client state	Limited	Yes	No
API data	No	Not its main purpose	Yes
Caching API data	No	Manual	Built-in
Loading/error handling	Manual	Manual	Built-in

Interview answer:

"We separate state based on its responsibility. Local UI state is handled using React hooks, server state using TanStack Query, and shared client state using Zustand when required. This avoids putting all application state into a single global store."

10. Authentication architecture
This is especially important because InterviewIQ handles user accounts and private user data.
10.1 What is authentication?
Authentication is the process of verifying a user's identity.

Example: Login using email and password.
10.2 What is authorization?
Authorization determines what an authenticated user is allowed to access.

Example:
- A normal user can manage their own resumes.
- An admin may manage practitioner verification.
10.3 Authentication vs authorization
Authentication	Authorization
Who are you?	What can you access?
Verifies identity	Checks permissions
Login	Role/permission checks

10.4 What is JWT?
JWT stands for JSON Web Token.

It is a compact token format commonly used to carry claims between systems.

A JWT generally contains three parts:
1. Header.
2. Payload.
3. Signature.
Structure:
header.payload.signature


The signature helps verify that the token has not been tampered with.

A JWT payload is not automatically encrypted, so sensitive information should not be placed in it.
10.5 What is a session?
A session represents an authenticated user's state across requests.

Our authentication infrastructure defines:
- AuthSession
- AuthState
- AuthStatus
- LoginCredentials
- AuthService
10.6 What is route protection?
Route protection restricts access to authenticated users.

For example:
- /dashboard should require authentication.
- /profile should require authentication.
- /login is a public route.
However, a frontend redirect alone does not secure a route or API.

The backend must independently verify the user's authentication and authorization.
10.7 Why did we not implement actual login?
Our development sequence separates frontend and backend implementation.

We prepared the authentication interfaces, but actual login, token handling and session verification will be connected to the backend later.

Interview answer:

"We prepared authentication contracts and a service interface during frontend foundations. We deliberately didn't implement fake frontend-only authentication because authentication and authorization must ultimately be enforced by the backend. The frontend will handle form submission, session presentation and navigation, while the backend verifies identity and permissions."

11. Feedback states and user experience
A good application must communicate what is happening.

We created reusable components for:
Loading state
Loading your resumes...


Error state
Something went wrong

We couldn't load this content. Please try again.

Empty state
No resumes found

Upload your first resume to get started.

Success state
Resume uploaded successfully


11.1 What is a skeleton loader?
A skeleton loader displays a placeholder representing the structure of content while data is loading.

It helps users understand that content is being loaded and can reduce the perceived waiting time.
11.2 What is a toast notification?
A toast is a temporary notification that informs the user about an event.

Examples:
- Profile updated.
- Resume uploaded.
- Interview submitted.
- Something went wrong.
We selected Sonner for toast notifications.
11.3 Why are feedback states important?
They improve:
- User experience.
- Application clarity.
- Error recovery.
- User confidence.
- Interaction consistency.

12. Accessibility
Accessibility means designing applications so people with different abilities can use them.

We established several accessibility rules.
12.1 Semantic HTML
Use HTML elements according to their meaning.

Examples:
- <header> for header content.
- <nav> for navigation.
- <main> for main content.
- <button> for actions.
- <a> or Next.js <Link> for navigation.
12.2 What is ARIA?
ARIA stands for Accessible Rich Internet Applications.

It provides additional semantic information to assistive technologies.

Example:
<button aria-label="Open navigation menu">
  <Menu />
</button>


12.3 What is keyboard accessibility?
Users should be able to interact with the application without relying on a mouse.

Important keyboard keys:
- Tab: Move between focusable elements.
- Shift + Tab: Move backward.
- Enter: Activate links and buttons.
- Space: Activate buttons and checkboxes.
- Escape: Close dialogs and menus where appropriate.
12.4 What is focus management?
Focus management controls which element receives keyboard focus.

It is especially important when opening dialogs, menus and mobile navigation.
12.5 What is responsive design?
Responsive design means the application adapts to different screen sizes and devices.

We use Tailwind breakpoints:
Prefix	Default breakpoint
No prefix	Mobile-first default
sm:	640px
md:	768px
lg:	1024px
xl:	1280px
2xl:	1536px

Example:
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  ...
</div>


This creates one column on small screens, two columns on medium screens and three columns on larger screens.

13. Performance optimization
13.1 What is frontend performance optimization?
It involves improving how quickly an application loads, responds and renders.

Important techniques:

1. Server Components

Reduce unnecessary client-side JavaScript.

2. Image optimization

Use Next.js Image component where appropriate.

3. Code splitting

Load code when it is needed rather than loading everything at once.

4. Avoid unnecessary rendering

Keep state close to the components that need it.

5. Caching

Use TanStack Query to cache server data.

6. Font optimization

Next.js next/font can optimize and self-host fonts.

We use Geist and Geist Mono.
13.2 What is lazy loading?
Lazy loading delays loading a resource until it is needed.

Example: Loading a large chart component only when the analytics page is opened.
13.3 What is caching?
Caching stores previously retrieved data so it can be reused instead of fetching it repeatedly.

TanStack Query provides server-state caching.
13.4 What is Core Web Vitals?
Core Web Vitals are Google's metrics for evaluating user experience.

The three important metrics are:
Metric	Meaning
LCP	Largest Contentful Paint – loading performance
INP	Interaction to Next Paint – responsiveness
CLS	Cumulative Layout Shift – visual stability

Know what they measure, even though we haven't performed a full Core Web Vitals audit yet.

14. Testing strategy
We decided to postpone comprehensive automated testing until after Phase 2, when the frontend features are implemented.

However, you should understand the testing layers.
Testing type	What it tests	Tool planned
Unit testing	Individual functions	Vitest
Component testing	React components and interactions	React Testing Library
Integration testing	Communication between modules	Vitest / React Testing Library
E2E testing	Complete user journeys	Playwright

Example
Suppose we have a registration page.
- Unit test: Does the email validation function work?
- Component test: Does the registration form display validation errors?
- Integration test: Does submitting the form call the authentication service correctly?
- E2E test: Can a user complete the registration journey in a browser?
What is the difference between unit and integration testing?
Unit testing verifies a small piece of functionality independently.

Integration testing verifies whether multiple parts work correctly together.

15. How to explain your Phase 1 implementation in an interview
This is the part I particularly want you to practise.

Imagine the interviewer asks:

"Explain what you have implemented in InterviewIQ so far."

Here is a sample answer:
For InterviewIQ 2.0, I started by establishing the frontend architecture before implementing the individual product features.

I used Next.js with the App Router, React and TypeScript. For styling, I selected Tailwind CSS and shadcn/ui with Radix UI primitives.

I organized the application using a feature-based architecture. The code is separated into application routes, reusable components, feature modules, API utilities, services, types, validation schemas and state management.

I established a centralized API client to handle HTTP communication, query parameters and API errors. Feature-specific services will use this client to communicate with the FastAPI backend.

For state management, I separated local UI state, server state and shared client state. React hooks handle local state, TanStack Query handles server state, and Zustand is available for shared client state when necessary.

For forms, I integrated React Hook Form with Zod validation. I also prepared reusable authentication interfaces and service contracts without implementing fake frontend-only authentication.

Additionally, I created reusable loading, error, empty, success and skeleton components. I established responsive design, keyboard accessibility and performance guidelines.

I completed the frontend foundation and verified the project using ESLint, TypeScript checks and a production build.

The next stage is to implement the complete application using mock services before developing and integrating the backend.




This is a good answer because it explains your architecture, technology choices, implementation work and development sequence.

16. Important interview questions and answers
These are questions I would expect from a frontend interviewer after you explain Phase 1.
Interview question bank
20/20 revealed

1. Why did you choose Next.js over React?Next.js provides App Router, file-based routing, layouts, Server Components and built-in optimization features. These are useful for our multi-page application.


2. What is the difference between SSR and CSR?SSR means rendering HTML on the server for a request. CSR means rendering the UI in the browser using JavaScript. Next.js supports multiple rendering approaches.


3. What is a React component?A reusable, independent piece of UI that can accept props and render elements.


4. What are props?Props are inputs passed from a parent component to a child component. They are read-only from the child's perspective.


5. What is state in React?State is data managed by a component that can change over time and trigger a re-render when updated.


6. What is useEffect?A React Hook used to synchronize a component with external systems, such as subscriptions or browser APIs. It should not be used for every derived value.


7. What is the difference between useState and useRef?useState stores values that affect rendering. useRef stores mutable values that persist between renders without triggering a re-render.


8. Why use TypeScript?It provides static type checking, better editor support and safer data structures, which improve maintainability.


9. What is a custom hook?A reusable function beginning with use that can share stateful React logic between components.


10. What is the purpose of an API client?It centralizes HTTP communication, base URL configuration, headers, response handling and common error handling.


11. What is TanStack Query?A library for managing asynchronous server state, including caching, loading, errors, refetching and cache invalidation.


12. Why not use Zustand for all state?Different state has different responsibilities. Local UI state belongs in React, server data belongs in a server-state solution, and Zustand is useful for shared client state.


13. Why use Zod with React Hook Form?React Hook Form manages form state and submission, while Zod defines reusable validation schemas. The resolver connects them.


14. What is middleware?Middleware is code that runs during request processing and can inspect or modify requests and responses. In authentication systems, backend middleware can validate authentication and permissions.


15. Why is frontend route protection insufficient?Frontend checks can be bypassed. The backend must independently authenticate requests and authorize access to protected resources.


16. What is CORS?Cross-Origin Resource Sharing is a browser security mechanism that controls whether a web page from one origin can access resources from another origin.


17. What is the difference between PUT and PATCH?PUT generally replaces a resource representation, while PATCH applies a partial update.


18. What is lazy loading?It delays loading resources or components until they are needed, reducing initial loading work.


19. What is a skeleton loader?A placeholder matching the shape of content while actual data is loading.


20. What is accessibility?Designing and developing applications so people with different abilities can perceive, understand and operate them.

Collapse all answers

17. What you must actually understand vs what you should memorize
Don't memorize every line. Prioritize understanding.
Priority	Topics
Very high	Next.js, React, TypeScript, component architecture, routing
Very high	API client, REST, HTTP methods, error handling
Very high	State management, React Hook Form, Zod
High	Authentication vs authorization, JWT, route protection
High	Server vs Client Components, layouts, responsive design
Medium	Accessibility, performance, testing, Core Web Vitals
Medium	shadcn/ui, Radix UI, design systems

18. Your Phase 1 self-assessment checklist
Use this to track your interview preparation.
Interview readiness tracker
0/20



[ ] Explain the complete InterviewIQ frontend architecture
[ ] Explain Next.js and React differences
[ ] Understand Server Components and Client Components
[ ] Explain TypeScript interfaces, types and unions
[ ] Explain feature-based architecture and separation of concerns
[ ] Explain Tailwind CSS and shadcn/ui
[ ] Understand App Router, layouts and route groups
[ ] Explain centralized API client and service layer
[ ] Understand REST APIs and HTTP methods
[ ] Explain TypeScript domain models
[ ] Explain React Hook Form and Zod
[ ] Explain local, server and global client state
[ ] Understand TanStack Query and Zustand
[ ] Explain authentication, authorization and JWT
[ ] Explain route protection and backend security
[ ] Understand loading, error, empty and success states
[ ] Explain accessibility and responsive design
[ ] Explain performance optimization
[ ] Understand unit, integration, component and E2E testing
[ ] Explain what you personally implemented and why
Reset progress

My recommendation: How to study this phase
Don't try to learn all 18 sections in one day.

Follow this order:
1. Day 1: React, Next.js, TypeScript and architecture.
2. Day 2: Routing, components, layouts and design system.
3. Day 3: API architecture, REST, types and service layer.
4. Day 4: Forms, validation and state management.
5. Day 5: Authentication, security and feedback states.
6. Day 6: Accessibility, performance and testing.
7. Day 7: Project explanation and mock interview.
One important thing: Interviewers may ask you to explain a decision and then ask you to implement it. So for every topic, understand both the concept and where it appears in InterviewIQ.

My suggestion: Before moving too far into Phase 2, use this guide to prepare for a technical mock interview covering Phase 1. I'll ask questions like a real interviewer, challenge your answers with follow-ups, and identify gaps in your understanding.