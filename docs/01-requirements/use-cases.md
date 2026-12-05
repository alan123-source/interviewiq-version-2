# Use Case Descriptions – InterviewIQ 2.0

## UC-001: User Registration

**Primary Actor:** New User

**Goal:** Create an InterviewIQ account.

**Preconditions:**
- User has access to the registration page.

**Trigger:** User selects Register.

**Main Flow:**
1. User opens the registration page.
2. User enters the required information.
3. System validates the submitted information.
4. System checks whether the email is already registered.
5. System creates the user account.
6. System confirms successful registration.

**Alternative Flow:**
- User corrects invalid input and submits again.

**Exception Flow:**
- Email already exists.
- Required fields are missing.
- Registration service fails.

**Postconditions:**
- Successful registration creates an account.
- Failed registration does not create an invalid account.

---

## UC-002: User Login

**Primary Actor:** Registered User

**Goal:** Access the user's InterviewIQ account.

**Preconditions:**
- User has an existing account.
- User is not currently authenticated.

**Trigger:** User selects Login.

**Main Flow:**
1. User opens the login page.
2. User enters email and password.
3. System validates the credentials.
4. System authenticates the user.
5. System grants access to protected resources.
6. User is redirected to the dashboard.

**Alternative Flow:**
- User initiates password recovery.

**Exception Flow:**
- Invalid credentials.
- Inactive account.
- Authentication service failure.

**Postconditions:**
- Successful login establishes an authenticated session.
- Failed login does not grant access.

---

## UC-003: Resume Upload

**Primary Actor:** Student

**Supporting Actor:** File Storage Service

**Goal:** Upload a resume for analysis.

**Preconditions:**
- Student has an account.
- Student is authenticated.

**Trigger:** Student selects Upload Resume.

**Main Flow:**
1. Student opens the resume upload page.
2. Student selects a PDF file.
3. Student submits the file.
4. System validates file type and size.
5. System stores the uploaded resume.
6. System associates the resume with the student.
7. System displays upload confirmation.

**Alternative Flow:**
- Student replaces an existing resume.

**Exception Flow:**
- Unsupported file type.
- File exceeds size limit.
- File storage failure.

**Postconditions:**
- Successful upload stores the resume and associates it with the correct student.

---

## UC-004: Generate Interview Questions

**Primary Actor:** Student

**Supporting Actor:** Google Gemini API

**Goal:** Generate personalized interview questions.

**Preconditions:**
- Student is authenticated.
- Resume analysis is available.

**Trigger:** Student selects Generate Interview.

**Main Flow:**
1. Student selects interview preferences.
2. System retrieves relevant resume analysis.
3. System prepares the AI request.
4. System sends the request to Gemini.
5. Gemini returns generated questions.
6. System validates the response.
7. System stores questions in the interview session.
8. System displays the questions.

**Alternative Flow:**
- Student selects another difficulty level or question category.

**Exception Flow:**
- AI provider unavailable.
- AI request times out.
- AI response is invalid or incomplete.

**Postconditions:**
- Successfully generated questions are associated with the interview session.

---

## UC-005: Submit and Evaluate Interview Answer

**Primary Actor:** Student

**Supporting Actor:** Google Gemini API

**Goal:** Submit an answer and receive feedback.

**Preconditions:**
- Student is authenticated.
- An interview session exists.
- A question is available.

**Trigger:** Student submits an answer.

**Main Flow:**
1. Student opens an interview question.
2. Student enters an answer.
3. Student submits the answer.
4. System validates the submission.
5. System stores the answer.
6. System sends the answer and relevant question context for evaluation.
7. AI service returns evaluation results.
8. System validates and stores the evaluation.
9. Student views feedback and improvement suggestions.

**Alternative Flow:**
- Student edits an answer before submitting it.

**Exception Flow:**
- Empty answer submitted.
- AI evaluation service unavailable.
- Evaluation response invalid.
- Network failure during submission.

**Postconditions:**
- Successfully submitted answers remain associated with the interview session.
- Successful evaluations are stored and available for review.

---

## Notes

These use cases describe the initial functional workflows of InterviewIQ 2.0. Additional workflows, detailed alternative paths and error handling rules will be refined during later design modules.

## Use-Case Refinement and Workflow Validation

### 1. Purpose

The purpose of use-case refinement is to ensure that all documented use cases accurately represent the expected behavior of InterviewIQ 2.0.

### 2. Main User Workflow

The primary interview preparation workflow is:

1. User registers or logs in.
2. User uploads a resume.
3. System validates the uploaded file.
4. System extracts resume text.
5. System analyzes skills, projects and experience.
6. System generates personalized interview questions.
7. User starts an interview session.
8. User submits answers.
9. System evaluates submitted answers.
10. User views feedback and performance reports.

### 3. Alternative and Exception Scenarios

The system must account for:

- Duplicate registration email.
- Invalid login credentials.
- Unsupported resume file type.
- Oversized or corrupted resume.
- Resume extraction failure.
- Insufficient resume information.
- AI provider unavailability.
- Invalid AI response.
- Empty answer submission.
- Answer evaluation failure.
- Missing interview history.

### 4. Workflow Dependencies

| Activity | Dependency |
|---|---|
| Resume text extraction | Successful resume upload |
| Resume analysis | Extracted resume text |
| Question generation | Available resume analysis |
| Interview practice | Available interview questions |
| Answer submission | Existing interview question |
| Answer evaluation | Successfully submitted answer |
| Performance reporting | Available interview results |

### 5. Traceability

Important user stories must be mapped to their corresponding functional requirements and use cases.

This ensures that documented user needs are represented in the system design.

### 6. Validation Guidelines

Each use case should be reviewed for:

- Clear actor identification.
- Defined preconditions and postconditions.
- Complete main workflow.
- Relevant alternative workflows.
- Exception and failure handling.
- Consistency with user stories.
- Alignment with the product scope.

### 7. Refinement Status

These workflows represent the initial logical model of InterviewIQ 2.0. Detailed behavior and dependencies may be refined during architecture, API, security and testing design.