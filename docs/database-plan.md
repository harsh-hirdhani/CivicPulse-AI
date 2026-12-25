# CivicPulse AI — Database Design

## 1. Profiles
Stores information about registered users.

- id
- full_name
- email
- phone
- role
- created_at

## 2. Departments
Stores municipal department information.

- id
- department_name
- description
- created_at

## 3. Issues
Stores civic complaints.

- id
- citizen_id
- title
- description
- category
- severity
- status
- latitude
- longitude
- address
- department_id
- created_at
- updated_at

## 4. Issue Images
Stores uploaded photographs.

- id
- issue_id
- image_url
- image_type
- uploaded_at

## 5. Issue Updates
Stores complaint progress history.

- id
- issue_id
- updated_by
- previous_status
- new_status
- remarks
- created_at

## 6. Assignments
Stores department assignments.

- id
- issue_id
- department_id
- assigned_to
- assigned_at
- completed_at

## 7. AI Analyses
Stores AI-generated analysis.

- id
- issue_id
- predicted_category
- predicted_severity
- confidence
- ai_summary
- created_at

## 8. Feedback
Stores citizen feedback.

- id
- issue_id
- citizen_id
- rating
- comments
- created_at

## 9. Notifications
Stores user notifications.

- id
- user_id
- issue_id
- message
- is_read
- created_at

## Relationships

- One citizen can submit multiple issues.
- One issue can contain multiple images.
- One issue can have multiple updates.
- One department can handle multiple issues.
- One issue can have multiple AI analyses.
- One issue can receive feedback.
- One user can receive multiple notifications.