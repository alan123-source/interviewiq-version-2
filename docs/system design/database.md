# Module 9 – Database Design

**Project:** InterviewIQ 2.0  
**Phase:** Phase 0 – Architecture and System Design  
**Document:** Database Design  
**Status:** Proposed design – to be finalized before implementation

---

## 1. Introduction to Database Design

Database design is the process of deciding how application data will be stored, organized, connected, protected, and retrieved.

A poorly designed database can cause:

- Duplicate or inconsistent data.
- Slow queries as the application grows.
- Difficulty updating or deleting records.
- Data integrity problems.
- Complicated application logic.
- Difficult database migrations.

A good database design should provide:

1. **Data integrity:** Data must remain correct and consistent.
2. **Reduced redundancy:** Avoid storing the same information unnecessarily.
3. **Efficient retrieval:** Queries should be reasonably fast.
4. **Scalability:** The structure should support future features.
5. **Security:** Users should only access authorized data.
6. **Maintainability:** Developers should be able to understand and modify the schema.

### Database design in InterviewIQ

InterviewIQ needs to store several kinds of information:

- User accounts and authentication details.
- Uploaded resumes and extracted resume text.
- AI-generated resume analysis.
- Interview sessions.
- Questions generated for each interview.
- Answers submitted by users.
- AI-generated answer evaluations.
- Interview history and performance information.

These data types are related, so we need a structured relational database.

**Our database choice: PostgreSQL**

We will use PostgreSQL because it supports:

- Relational tables and foreign keys.
- Transactions and constraints.
- Advanced indexing.
- JSONB for semi-structured AI output.
- Reliable concurrent access.
- SQLAlchemy integration with FastAPI.

---

## 2. Understanding Entities, Attributes and Relationships

Before creating database tables, we must identify the entities in the application.

### 2.1 Entity

An entity is an object or concept about which the application stores information.

For InterviewIQ:

| Entity | Meaning |
|---|---|
| User | A registered application user |
| Resume | A resume uploaded by a user |
| ResumeAnalysis | AI analysis of a particular resume |
| Interview | An interview practice session |
| Question | A question belonging to an interview |
| Answer | An answer submitted for a question |
| Evaluation | AI evaluation of an answer |

Each entity will generally become a database table.

### 2.2 Attribute

An attribute is a property that describes an entity.

For example, a User entity may have:

- id
- name
- email
- password_hash
- role
- created_at
- updated_at

These attributes become columns in the `users` table.

### 2.3 Record

A record is one individual row in a table.

For example, one registered user corresponds to one row in the `users` table.

### 2.4 Entity identification for InterviewIQ

We should identify entities by examining the application's business requirements.

For example:

**Requirement:** A user can upload multiple resumes.

Entities:
- User
- Resume

Relationship:
- One user can have many resumes.

**Requirement:** A resume can be analyzed multiple times.

Entities:
- Resume
- ResumeAnalysis

Relationship:
- One resume can have multiple analysis records.

**Requirement:** A user can conduct multiple mock interviews.

Entities:
- User
- Interview

Relationship:
- One user can have multiple interviews.

This process helps us convert application requirements into a database structure.

---

## 3. Database Relationships and Cardinality

A relationship defines how records in one table are connected to records in another table.

There are three fundamental relationship types.

### 3.1 One-to-One (1:1)

One record in Table A is associated with one record in Table B.

Example:

A user and a separate user-profile table.

One user has one profile, and one profile belongs to one user.

A foreign key with a UNIQUE constraint can enforce this relationship.

We do not need a separate profile table in our initial InterviewIQ schema because the current user information can fit directly in the `users` table.

### 3.2 One-to-Many (1:N)

One record in Table A can be associated with multiple records in Table B.

Example:

One user can upload multiple resumes.

- One user → Many resumes.
- Each resume → One owner.

The `resumes` table stores a `user_id` foreign key referencing `users.id`.

Other InterviewIQ examples:

- One resume → Many analysis versions.
- One user → Many interviews.
- One interview → Many questions.
- One question → Many answer attempts.
- One answer → Many evaluation attempts.

This is the most common relationship type in our application.

### 3.3 Many-to-Many (M:N)

Multiple records in Table A can be associated with multiple records in Table B.

Example:

A question bank containing reusable questions could associate questions with multiple skills, while each skill could have multiple questions.

This requires a junction table.

For example:

- `questions`
- `skills`
- `question_skills`

The `question_skills` table would contain `question_id` and `skill_id`.

We are not introducing a separate reusable question bank in the initial MVP. Questions will belong to individual interview sessions. If we later add a reusable question bank, we can introduce this relationship.

### 3.4 Relationship summary

