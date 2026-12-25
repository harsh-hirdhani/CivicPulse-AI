# CivicPulse AI
### Making Cities Smarter, One Report at a Time.

An AI-powered civic issue reporting and resolution platform that connects citizens, administrators, and municipal departments.

## Overview

CivicPulse AI helps citizens report civic problems such as:

- Road damage and potholes
- Garbage accumulation
- Water leakage
- Damaged streetlights
- Drainage and sanitation issues

AI-powered services assist with complaint classification, image recognition, severity assessment, duplicate detection, and department recommendations.

## Features

### Citizen Portal
- Submit complaints with descriptions and photographs.
- Provide issue locations.
- Track complaint status.
- View complaints on interactive maps.
- Explore nearby civic issues.

### Admin Portal
- Manage and verify complaints.
- Update complaint status.
- View analytics and complaint trends.
- Monitor geographic hotspots.
- Review department performance.

### Department Portal
- View department-related complaints.
- Monitor complaint progress.
- Update eligible complaint statuses.

### AI Capabilities
- Text classification using Multinomial Naive Bayes.
- Image recognition using Moondream.
- Combined text and image analysis.
- Rule-based severity assessment.
- Duplicate complaint detection.
- Advisory department recommendations.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL, Supabase |
| Authentication | Supabase Auth |
| AI Engine | Python, Naive Bayes, Moondream, Ollama |
| Maps | Leaflet, OpenStreetMap |
| Analytics | Recharts |

## Local Development

Frontend:
`http://localhost:3000`

Backend:
`http://127.0.0.1:8001`

Backend API documentation:
`http://127.0.0.1:8001/docs`

AI Engine:
`http://127.0.0.1:8002`

AI Engine documentation:
`http://127.0.0.1:8002/docs`

## Testing

Latest recorded automated test results:

- Backend: 34 passed.
- AI Engine: 37 passed.
- Total: 71 passed.

Frontend production build also completed successfully.

These tests do not establish production readiness or real-world AI accuracy.

## Documentation

Detailed documentation is available in the `docs` directory, including:

- Project overview
- System architecture
- Application workflow
- Backend test report
- AI Engine test report
- Database plan
- GitHub publishing checklist

## Security

- Protected backend APIs.
- Role-based access restrictions.
- Supabase Row Level Security.
- Input validation.
- Environment variables for configuration.

Never publish real credentials, API keys, or private environment files.

## Current Status

Core application development and local testing have been completed.

Further security hardening, real-world AI validation, deployment, and production testing remain.

## License

License not yet specified.