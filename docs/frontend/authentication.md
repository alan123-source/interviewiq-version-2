
# InterviewIQ Authentication Architecture

## Authentication responsibilities

The frontend is responsible for:
- Collecting login and registration information.
- Validating authentication forms.
- Displaying authentication status.
- Handling login and logout interactions.
- Displaying session-expired and unauthorized states.
- Redirecting users based on authentication status.

## Session interfaces

Authentication types are defined in:

`src/features/auth/types/auth.ts`

The authentication service contract is defined in:

`src/features/auth/services/auth-service.ts`

## Route protection strategy

Protected application routes include the dashboard and user-specific features.

Important:
- Route groups organize pages; they do not provide security.
- Frontend checks are for navigation and user experience only.
- Backend endpoints must independently verify authentication and authorization.
- Never trust client-side authentication state as proof of identity.
- Token storage and refresh behavior must follow the accepted Phase 0 security design.

## Current implementation status

Authentication is not connected to the backend yet.

The current service implementation is a placeholder.