| Relationship | InterviewIQ example |
|---|---|
| 1:1 | User and optional separate profile |
| 1:N | User and resumes |
| 1:N | Resume and analysis versions |
| 1:N | User and interviews |
| 1:N | Interview and questions |
| 1:N | Question and answer attempts |
| 1:N | Answer and evaluation attempts |
| M:N | Reusable questions and skills, future feature |

---

## 4. Entity Relationship Diagram (ERD)

An Entity Relationship Diagram visually represents the database entities and their relationships.

It helps us understand the database before implementing it.

### 4.1 Proposed InterviewIQ ERD

```mermaid
erDiagram
    USERS ||--o{ RESUMES : uploads
    RESUMES ||--o{ RESUME_ANALYSES : has
    USERS ||--o{ INTERVIEWS : creates
    RESUMES ||--o{ INTERVIEWS : uses
    INTERVIEWS ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ ANSWERS : receives
    ANSWERS ||--o{ EVALUATIONS : has

    USERS {
        UUID id PK
        string name
        string email UK
        string password_hash
        string role
        timestamp created_at
        timestamp updated_at
    }

    RESUMES {
        UUID id PK
        UUID user_id FK
        string original_filename
        string file_path
        string status
        text extracted_text
        timestamp created_at
    }

    RESUME_ANALYSES {
        UUID id PK
        UUID resume_id FK
        string status
        string model_name
        jsonb analysis_data
        timestamp created_at
    }

    INTERVIEWS {
        UUID id PK
        UUID user_id FK
        UUID resume_id FK
        string title
        string status
        jsonb configuration
        timestamp created_at
    }

    QUESTIONS {
        UUID id PK
        UUID interview_id FK
        text question_text
        string question_type
        integer display_order
        jsonb metadata
    }

    ANSWERS {
        UUID id PK
        UUID question_id FK
        text answer_text
        integer attempt_number
        timestamp submitted_at
    }

    EVALUATIONS {
        UUID id PK
        UUID answer_id FK
        string status
        numeric score
        jsonb evaluation_data
        string model_name
        timestamp created_at
    }
```

The ERD shows the proposed MVP data relationships.

Important design decisions:

- Every user can own multiple resumes.
- Every resume can have multiple analysis versions.
- A resume can be used in multiple interviews.
- Every interview stores its own generated questions.
- A question can have multiple answer attempts.
- Each answer can be evaluated multiple times.

This supports retrying answers and re-running AI evaluations without overwriting the original records.

---

## 5. Primary Keys and Foreign Keys

Keys are essential for identifying records and maintaining relationships.

### 5.1 Primary Key (PK)

A primary key uniquely identifies each row in a table.

Example:

| id | name | email |
|---|---|---|
| 101 | Alan | alan@example.com |
| 102 | Alex | alex@example.com |

Here, `id` is the primary key.

Properties:

- Must be unique.
- Cannot contain NULL.
- Each table has one primary key constraint.
- The primary key can consist of one or more columns.

### 5.2 Foreign Key (FK)

A foreign key connects one table to another.

Example:

**users**

| id | name |
|---|---|
| 101 | Alan |
| 102 | Alex |

**resumes**

| id | user_id | filename |
|---|---|---|
| 501 | 101 | alan_resume.pdf |
| 502 | 101 | updated_resume.pdf |
| 503 | 102 | alex_resume.pdf |

Here, `resumes.user_id` references `users.id`.

This ensures that a resume cannot reference a user who does not exist.

### 5.3 Candidate Key

A candidate key is any minimal set of columns that can uniquely identify a row.

For example, in a user table:

- `id`
- `email`

Both could uniquely identify a user if email uniqueness is enforced.

One candidate key is selected as the primary key. Other candidate keys can be enforced using UNIQUE constraints.

### 5.4 Composite Key

A composite key contains multiple columns.

Example:

A junction table might use:

`PRIMARY KEY (question_id, skill_id)`

This ensures that the same question-skill association cannot be inserted twice.

We do not need composite primary keys for the main InterviewIQ tables because each table will have its own UUID identifier.

### 5.5 Unique Constraint

A UNIQUE constraint prevents duplicate values.

Example:

Two users should not be able to register with the same email address.

The `users.email` column should have a UNIQUE constraint.

### 5.6 Check Constraint

A CHECK constraint ensures that a value satisfies a condition.

Examples:

- A score must be between 0 and 100.
- An attempt number must be greater than zero.
- A numeric duration cannot be negative.

Conceptual SQL:

```sql
CHECK (score >= 0 AND score <= 100)
```

Constraints should be enforced in the database wherever appropriate, rather than relying entirely on frontend validation.

---

## 6. Choosing Database Data Types

