# CivicPulse AI
### Making Cities Smarter, One Report at a Time.

## 1. Project Overview

CivicPulse AI is an AI-powered civic issue reporting and resolution platform designed to connect citizens, administrators, and municipal departments.

The platform allows citizens to report civic problems such as potholes, garbage accumulation, water leakage, and damaged streetlights.

It uses Artificial Intelligence to classify complaints, recognize issues from photographs, assess severity, detect potential duplicate complaints, and recommend responsible departments.

Its goal is to improve civic issue reporting, monitoring, transparency, and resolution.

## 2. Problem Statement

Traditional civic complaint systems often face challenges such as:

- Delayed complaint processing.
- Incorrect department allocation.
- Difficulty tracking complaint progress.
- Duplicate complaint submissions.
- Limited visibility into recurring civic problems.
- Lack of centralized monitoring and analytics.

CivicPulse AI aims to address these challenges through an integrated digital platform.

## 3. Main User Portals

### Citizen Portal
- User registration and login.
- Submit civic complaints.
- Upload issue photographs.
- Provide complaint descriptions and locations.
- View submitted complaints.
- Track complaint status.
- View complaints on a map.
- Explore nearby civic issues.
- Access complaint-related information.

### Admin Portal
- View and manage complaints.
- Verify reported issues.
- Update complaint status.
- Add administrative remarks.
- View civic issue analytics.
- Monitor complaint trends.
- Review geographic hotspots.
- Access department performance information.

### Department Portal
- View department-related complaints.
- Monitor assigned work.
- Update complaint progress.
- Mark eligible complaints as resolved.
- Access department dashboard information.

## 4. Artificial Intelligence Features

### 4.1 Text Classification
Uses a Multinomial Naive Bayes classifier implemented in Python to categorize complaint descriptions.

Supported categories:
- Road Damage
- Garbage
- Water Leakage
- Streetlight
- Drainage
- Sanitation
- Public Safety
- Other

### 4.2 Image Recognition
Uses Moondream through a locally running Ollama service to generate descriptions of uploaded images.

### 4.3 Combined Complaint Analysis
Combines text classification and image recognition results.

It can identify matching categories, disagreements, and cases requiring manual review.

### 4.4 Severity Assessment
Uses rule-based logic to assess complaint severity.

### 4.5 Duplicate Detection
Identifies potentially similar complaints using text similarity.

### 4.6 Department Recommendation
Recommends a potentially responsible department based on complaint information.

Recommendations are advisory and do not automatically assign departments.

## 5. Maps and Geographic Analytics

The platform includes:

- Interactive maps using Leaflet and OpenStreetMap.
- Geographic complaint visualization.
- Nearby complaint detection within a 2 km radius.
- Complaint filtering.
- Geographic clustering.
- Hotspot identification.
- Hotspot severity analytics.

Hotspot severity rules:
- 3–4 complaints: Moderate.
- 5–7 complaints: High.
- 8 or more complaints: Critical.

## 6. Analytics and Dashboards

The application includes:

- Admin analytics dashboard.
- Department performance analytics.
- Complaint trend analysis.
- Geographic hotspot analytics.
- Complaint statistics.
- Predictive analytics readiness features.

Note: Trend analysis and forecast readiness do not establish that a validated predictive forecasting model has been implemented.

## 7. Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Leaflet
- React Leaflet
- Recharts

### Backend
- Python
- FastAPI
- Pydantic
- Uvicorn

### Database and Authentication
- Supabase
- PostgreSQL
- Supabase Authentication
- Row Level Security (RLS)
- Supabase Storage

### Artificial Intelligence
- Python
- Multinomial Naive Bayes
- Moondream
- Ollama
- NumPy
- Pandas
- Scikit-learn

### Mapping
- Leaflet
- OpenStreetMap

## 8. System Architecture

The application consists of three primary layers:

**Frontend Layer**
- Provides citizen, admin, and department interfaces.
- Communicates with the backend API.
- Displays dashboards, maps, and analytics.

