# Orbit – Fresher Job Search and Application Portal

Orbit is a fresher-focused job portal that helps students and recent graduates discover job opportunities, search for roles and companies, view job details, and keep track of their applications.

## Live Project

- **Live Website:** https://orbit-job-portal.vercel.app/
- **Backend API:** https://orbit-api-phi.vercel.app/
- **API Documentation (Swagger):** https://orbit-api-phi.vercel.app/docs
- **GitHub Repository:** https://github.com/nischayskth-commits/orbit-job-portal

## Features

- User registration and login
- JWT-based authentication
- Password reset through email
- Search jobs by job role or company
- Filter jobs by city
- View detailed job information
- Apply to jobs and track applications
- View applications in the My Applications section
- Save and bookmark jobs
- Prevent duplicate registrations and applications
- Light and dark themes
- Persistent user sessions and saved preferences
- Responsive interface for different screen sizes

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Lucide React Icons

### Backend
- Python
- FastAPI
- SQLite for local development
- PostgreSQL (Neon) for deployment
- JWT authentication
- Password hashing
- SMTP email integration

### Deployment and Tools
- Git and GitHub
- Vercel
- Neon PostgreSQL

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

Install the following:
- Python 3.10 or newer
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/nischayskth-commits/orbit-job-portal.git
cd orbit-job-portal
```

### 2. Set up the backend

Create and activate a Python virtual environment.

**Windows PowerShell:**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Configure the required environment variables in a local `.env` file according to the backend configuration. Keep credentials and secret keys private.

Start the backend:

```bash
uvicorn app:app --reload
```

The backend will be available at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

`http://localhost:5173`

Make sure both the backend and frontend servers are running while using the local application.

## How to Use Orbit

1. Open the live website.
2. Register a new account or log in with an existing account.
3. Browse the available job listings.
4. Search by job title, role, or company.
5. Use the city filter to narrow down results.
6. Select a job to view its details.
7. Use the Apply option to record an application in Orbit.
8. Visit **My Applications** to track recorded applications.
9. Bookmark jobs to save them for later.
10. Switch between light and dark themes using the theme control.

**Note:** The current job listings use sample job data. The Apply feature records applications within Orbit; it does not submit applications directly to external employers.

## API Overview

The FastAPI backend provides endpoints for job listings, authentication, and application management.

| Endpoint | Purpose |
|---|---|
| `GET /health` | Check backend health |
| `GET /jobs` | Retrieve job listings |
| `POST /auth/register` | Register a user |
| `POST /auth/login` | Authenticate a user |
| `GET /auth/me` | Retrieve authenticated user details |
| `POST /auth/forgot-password` | Request a password reset |
| `POST /auth/reset-password` | Reset a password |
| `/applications` | Manage user applications |

For complete endpoint details and interactive API testing, visit the Swagger documentation linked above.

## Running Tests

From the project root directory, run:

```bash
python -m pytest -q
```

The project test suite currently passes all 6 tests.

Manual testing also covered registration, login, job search, city filtering, job details, applications, bookmarks, logout, and theme persistence.

## Security

- Passwords are stored using password hashing rather than plain text.
- JWT tokens are used for authenticated requests.
- Sensitive configuration is stored in environment variables.
- `.env`, database files, and other local-only files are excluded through `.gitignore`.
- Never commit passwords, API secrets, email credentials, or database connection strings.

## Screenshots

Application screenshots and interface evidence are available in the [`screenshots`](screenshots/) folder.

## Known Limitations

- Job listings currently use sample data rather than a live external job feed.
- Applications are tracked inside Orbit and are not submitted directly to employers.
- The deployed password-reset email link still needs its production frontend URL configuration updated.

## Future Improvements

- Integrate a live external job data source.
- Add advanced job filters and sorting.
- Improve production password-reset configuration.
- Add application status updates and notifications.
- Further strengthen production security and deployment configuration.

## Project Purpose

Orbit aims to make job discovery and application tracking simpler for students and fresh graduates through a clean, accessible, and easy-to-use platform.
