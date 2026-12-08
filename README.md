# Orbit – Fresher Job Search and Application Portal

Orbit is a full-stack job portal built for students and recent graduates. It helps freshers discover job opportunities, search and filter listings, save jobs, record applications, and manage their accounts through a responsive interface.

## Live Project

- **Live Website:** https://orbit-job-portal.vercel.app/
- **Backend Health Check:** https://orbit-api-phi.vercel.app/health
- **Job Listings API:** https://orbit-api-phi.vercel.app/jobs
- **Interactive API Documentation:** https://orbit-api-phi.vercel.app/docs

## Features

- User registration and login
- JWT-based authentication
- Password hashing
- Password reset through email
- Search jobs by title, role, or company
- Filter jobs by city
- View detailed job information
- Record and track job applications
- View and withdraw applications
- Save and remove bookmarked jobs
- Light and dark themes
- Persistent user sessions and preferences
- Responsive interface for desktop and mobile

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- Lucide React Icons

**Backend**
- Python
- FastAPI
- SQLite for local development
- PostgreSQL (Neon) for deployment
- JWT authentication
- PBKDF2 password hashing
- SMTP email integration

**Deployment and Tools**
- Git and GitHub
- Vercel
- Neon PostgreSQL
- Pytest

## Project Structure

```text
orbit-job-portal/
├── app.py
├── data/
│   └── jobs.json
├── jobfeed/
├── tests/
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── screenshots/
├── requirements.txt
├── NOTES.md
├── ISSUE.md
├── .gitignore
└── README.md
```

## Getting Started – Run Locally

### Prerequisites

- Python 3.10 or newer
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/nischayskth-commits/orbit-job-portal.git
cd orbit-job-portal
```

### 2. Set up the backend

Create and activate a virtual environment.

**Windows PowerShell:**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Configure the backend environment variables in a `.env` file in the project root. Use your own local development values and never commit credentials.

Start the backend:

```bash
uvicorn app:app --reload
```

Backend: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

http://localhost:5173

Keep both backend and frontend servers running while using the application.

## How to Use Orbit

1. Open the live website.
2. Register a new account or log in.
3. Browse the available job listings.
4. Search by job title, role, or company.
5. Filter listings by city.
6. Select a job to view its details.
7. Use Apply to record an application in Orbit.
8. Visit My Applications to track your applications.
9. Bookmark jobs to save them for later.
10. Switch between light and dark themes.

**Note:** Job listings currently use sample data. The Apply feature records applications inside Orbit; it does not submit applications directly to external employers.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check backend health |
| GET | `/jobs` | Retrieve job listings |
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Get authenticated user details |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset a password |
| POST | `/applications` | Record an application |
| GET | `/applications` | List user applications |
| DELETE | `/applications/{job_id}` | Withdraw an application |

See the interactive API documentation for request details and available endpoints:

https://orbit-api-phi.vercel.app/docs

## Running Tests

From the project root, run:

```bash
python -m pytest -q
```

The current test suite passes all 6 tests.

Manual testing covered registration, login, job search, city filtering, job details, application tracking, bookmarks, logout, and theme persistence.

## Security

- Passwords are hashed rather than stored as plain text.
- JWT tokens are used for authenticated requests.
- Sensitive configuration is stored in environment variables.
- Local `.env` files and database files are excluded using `.gitignore`.
- Never commit passwords, email credentials, database connection strings, or secret keys.

## Screenshots

Application screenshots are available in the [screenshots](screenshots/) folder.

## Known Limitations

- Job listings currently use sample data rather than a live external job feed.
- Applications are recorded within Orbit and are not submitted directly to employers.
- The deployed password-reset email link still needs its production frontend URL configuration updated.

## Future Improvements

- Integrate a live external job data provider.
- Add advanced filters and sorting.
- Add application status notifications.
- Improve production password-reset configuration.
- Further strengthen production security and testing.

## Project Purpose

Orbit aims to make job discovery and application tracking simpler for students and fresh graduates through a clean, accessible, and easy-to-use platform.