**Backend Layer**
- Handles application APIs.
- Manages authentication and authorization.
- Processes complaint operations.
- Communicates with Supabase and the AI Engine.

**AI Engine Layer**
- Classifies complaint descriptions.
- Analyzes uploaded images.
- Assesses severity.
- Detects potential duplicates.
- Recommends departments.

### Local Development URLs

Frontend:
http://localhost:3000

Backend:
http://127.0.0.1:8001

Backend Swagger:
http://127.0.0.1:8001/docs

AI Engine:
http://127.0.0.1:8002

AI Engine Swagger:
http://127.0.0.1:8002/docs

AI Engine Health:
http://127.0.0.1:8002/health

## 9. Important API Endpoints

Backend APIs use the `/api/v1` prefix.

- GET `/api/v1/status`
- POST `/api/v1/ai/classify`
- POST `/api/v1/issues`
- GET `/api/v1/issues`
- GET `/api/v1/issues/{issue_id}`
- POST `/api/v1/issues/check-duplicates`
- POST `/api/v1/admin/issues/recommend-department`
- POST `/api/v1/admin/issues/remark`
- PATCH `/api/v1/admin/issues/status`
- PATCH `/api/v1/department/issues/status`
- GET `/api/v1/auth/me`

AI Engine endpoints:

- GET `/health`
- POST `/classify`
- POST `/recognize-image`
- POST `/analyze-complaint`
- POST `/assess-severity`
- POST `/detect-duplicates`
- POST `/recommend-department`

## 10. Security and Authorization

Security measures implemented and tested include:

- Authentication for protected backend APIs.
- Role-based access restrictions.
- Row Level Security enabled on existing public database tables.
- Restrictions on users accessing other citizens' complaints.
- Input validation using Pydantic.
- Restricted profile role updates.
- Limited API response fields.
- Storage ownership policies configured.

Security testing has identified additional hardening work that remains.

The project has not undergone a complete independent security audit or production security certification.

## 11. Testing Summary

Automated testing results as of 25 December 2026:

| Component | Tests Passed |
|---|---:|
| AI Engine | 37 |
| Backend | 34 |
| Total | 71 |

### Backend Tests
- Issue schema validation.
- AI classification request validation.
- Admin remark validation.
- Admin status validation.
- Department status validation.
- Coordinate validation.
- Input length and whitespace validation.

Result: 34/34 passed.

### AI Engine Tests
- Department recommendation.
- Duplicate detection.
- Severity assessment.
- Visual classification.

Result: 37/37 passed.

### Additional Verification
- Frontend production build completed successfully.
- Image recognition integration tested using Moondream.
- AI classifier tested with eight hand-picked categories.
- Complaint submission and dashboard visibility manually checked.
- Role-based access restrictions manually checked.

These results demonstrate successful completion of the listed tests, not guaranteed real-world AI accuracy or complete production reliability.

## 12. Current Limitations and Future Improvements

Potential future improvements include:

- Real-world AI training datasets.
- AI confidence calibration.
- Improved image classification.
- More advanced duplicate detection.
- Machine-learning-based severity assessment.
- Validated predictive forecasting.
- Rate limiting.
- API request size restrictions.
- Production CORS configuration.
- Additional database-level security checks.
- Storage cross-user access testing.
- More comprehensive automated integration tests.
- Frontend automated testing.
- Notification system.
- Deployment and production monitoring.

## 13. Project Development Status

The core application, user portals, backend APIs, AI services, maps, analytics, and automated tests have been developed.

The project has undergone local development and testing.

Further security hardening, broader real-world validation, deployment preparation, and final publishing checks remain necessary before production release.

## 14. Conclusion

CivicPulse AI demonstrates how Artificial Intelligence, web technologies, geographic information systems, and centralized complaint management can be combined to improve civic issue reporting and monitoring.

The platform provides a foundation for smarter civic administration by helping citizens report problems and enabling administrators and municipal departments to monitor and manage them through a unified system.

**Project:** CivicPulse AI
**Tagline:** Making Cities Smarter, One Report at a Time.