PostgreSQL provides different data types for different kinds of information.

Choosing suitable data types helps maintain data integrity and storage efficiency.

| Data type | Purpose | InterviewIQ example |
|---|---|---|
| UUID | Unique identifier | User ID |
| VARCHAR(n) | Limited-length text | User name |
| TEXT | Long text | Extracted resume text |
| BOOLEAN | True or false | Account active status |
| INTEGER | Whole number | Attempt number |
| NUMERIC | Precise decimal | Evaluation score |
| TIMESTAMPTZ | Date and time with timezone awareness | Created timestamp |
| JSONB | Structured JSON data | AI analysis output |
| DATE | Calendar date | Optional target date |

### 6.1 UUID

UUID stands for Universally Unique Identifier.

Example:

`550e8400-e29b-41d4-a716-446655440000`

We propose using UUID primary keys consistently across InterviewIQ.

Advantages:

- IDs are difficult to guess compared with sequential IDs.
- IDs can be generated without relying on a central sequence.
- They work well when resources are exposed through APIs.
- They are useful if the application eventually needs distributed components.

UUIDs are not a replacement for authorization. Even if an ID is difficult to guess, the backend must still verify ownership.

### 6.2 VARCHAR vs TEXT

`VARCHAR(n)` stores text with a maximum length.

Example:

`VARCHAR(255)` for an email address.

`TEXT` is suitable for longer content.

Example:

- Extracted resume text.
- Interview answers.
- Question descriptions.

### 6.3 NUMERIC

Use `NUMERIC` when decimal precision matters.

For example, an evaluation score could use `NUMERIC(5,2)` to store values such as `87.50`.

### 6.4 TIMESTAMPTZ

Use `TIMESTAMPTZ` for timestamps.

Examples:

- Account creation time.
- Resume upload time.
- Interview completion time.
- Evaluation creation time.

Store timestamps consistently, normally in UTC, and convert them to the user's local timezone when displaying them.

### 6.5 JSONB

JSONB stores structured JSON data in PostgreSQL.

It is particularly useful for AI-generated output, which may contain nested objects and arrays.

Example:

```json
{
  "technical_skills": [
    "Python",
    "JavaScript",
    "React",
    "Node.js"
  ],
  "experience_level": "Intermediate",
  "strengths": [
    "Problem solving",
    "Backend development"
  ],
  "skill_gaps": [
    "System design",
    "Cloud deployment"
  ]
}
```

This structure may change as our AI analysis features improve.

Instead of creating many separate columns for every possible AI-generated field, JSONB allows us to store a structured result.

However, important fields that need relationships, filtering, or strong constraints should remain normal database columns.

---

## 7. Database Normalization

Normalization is the process of organizing data into tables to reduce unnecessary duplication and prevent data anomalies.

It is particularly important when multiple records share information.

### 7.1 First Normal Form (1NF)

A table is in First Normal Form when:

- Every column contains atomic values.
- Each cell contains one value.
- There are no repeating groups of columns.
- Each row can be uniquely identified.

**Incorrect design:**

| user_id | name | skills |
|---|---|---|
| 101 | Alan | Python, JavaScript, React |

The `skills` column contains multiple values in a single field.

This makes searching and updating individual skills difficult.

**Better design:**

Use a separate skill-related structure if skills need to be queried independently.

For AI-generated resume analysis, however, a JSONB array can be acceptable when the information is treated as a flexible analysis result rather than a relational skill catalog.

Normalization depends on how the data will be used.

### 7.2 Second Normal Form (2NF)

A table is in Second Normal Form when:

- It is already in 1NF.
- Every non-key attribute depends on the entire candidate key.
- There are no partial dependencies on only part of a composite key.

Example:

Suppose a table has a composite primary key:

`(student_id, course_id)`

If `student_name` depends only on `student_id`, it does not depend on the complete composite key.

We should move student information into a separate Student table.

This prevents repeating the same student information for every course.

### 7.3 Third Normal Form (3NF)

A table is in Third Normal Form when:

- It is already in 2NF.
- Non-key attributes do not depend transitively on the primary key through another non-key attribute.

Example:

Suppose a table contains:

| employee_id | department_id | department_name |
|---|---|---|
| 1 | 10 | Engineering |
| 2 | 10 | Engineering |

Here, `department_name` depends on `department_id`, not directly on `employee_id`.

A better design separates the department information:

**employees**

| employee_id | department_id |
|---|---|
| 1 | 10 |
| 2 | 10 |

**departments**

| department_id | department_name |
|---|---|
| 10 | Engineering |

This reduces duplication.

### 7.4 Why normalization matters in InterviewIQ

Consider storing the user name inside every resume, interview, question, and evaluation record.

