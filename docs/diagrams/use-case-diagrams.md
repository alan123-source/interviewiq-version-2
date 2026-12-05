# Use-Case Diagram – InterviewIQ 2.0

## 1. Purpose

This diagram represents the interactions between InterviewIQ and its external actors. It identifies the major functionalities provided by the platform.

## 2. Actors

| Actor | Description |
|---|---|
| Student | Uses interview preparation features |
| Administrator | Manages and monitors the platform |
| Google Gemini API | External AI service used for question generation and answer evaluation |

## 3. Main Use Cases

### Student
- Register
- Login
- Upload Resume
- View Resume Analysis
- Generate Interview Questions
- Practice Interview
- Submit Answer
- View Performance Report
- Request Hint

### Administrator
- Manage Users
- Monitor Platform

### External AI Service
- Supports question generation.
- Supports answer evaluation.

## 4. Use-Case Relationships

**Include relationships:**
- Generate Interview Questions includes Retrieve Resume Analysis.
- Evaluate Answer includes Validate Answer.

**Extend relationship:**
- Request Hint extends Practice Interview.




## 6. Notes

- The rectangle represents the InterviewIQ system boundary.
- Actors are external to the system.
- Solid lines represent actor associations.
- Dashed arrows represent use-case relationships.
- Include relationships represent mandatory reused behavior.
- Extend relationships represent optional or conditional behavior.

This is the initial logical use-case model. It will be refined as requirements and workflows evolve.