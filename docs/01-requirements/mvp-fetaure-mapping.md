# InterviewIQ 2.0 — MVP Feature Mapping

## 1. Introduction

Feature prioritization is the process of identifying which features should be developed first based on their importance, user value, development effort, and dependencies.

Since InterviewIQ 2.0 is being developed by a solo developer, implementing every planned feature in the initial release would increase development time and complexity.

Therefore, the project uses the MoSCoW prioritization technique to classify features into Must Have, Should Have, Could Have, and Won't Have Now categories.

## 2. Prioritization Method — MoSCoW

| Priority | Description |
|---|---|
| Must Have | Essential features required for the initial working product. |
| Should Have | Important features that improve the product but can be added after the core functionality. |
| Could Have | Additional features that provide value but are not essential. |
| Won't Have Now | Features deliberately excluded from the current MVP and considered for future releases. |

## 3. Feature Prioritization

### 3.1 Authentication and User Management

| Feature | Priority | Reason |
|---|---|---|
| User registration | Must Have | Required to create user accounts. |
| User login | Must Have | Required for authenticated access. |
| User logout | Must Have | Allows users to securely end their sessions. |
| User profile viewing | Should Have | Allows users to view account information. |
| User profile updating | Should Have | Allows users to update personal information. |
| Password recovery | Should Have | Helps users regain account access. |

### 3.2 Resume Management

| Feature | Priority | Reason |
|---|---|---|
| Resume upload | Must Have | Required to provide resume information to the system. |
| PDF file validation | Must Have | Prevents unsupported or invalid files from being processed. |
| File-size validation | Must Have | Prevents excessively large uploads. |
| Resume storage | Must Have | Required to retain uploaded resumes. |
| Resume replacement | Should Have | Allows users to upload updated resumes. |
| Resume deletion | Should Have | Allows users to remove outdated resumes. |
| Processing-status tracking | Should Have | Helps users understand whether resume processing succeeded or failed. |

### 3.3 Resume Analysis

| Feature | Priority | Reason |
|---|---|---|
| PDF text extraction | Must Have | Provides the text required for resume analysis. |
| Text preprocessing | Must Have | Improves the quality of extracted information. |
| Skill extraction | Must Have | Identifies technical and professional skills. |
| Project extraction | Must Have | Identifies projects mentioned in the resume. |
| Education extraction | Must Have | Identifies academic qualifications. |
| Experience extraction | Must Have | Identifies professional experience. |
| Structured analysis output | Must Have | Makes extracted information usable by other modules. |

### 3.4 Question Generation

| Feature | Priority | Reason |
|---|---|---|
| Resume-based question generation | Must Have | Provides personalized interview preparation. |
| Question category selection | Should Have | Allows users to focus on specific topics. |
| Difficulty selection | Should Have | Allows users to practice at different difficulty levels. |
| AI response validation | Must Have | Prevents malformed or unusable generated questions from reaching users. |
| Question-set storage | Must Have | Allows generated questions to be associated with interview sessions. |

### 3.5 Interview Management

| Feature | Priority | Reason |
|---|---|---|
| Interview-session creation | Must Have | Required to organize practice interviews. |
| Interview configuration | Should Have | Allows users to customize interview preferences. |
| Question presentation | Must Have | Enables users to practice answering questions. |
| Interview progress tracking | Should Have | Helps users understand session progress. |
| Interview completion | Must Have | Marks the end of a practice session. |
| Interview history | Should Have | Allows users to review previous sessions. |

### 3.6 Answer Evaluation

| Feature | Priority | Reason |
|---|---|---|
| Answer submission | Must Have | Required to collect user responses. |
| Answer validation | Must Have | Ensures submitted answers meet basic input requirements. |
| Answer storage | Must Have | Preserves answers for evaluation and review. |
| AI-based answer evaluation | Must Have | Provides the core feedback functionality. |
| Answer scoring | Must Have | Gives users a measurable indication of performance. |
| Strength identification | Should Have | Helps users understand what they did well. |
| Weakness identification | Should Have | Helps users identify areas requiring improvement. |
| Improvement suggestions | Should Have | Provides actionable guidance for future practice. |

### 3.7 Performance Analytics

| Feature | Priority | Reason |
|---|---|---|
| Display interview results | Must Have | Allows users to view evaluation outcomes. |
| Basic performance summary | Should Have | Summarizes overall interview performance. |
| Score history | Should Have | Helps users track changes in performance. |
| Skill-wise performance analysis | Could Have | Provides more detailed insights into strengths and weaknesses. |
| Advanced analytics dashboard | Could Have | Adds detailed visual analysis of preparation progress. |
| Downloadable performance reports | Could Have | Allows users to retain or share reports. |

### 3.8 Administration

| Feature | Priority | Reason |
|---|---|---|
| Admin authentication and authorization | Should Have | Restricts administrative capabilities to authorized users. |
| User listing | Should Have | Allows administrators to view registered accounts. |
| Account status management | Should Have | Allows