If the user changes their name, we would need to update many rows.

Instead, we store user information once in `users` and connect other tables through foreign keys.

This makes updates easier and avoids inconsistent data.

### 7.5 Denormalization

Denormalization means intentionally storing duplicated or precomputed data to improve query performance or simplify certain read operations.

Example:

We might later maintain a summary table containing:

- Total interviews completed.
- Average interview score.
- Strongest skill category.
- Weakest skill category.

These values could be calculated from individual evaluations, but a summary can make dashboard reads faster.

For the MVP, calculate these values from the underlying records first. Introduce denormalized summaries only when performance or usage justifies them.

**Our decision:** Use a normalized relational design as the default. Use JSONB for flexible AI output and introduce denormalization only when necessary.

---

## 8. Proposed InterviewIQ Database Schema

This section converts our ERD into a more concrete table design.

The following schema is a proposed starting point, not an already implemented database.

### 8.1 Users table

Stores account and basic user information.

| Column | Type | Constraint | Purpose |
|---|---|---|---|
| id | UUID | PK | User identifier |
| name | VARCHAR(100) | NOT NULL | Full name |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Login email |
| password_hash | TEXT | NOT NULL | Hashed password |
| role | VARCHAR(30) | NOT NULL | User role |
| is_active | BOOLEAN | DEFAULT TRUE | Account status |
| created_at | TIMESTAMPTZ | NOT NULL | Creation time |
| updated_at | TIMESTAMPTZ | NOT NULL | Last update |

The role field can initially support `user` and `admin`.

We should validate allowed roles using an application-level enum and/or database constraint. A separate roles table is unnecessary for the initial MVP.

Important: Never store plaintext passwords.

### 8.2 Resumes table

Stores uploaded resume metadata and extracted text.

| Column | Type | Constraint | Purpose |
|---|---|---|---|
| id | UUID | PK | Resume identifier |
| user_id | UUID | FK → users.id | Resume owner |
| original_filename | VARCHAR(255) | NOT NULL | Uploaded filename |
| file_path | TEXT | NOT NULL | Storage location or object key |
| extracted_text | TEXT | NULL | Extracted resume content |
| status | VARCHAR(30) | NOT NULL | Processing status |
| created_at | TIMESTAMPTZ | NOT NULL | Upload time |
| updated_at | TIMESTAMPTZ | NOT NULL | Last update |

Possible statuses:

- uploaded
- processing
- completed
- failed

The actual PDF should be stored in file storage, not directly inside a normal database column for the initial architecture.

The database stores its metadata and storage reference.

### 8.3 ResumeAnalyses table

Stores AI-generated resume analysis results.

| Column | Type | Constraint | Purpose |
|---|---|---|---|
| id | UUID | PK | Analysis identifier |
| resume_id | UUID | FK → resumes.id | Related resume |
| status | VARCHAR(30) | NOT NULL | Analysis status |
| model_name | VARCHAR(100) | NULL | AI model used |
| prompt_version | VARCHAR(50) | NULL | Prompt version |
| analysis_data | JSONB | NULL | Structured AI result |
| error_message | TEXT | NULL | Failure information |
| created_at | TIMESTAMPTZ | NOT NULL | Analysis time |

Why a separate table?

A resume can be analyzed more than once.

For example:

- First analysis: Initial resume assessment.
- Second analysis: Analysis after the user updates their resume.
- Third analysis: Analysis using an improved prompt or model.

Instead of overwriting the previous result, we preserve the analysis history.

This is useful for comparing results over time.

### 8.4 Interviews table

Stores each mock interview session.

| Column | Type | Constraint | Purpose |
|---|---|---|---|
| id | UUID | PK | Interview identifier |
| user_id | UUID | FK → users.id | Interview owner |
| resume_id | UUID | FK → resumes.id | Resume used |
| title | VARCHAR(150) | NULL | Interview title |
| interview_type | VARCHAR(50) | NOT NULL | Interview category |
| status | VARCHAR(30) | NOT NULL | Interview status |
| configuration | JSONB | NULL | Interview settings |
| started_at | TIMESTAMPTZ | NULL | Start time |
| completed_at | TIMESTAMPTZ | NULL | Completion time |
| created_at | TIMESTAMPTZ | NOT NULL | Creation time |

Possible interview types:

- Technical
- HR
- Behavioral
- Mixed

Possible statuses:

- Created
- In progress
- Completed
- Cancelled

The `configuration` JSONB field may contain:

```json
{
  "difficulty": "intermediate",
  "question_count": 10,
  "duration_minutes": 30,
  "topics": [
    "Python",
    "Data Structures",
    "DBMS"
  ]
}
```

