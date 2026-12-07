# Acceptance Criteria – InterviewIQ 2.0

## US-001: User Registration

**User Story:**

As a new user, I want to register for an account so that I can access InterviewIQ.

### Acceptance Criteria

1. The system shall allow users to register using the required account information.
2. Required fields must be validated.
3. The system shall reject registration using an already registered email address.
4. Passwords must satisfy the configured password policy.
5. The system shall securely store password hashes rather than plaintext passwords.
6. The user shall receive an appropriate success or error response.

## US-002: User Login

**User Story:**

As a registered user, I want to log in so that I can access my personal dashboard.

### Acceptance Criteria

1. The system shall authenticate users using valid credentials.
2. Invalid credentials shall be rejected.
3. Required login fields shall be validated.
4. Successful authentication shall grant access to protected resources.
5. Failed authentication shall return an appropriate error response.

## US-004: Resume Upload

**User Story:**

As a student, I want to upload my resume so that the system can analyze my qualifications.

### Acceptance Criteria

1. Only authenticated users shall be allowed to upload resumes.
2. The system shall accept supported PDF resume files.
3. The uploaded file shall comply with the configured file-size limit.
4. Unsupported file types shall be rejected.
5. Invalid uploads shall return appropriate error messages.
6. Successfully uploaded resumes shall be associated with the authenticated user.
7. The user shall receive confirmation when the upload succeeds.

## US-005: Resume Analysis

**User Story:**

As a student, I want the system to identify my technical skills, projects and experience so that I can understand my professional profile.

### Acceptance Criteria

1. The system shall process the extracted text from the uploaded resume.
2. The system shall identify available technical skills.
3. The system shall identify project and experience information when present.
4. The analysis result shall be associated with the correct user and resume.
5. The system shall handle resumes containing insufficient or unreadable information.
6. The user shall be informed about analysis status.

## US-007: Personalized Question Generation

**User Story:**

As a student, I want to generate interview questions based on my resume so that I can prepare for relevant topics.

### Acceptance Criteria

1. The system shall use available resume analysis information to generate questions.
2. Generated questions shall be relevant to the user's skills, projects or experience.
3. The system shall follow the selected question count and difficulty settings.
4. The system shall handle AI service failures gracefully.
5. Generated questions shall be associated with the relevant interview session.

## US-010: Answer Evaluation

**User Story:**

As a student, I want my answers to be evaluated so that I can identify areas for improvement.

### Acceptance Criteria

1. The system shall accept answers submitted for an interview question.
2. The system shall evaluate answers against relevant question context and evaluation criteria.
3. The system shall provide feedback and improvement suggestions.
4. The system shall associate evaluation results with the relevant interview session.
5. The system shall handle evaluation failures without losing previously saved answers.

## Notes

These acceptance criteria are preliminary and will be refined during API design, security design and testing strategy development.

Given–When–Then scenarios will be expanded for important workflows as the system design progresses.