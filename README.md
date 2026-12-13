# SafePulse Agent

AI-assisted incident reporting and routing for gated residential communities. The app provides resident registration/login, optional photo attachments, Gemini-assisted incident triage, resident incident history, and an operations dashboard.

## Architecture

- **API:** FastAPI, SQLAlchemy 2, PostgreSQL, Alembic, JWT
- **AI:** `google-generativeai` SDK, configured with `GEMINI_MODEL` (default: `gemini-3.8-flash`)
- **UI:** React 18, Vite, Tailwind CSS, Axios, React Router
- **Storage:** local `backend/uploads` directory
- **Local orchestration:** Docker Compose

## Important Gemini model compatibility note

The requested `gemini-1.5-flash` model has been retired and no longer works with the current Gemini API. The project therefore defaults to the currently listed stable Flash model `gemini-3.8-flash`. The model name remains configurable through `GEMINI_MODEL`. This is a necessary compatibility change so the end-to-end AI flow can actually run; the incident prompt and JSON response contract remain the same. The requested `google-generativeai` Python package is retained, although Google now recommends its newer GenAI SDK for new projects.

If Gemini is unavailable or the API key is missing, the agent safely falls back to manual-review triage so residents can still submit reports.

## Quick start with Docker Compose

1. Install Docker Desktop and start it.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set a long random `SECRET_KEY` and your `GEMINI_API_KEY`. Keep the `.env` file private.
4. From the project root run:

   ```bash
   docker compose up --build
   ```

5. Open:
   - Frontend: http://localhost:5173
   - API docs: http://localhost:8000/docs
   - Health: http://localhost:8000/health

The database starts with the Compose stack. Alembic migrations are applied by the backend container on startup.

## Run locally without Docker

### Backend

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env: set DATABASE_URL to your local PostgreSQL connection,
# SECRET_KEY and GEMINI_API_KEY.
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend

```powershell
cd frontend
npm install
# Optional: create .env.local with VITE_API_URL=http://localhost:8000
npm run dev
```

## First admin and security accounts

Public registration intentionally creates **resident** accounts only. Never allow a public client to choose an elevated role.

Create staff accounts through a trusted operator shell after registering the staff member, or use this one-time script from `backend/`:

```python
from app.core.database import SessionLocal
from app.models.user import User
db = SessionLocal()
user = db.query(User).filter(User.email == "staff@example.com").first()
user.role = "admin"  # or "security"
db.commit()
db.close()
```

Run it only in a trusted environment. Do not expose role assignment to public registration.

## API overview

### Authentication

- `POST /auth/register` — JSON `{name,email,phone,password}`; always creates resident role.
- `POST /auth/login` — OAuth2 form fields `username` (email) and `password`; returns bearer token and user.
- `GET /auth/me` — current authenticated user.

### Incidents

- `POST /incidents` — multipart form fields `title`, `description`, optional `photo`.
- `GET /incidents` — residents see their own reports; admin/security see all.
- `GET /incidents/{id}` — role-aware detail.
- `PATCH /incidents/{id}/status` — admin only; JSON `{ "status": "Open" | "In Progress" | "Resolved" }`.

## Safety and operational notes

- Critical incident reports should not be treated as a substitute for emergency services. The agent prompt directs residents to contact onsite response staff immediately for life-safety situations.
- Uploaded files are limited by size and MIME type and are verified as images. For internet-facing production, add malware scanning, image re-encoding, private object storage, signed access, retention rules and rate limiting.
- Use HTTPS, a managed secret store, strong unique JWT secrets, database backups, monitoring and a reverse proxy before public deployment.
- Configure exact CORS origins. Do not use the development Vite server in production; build the frontend (`npm run build`) and serve `dist` behind a production web server.
- Staff role elevation is deliberately restricted to trusted operations.
- AI output is advisory. Staff must review critical/high classifications; confidence is not a calibrated probability.

## Seven-day implementation path

1. Day 1: configure PostgreSQL, environment and auth.
2. Day 2: implement incident creation and uploads.
3. Day 3: connect Gemini and validate JSON triage.
4. Day 4: resident dashboard and detail page.
5. Day 5: operations dashboard and status transitions.
6. Day 6: Docker Compose, migrations and end-to-end testing.
7. Day 7: security review, sample data and deployment.

## Known scope boundaries

This starter is a functional MVP, not a fully hardened production service. It does not include email/SMS notifications, audit history, background AI jobs, rate limiting, multi-community tenancy, cloud image storage, automated tests, or real-time updates.