This allows different interview configurations without adding a new column for every optional setting.

### 8.5 Questions table

Stores questions generated for an interview.

| Column | Type | Constraint | Purpose |
|---|---|---|---|
| id | UUID | PK | Question identifier |
| interview_id | UUID | FK → interviews.id | Parent interview |
| question_text | TEXT | NOT NULL | Actual question |
| question_type | VARCHAR(50) | NOT NULL | Question category |
| difficulty | VARCHAR(30) | NULL | Difficulty level |
| display_order | INTEGER | NOT NULL | Display sequence |
| metadata | JSONB | NULL | Additional question information |
| created_at | TIMESTAMPTZ | NOT NULL | Creation time |

Possible question types:

- Technical
- Behavioral
- Situational
- Conceptual

A question belongs to one interview session in our initial design.

We are not introducing a reusable question bank yet. Each interview stores its own generated question records. This keeps the initial model simple and preserves the exact questions used in a particular session.

A UNIQUE constraint on `(interview_id, display_order)` can prevent duplicate positions within an interview.

### 8.6 Answers table

Stores answers submitted by users.

| Column | Type | Constraint | Purpose |
|---|---|---|---|
| id | UUID | PK | Answer identifier |
| question_id | UUID | FK → questions.id | Related question |
| answer_text | TEXT | NOT NULL | User's answer |
| attempt_number | INTEGER | NOT NULL | Attempt sequence |
| submitted_at | TIMESTAMPTZ | NOT NULL | Submission time |
| created_at | TIMESTAMPTZ | NOT NULL | Record creation |

Why store multiple answers?

Suppose a user answers a question and receives an evaluation. They may want to retry the same question.

Instead of replacing the old answer, we store a new answer with a higher attempt number.

A UNIQUE constraint on `(question_id, attempt_number)` prevents duplicate attempt numbers for the same question.

This provides answer history and supports improvement tracking.

### 8.7 Evaluations table

Stores AI-generated evaluations of answers.

| Column | Type | Constraint | Purpose |
|---|---|---|---|
| id | UUID | PK | Evaluation identifier |
| answer_id | UUID | FK → answers.id | Related answer |
| status | VARCHAR(30) | NOT NULL | Evaluation status |
| score | NUMERIC(5,2) | NULL | Overall score |
| feedback | TEXT | NULL | General feedback |
| evaluation_data | JSONB | NULL | Detailed evaluation |
| model_name | VARCHAR(100) | NULL | AI model used |
| prompt_version | VARCHAR(50) | NULL | Prompt version |
| created_at | TIMESTAMPTZ | NOT NULL | Evaluation time |

The score should have a CHECK constraint if the selected scoring scale is 0–100.

Example evaluation JSON:

```json
{
  "correctness": 85,
  "clarity": 90,
  "technical_depth": 75,
  "communication": 88,
  "strengths": [
    "Clear explanation",
    "Relevant example"
  ],
  "improvements": [
    "Explain time complexity",
    "Include edge cases"
  ],
  "suggested_answer": "A more structured answer..."
}
```

The `feedback` column can store a concise overall explanation, while JSONB stores structured scoring details.

An answer can have multiple evaluations if it is evaluated again using a different model or prompt version.

---

## 9. Why We Use JSONB for AI Data

AI-generated output is often structured, but its fields can evolve as features improve.

For example, a resume analysis might initially return:

- Skills.
- Experience.
- Education.
- Projects.

Later, we might add:

- Skill gaps.
- ATS compatibility.
- Career recommendations.
- Suggested improvements.

Creating a new database column for every evolving AI output field can make the schema difficult to maintain.

JSONB provides flexibility.

### Recommended JSONB usage

| Table | JSONB column | Purpose |
|---|---|---|
| resume_analyses | analysis_data | Resume analysis result |
| interviews | configuration | Interview configuration |
| questions | metadata | Question-specific details |
| evaluations | evaluation_data | Detailed AI evaluation |

### When NOT to use JSONB

Do not put everything into one large JSONB field.

For example, avoid storing all users, resumes, interviews, questions, and answers inside one JSON document.

Why?

- Relationships become difficult to enforce.
- Searching and updating individual records becomes harder.
- Foreign keys cannot directly enforce relationships inside arbitrary JSON structures.
- Reporting becomes more complicated.

**Rule:** Use normal relational columns for important entities and relationships. Use JSONB for flexible structured data.

---

## 10. Indexing and Query Optimization

An index is a data structure that helps PostgreSQL locate rows more efficiently.

Without an appropriate index, the database may need to scan many rows to find matching records.

Imagine InterviewIQ has 100,000 users.

When a user logs in using an email address, PostgreSQL must locate the matching user efficiently.

