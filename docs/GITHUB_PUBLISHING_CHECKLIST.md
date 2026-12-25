# CivicPulse AI — GitHub Publishing Checklist

## 1. Project Preparation

- [ ] Verify frontend builds successfully.
- [ ] Verify backend starts successfully.
- [ ] Verify AI Engine starts successfully.
- [ ] Run all automated AI Engine tests.
- [ ] Verify the main application workflows.
- [ ] Review project documentation.
- [ ] Remove temporary and unnecessary files.

## 2. Files to Publish

Include:

- [ ] frontend/
- [ ] backend/
- [ ] ai-engine/
- [ ] docs/
- [ ] tests/
- [ ] .gitignore
- [ ] README.md (root project README, once safely resolved)

## 3. Files and Folders to Exclude

Do not publish:

- [ ] .env
- [ ] .env.local
- [ ] API keys and secret credentials
- [ ] .venv/
- [ ] venv/
- [ ] node_modules/
- [ ] .next/
- [ ] __pycache__/
- [ ] .pytest_cache/
- [ ] Private database credentials
- [ ] Temporary test files
- [ ] Unnecessary large images

## 4. Environment Configuration

- [ ] Create safe .env.example files.
- [ ] Document required environment variables.
- [ ] Never include real Supabase keys.
- [ ] Never include service-role credentials.
- [ ] Verify frontend environment configuration.
- [ ] Verify backend environment configuration.
- [ ] Document Ollama and Moondream requirements.

## 5. Database Preparation

- [ ] Document database structure.
- [ ] Document required Supabase configuration.
- [ ] Review Row Level Security policies.
- [ ] Review storage policies.
- [ ] Prepare database setup instructions.
- [ ] Ensure no private user data is included.

## 6. Documentation

- [ ] Root README.md
- [ ] System architecture
- [ ] Application workflow
- [ ] Database documentation
- [ ] API documentation
- [ ] AI Engine architecture
- [ ] AI Engine testing report
- [ ] Installation instructions
- [ ] Deployment instructions
- [ ] Known limitations

## 7. Final Security Checks

- [ ] Search for exposed API keys.
- [ ] Search for passwords and tokens.
- [ ] Verify .gitignore rules.
- [ ] Check files staged for publication.
- [ ] Verify no private images or documents are included.

## 8. GitHub Publishing

- [ ] Initialize Git.
- [ ] Review Git status.
- [ ] Create the initial commit.
- [ ] Create the GitHub repository.
- [ ] Connect the remote repository.
- [ ] Push the project.
- [ ] Verify repository contents.

## 9. Deployment Preparation

- [ ] Prepare frontend deployment.
- [ ] Prepare backend deployment.
- [ ] Prepare AI Engine deployment.
- [ ] Configure production environment variables.
- [ ] Configure production CORS.
- [ ] Configure database access.
- [ ] Test production endpoints.
- [ ] Verify application workflows.

---

**Project:** CivicPulse AI
**Tagline:** Making Cities Smarter, One Report at a Time.

**Status:** Preparation checklist — GitHub publishing not yet started.