A unique index on `email` helps with this.

### 10.1 Why indexes are needed

Common InterviewIQ queries include:

- Find a user by email.
- List resumes belonging to a user.
- Retrieve analysis history for a resume.
- List interviews created by a user.
- Retrieve questions for an interview in display order.
- Retrieve answer attempts for a question.
- Retrieve evaluations for an answer.

These query patterns should influence our index design.

### 10.2 Primary key indexes

PostgreSQL automatically creates a unique index for a primary key.

Therefore, we do not need to manually create another index on the same primary key columns.

### 10.3 Unique indexes

A UNIQUE constraint creates a unique index.

Examples:

- `users.email`
- `(questions.interview_id, questions.display_order)`
- `(answers.question_id, answers.attempt_number)`

### 10.4 Foreign key indexes

PostgreSQL does not automatically create indexes on the referencing side of foreign keys.

We should evaluate indexes on foreign key columns that are frequently used in joins, filters, or deletes.

Examples:

- `resumes.user_id`
- `resume_analyses.resume_id`
- `interviews.user_id`
- `interviews.resume_id`
- `questions.interview_id`
- `answers.question_id`
- `evaluations.answer_id`

### 10.5 Composite indexes

A composite index uses multiple columns.

Example:

```sql
CREATE INDEX idx_interviews_user_created
ON interviews (user_id, created_at DESC);
```

This can help with a query such as:

```sql
SELECT *
FROM interviews
WHERE user_id = '...'
ORDER BY created_at DESC;
```

The column order matters. An index should be designed around actual query patterns.

### 10.6 Avoid unnecessary indexes

Indexes improve some reads but have costs:

- They consume disk space.
- Inserts and updates become more expensive.
- Too many indexes make maintenance harder.

Our MVP should start with primary-key, unique, and useful query indexes. We can optimize further after examining real query plans using `EXPLAIN ANALYZE`.

---

## 11. Referential Integrity and Cascading Behavior

Referential integrity ensures that relationships between tables remain valid.

For example, a resume must not refer to a nonexistent user.

Foreign keys enforce this.

### 11.1 ON DELETE CASCADE

When a parent record is deleted, its dependent records are automatically deleted.

Example:

If a question is deleted, its answers and evaluations could also be deleted through a cascade.

This is useful when child records have no meaning without the parent.

### 11.2 ON DELETE RESTRICT

Prevents deleting a parent record while dependent records still reference it.

Example:

A resume used by an interview should not be physically deleted while the interview still references it.

### 11.3 ON DELETE SET NULL

Sets the foreign key to NULL when the referenced parent is deleted.

This can be useful for optional relationships.

### 11.4 Proposed deletion strategy

For InterviewIQ:

- User-owned records should be deleted or retained according to the account-deletion policy.
- Resume analyses should not remain as orphaned records after their resume is permanently deleted.
- Questions, answers, and evaluations should follow the lifecycle of their interview.
- A resume referenced by an interview should not be hard-deleted without considering the interview history.
- We should prefer an explicit account and data deletion workflow over blindly cascading deletion through every table.

Cascading rules must be decided deliberately. `CASCADE` is not automatically the correct choice for every foreign key.

---

## 12. Transactions and Concurrency

### 12.1 What is a transaction?

A transaction is a group of database operations treated as one logical unit.

A transaction should satisfy the ACID properties.

**A – Atomicity**

Either all operations succeed or none of them are committed.

**C – Consistency**

The database moves from one valid state to another valid state.

**I – Isolation**

Concurrent transactions should not interfere in ways that produce invalid results.

**D – Durability**

Once committed, changes remain stored even after a failure.

### 12.2 InterviewIQ transaction example

Consider creating an interview.

The backend may need to:

1. Create an interview record.
2. Insert ten generated questions.
3. Update the interview status.

If question insertion fails halfway through, we should not leave an interview with an incomplete set of questions unless the application intentionally supports that state.

A database transaction can ensure that the operations succeed or roll back together.

### 12.3 Concurrency

Concurrency occurs when multiple requests access or modify data at the same time.

Example:

A user submits an answer while another request attempts to evaluate that answer.

We need to ensure that the evaluation uses a valid, committed answer.

Database transactions and appropriate status transitions help manage this.

### 12.4 Optimistic locking

Optimistic locking helps prevent one update from silently overwriting another.

A table can contain a `version` column.

When updating a record, the application checks that the version has not changed since it was read.

If the version has changed, the update can be rejected and retried.

This is useful for records that may be edited concurrently, but we do not need to introduce version columns across every InterviewIQ table immediately.

---

## 13. Soft Delete vs Hard Delete

There are two common approaches to deleting data.

### 13.1 Hard Delete

Hard deletion permanently removes a record from the database.

Example:

```sql
DELETE FROM resumes
WHERE id = '...';
```

Advantages:

- Removes the record from the active database.
- Does not leave deleted records in normal queries.
- Can reduce storage usage.

Disadvantages:

- Recovery is difficult.
- Historical references may break.
- Related records need careful handling.

### 13.2 Soft Delete

Soft deletion marks a record as deleted instead of physically removing it.

Example column:

`deleted_at TIMESTAMPTZ NULL`

If `deleted_at` is NULL, the record is active.

If it contains a timestamp, the record has been soft-deleted.

Advantages:

- Allows recovery within a retention period.
- Preserves history.
- Can simplify certain audit requirements.

Disadvantages:

- Every relevant query must exclude deleted records.
- Unique constraints may need special handling.
- Storage is not immediately reclaimed.

### 13.3 InterviewIQ decision

For the initial MVP:

- Use `is_active` for account activation/deactivation.
- Do not automatically add `deleted_at` to every table.
- Define a proper account deletion workflow.
- Consider soft deletion for resumes if recovery or temporary removal becomes a product requirement.
- Permanently delete stored resume files when the data-retention policy requires it.

Remember that deleting a database row does not automatically delete the actual PDF from file storage. Both operations need to be coordinated.

---

## 14. Database Security

The database contains sensitive information, including personal details, resumes, and interview answers.

We need to protect it.

### 14.1 Password security

Never store plaintext passwords.

Store a password hash produced using a suitable password-hashing algorithm such as bcrypt.

### 14.2 Least privilege

The application database user should have only the permissions it needs.

For example:

- Application user: required application-level read/write permissions.
- Migration user: schema modification permissions.
- Administrator: restricted administrative access.

Do not use a superuser database account for normal application requests.

### 14.3 Prevent SQL injection

Use SQLAlchemy parameterized queries and safe ORM operations.

Never build SQL statements by directly concatenating untrusted user input.

### 14.4 Protect database credentials

Database connection strings and credentials must be stored in environment variables or a secure secrets manager.

Never commit `.env` files or database passwords to GitHub.

### 14.5 Authorization and ownership

Authentication answers:

"Who is making this request?"

Authorization answers:

"Is this user allowed to access this resource?"

For example, when a user requests a resume:

1. Verify the user's JWT.
2. Identify the authenticated user's ID.
3. Retrieve the requested resume.
4. Verify that the resume belongs to that user.
5. Return the result only if access is authorized.

A UUID alone does not protect a resource from unauthorized access.

### 14.6 Sensitive information in logs

Avoid logging:

- Passwords.
- JWTs and refresh tokens.
- Full resume contents.
- Sensitive personal information.
- Database credentials.

Logs should contain enough information for debugging without exposing private user data.

---

## 15. Database Migrations with Alembic

A database schema changes as the application develops.

For example:

- Initially, the users table may contain name and email.
- Later, we add a role column.
- Later, we add an interview table.
- Later, we introduce evaluation history.

We need a controlled way to apply these changes.

This is called database migration.

### 15.1 What is Alembic?

Alembic is a database migration tool commonly used with SQLAlchemy.

It helps manage schema changes over time.

### 15.2 Migration example

Suppose we initially have:

```text
users
- id
- name
- email
```

Later, we need to add `role`.

Instead of manually changing the database, we create a migration that adds the column.

The migration records the schema change so development, testing, and production databases can be updated consistently.

### 15.3 Migration workflow

1. Modify the SQLAlchemy model.
2. Generate an Alembic migration.
3. Review the generated migration.
4. Apply the migration to the development database.
5. Run tests.
6. Commit the migration file to Git.

### 15.4 Important migration practices

- Never casually edit an already-applied migration.
- Review automatically generated migrations.
- Test migrations against a development database.
- Back up important data before risky production migrations.
- Keep migration files in version control.
- Plan how to handle data migrations when changing existing records.

Alembic manages schema changes; it does not replace database backups.

---

## 16. Database Design and SQLAlchemy

InterviewIQ will use SQLAlchemy as its ORM.

An ORM (Object Relational Mapper) allows application code to interact with database tables through Python objects.

For example:

- Database table: `users`
- SQLAlchemy model: `User`
- Database row: one `User` object

Conceptual model:

```python
class User:
    id: UUID
    name: str
    email: str
    password_hash: str
```

This is only an illustrative representation, not implementation code.

### Important SQLAlchemy concepts

**Model**

Represents a database table.

**Column**

Represents a field in a table.

**Relationship**

Defines how models are connected.

**Session**

Manages database interactions and transactions.

**Migration**

Tracks database schema changes through Alembic.

### Proposed organization

```text
backend/
├── app/
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── models.py
│   │   │   ├── schemas.py
│   │   │   ├── repository.py
│   │   │   └── service.py
│   │   ├── resumes/
│   │   ├── resume_analysis/
│   │   ├── interviews/
│   │   ├── question_generation/
│   │   └── answer_evaluation/
│   └── database/
│       ├── base.py
│       └── session.py
├── alembic/
└── tests/
```

The model files can be organized by business module while sharing the same PostgreSQL database.

---

## 17. Important Database Design Decisions for InterviewIQ

The following decisions form our proposed database baseline.

| Decision | Selected approach | Reason |
|---|---|---|
| Database | PostgreSQL | Relational integrity and JSONB |
| ORM | SQLAlchemy | Python integration |
| Migrations | Alembic | Version-controlled schema changes |
| Primary keys | UUID | Consistent resource identifiers |
| Main relationships | Foreign keys | Data integrity |
| AI output | JSONB | Flexible structured results |
| Resume file storage | External file storage | Keep binary files outside normal relational tables |
| Schema approach | Normalized relational design | Reduce unnecessary duplication |
| Question storage | Per-interview questions | Simple MVP model |
| Answer history | Multiple attempts | Support retries |
| Evaluation history | Multiple evaluations per answer | Support re-evaluation |
| Timestamps | TIMESTAMPTZ | Timezone-aware records |
| Authorization | Backend ownership checks | Prevent unauthorized resource access |

These are design proposals. We will finalize any remaining choices before implementation.

---

## 18. Future Database Extensions

We should not implement every possible feature during the MVP, but the design should allow future expansion.

Possible extensions include:

### 18.1 Refresh token or session management

A separate table could store refresh-token sessions, including:

- Session ID.
- User ID.
- Hashed refresh token.
- Expiry time.
- Revocation time.
- Creation time.

This can support session revocation and multiple devices.

### 18.2 Skill analytics

Future tables could track:

- Skills.
- Skill categories.
- User skill scores.
- Historical skill progress.
- Skill-specific interview performance.

### 18.3 Reusable question bank

A question bank could contain reusable questions linked to topics, skills, and difficulty levels.

A generated interview would then select or copy appropriate questions into its own session.

### 18.4 AI model and prompt tracking

We can later introduce a centralized AI execution or model-run table if we need detailed tracking of:

- Model provider.
- Model name.
- Prompt version.
- Token usage.
- Processing duration.
- Cost estimates.
- Request status.

For the MVP, storing model name and prompt version in the analysis/evaluation records is sufficient.

### 18.5 Analytics summaries

If dashboard queries become expensive, we can introduce precomputed summaries or materialized views.

We should not introduce these prematurely.

---

## 19. Database Design Checklist

Before implementation, verify the following:

- [ ] All required entities have been identified.
- [ ] Each table has a primary key.
- [ ] Foreign keys represent the correct relationships.
- [ ] Important fields have appropriate data types.
- [ ] Required fields use NOT NULL constraints.
- [ ] Unique fields have UNIQUE constraints.
- [ ] Numeric values have suitable CHECK constraints.
- [ ] Relationships and deletion behavior are defined.
- [ ] Normalization has been considered.
- [ ] JSONB is used only where flexibility is needed.
- [ ] Indexes reflect expected query patterns.
- [ ] Timestamps are consistently handled.
- [ ] Sensitive data is protected.
- [ ] User ownership checks are included in the backend design.
- [ ] Alembic migration strategy is defined.
- [ ] Data retention and deletion behavior are considered.

---

## 20. Final Summary

Database design converts InterviewIQ's application requirements into a structured and reliable data model.

We identified seven primary entities:

1. Users
2. Resumes
3. ResumeAnalyses
4. Interviews
5. Questions
6. Answers
7. Evaluations

We designed their relationships using primary keys and foreign keys, selected PostgreSQL data types, studied normalization, and planned indexes, constraints, transactions, deletion strategies, security, and migrations.

### Final proposed database architecture

- PostgreSQL as the relational database.
- UUID primary keys.
- Foreign keys for entity relationships.
- Normalized tables for core application data.
- JSONB for flexible AI-generated information.
- SQLAlchemy for ORM operations.
- Alembic for schema migrations.
- Indexes for frequently queried fields.
- Backend authorization checks for resource ownership.

**The most important principle:** Design the database around the application's actual data relationships and access patterns, not simply around the screens or frontend components.

---

**Next module:** Module 10 – API-First Design.

We will define how the Next.js frontend and FastAPI backend communicate, how endpoints are structured, how request and response contracts work, and how we can build the frontend using mock API data before the backend is implemented.