# Orbit – Fresher Job Search and Application Portal

Orbit is a full-stack job portal built for students and recent graduates. It helps freshers discover job opportunities, search and filter listings, save jobs, record applications, and manage their account in a responsive light or dark interface.

## Live Project

- **Live website:** [https://orbit-job-portal.vercel.app/](https://orbit-job-portal.vercel.app/)
- **Backend API:** [https://orbit-api-phi.vercel.app/](https://orbit-api-phi.vercel.app/)
- **Interactive API docs:** [https://orbit-api-phi.vercel.app/docs](https://orbit-api-phi.vercel.app/docs)
- **Source repository:** [https://github.com/nischayskth-commits/orbit-job-portal](https://github.com/nischayskth-commits/orbit-job-portal)

## Features

- Register and log in with JWT-based authentication
- Reset passwords through a secure email link
- Search jobs by title, role, or company
- Filter job listings by city
- View detailed information for each job
- Record, view, and withdraw job applications
- Save and remove bookmarked jobs
- Prevent duplicate registrations and applications
- Persist user sessions and theme preferences
- Use the application on desktop, tablet, and mobile screens
- Switch between light and dark themes

## Technology Stack

### Frontend

- React.js 18
- Vite 6
- JavaScript
- CSS
- Lucide React icons

### Backend

- Python 3.10+
- FastAPI
- SQLite for local development
- PostgreSQL through Neon for deployment
- JWT authentication
- PBKDF2 password hashing
- SMTP email delivery

### Deployment and Tools

- Git and GitHub
- Vercel for frontend and backend hosting
- Neon for managed PostgreSQL
- Pytest for automated API tests

## Project Structure

```text
orbit-job-portal/
├── app.py                  # FastAPI application and API routes
├── data/
│   └── jobs.json           # Job listings used by the application
├── jobfeed/
│   └── feed.py             # Loading and filtering logic
├── tests/
│   └── test_app.py         # Automated backend tests
├── frontend/
│   ├── src/
│   │   ├── main.jsx        # React entry point
│   │   └── styles.css      # Application styles
│   ├── index.html
│   └── package.json
├── screenshots/            # Application screenshots
├── requirements.txt
├── NOTES.md
├── ISSUE.md
├── .gitignore
└── README.md
```

## Run Locally

### Prerequisites

- Python 3.10 or newer
- Node.js 18 or newer with npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/nischayskth-commits/orbit-job-portal.git
cd orbit-job-portal
```

### 2. Configure and start the backend

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

**macOS or Linux:**

```bash
source .venv/bin/activate
```

Install the Python dependencies:

```bash
python -m pip install -r requirements.txt
```

Create a `.env` file in the project root for the backend settings:

```env
LAUNCHPAD_SECRET_KEY=replace-with-a-long-random-secret
DATABASE_URL=
ORBIT_FRONTEND_URL=http://localhost:5173
ORBIT_EMAIL=
ORBIT_EMAIL_PASSWORD=
```

- `LAUNCHPAD_SECRET_KEY` is used to sign JWT session tokens. Use a strong, unique value outside local development.
- `DATABASE_URL` enables PostgreSQL when set. Leave it empty to use the local SQLite database.
- `ORBIT_FRONTEND_URL` is the frontend URL used in password-reset links.
- `ORBIT_EMAIL` and `ORBIT_EMAIL_PASSWORD` are required only for sending password-reset emails.
- Never commit `.env` or credentials to Git.

Start the API:

```bash
uvicorn app:app --reload
```

The backend will run at [http://127.0.0.1:8000](http://127.0.0.1:8000), and Swagger documentation will be available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### 3. Configure and start the frontend

Open a second terminal in the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). Keep both terminals running while using the application.

## API Overview

The FastAPI backend provides job, authentication, password-reset, and application endpoints.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Check backend status |
| `GET` | `/jobs` | Retrieve and optionally filter job listings |
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Authenticate and receive a JWT |
| `GET` | `/auth/me` | Get the current authenticated user |
| `POST` | `/auth/forgot-password` | Request a password-reset email |
| `POST` | `/auth/reset-password` | Reset a password using a valid token |
| `POST` | `/applications` | Record an application |
| `GET` | `/applications` | List the user's applications |
| `DELETE` | `/applications/{job_id}` | Withdraw an application |

Visit the [Swagger documentation](https://orbit-api-phi.vercel.app/docs) for request schemas and interactive API testing.

## Running Tests

From the project root, run:

```bash
python -m pytest -q
```

The current test suite passes 6 tests. Manual testing also covers registration, login, password reset, job search, city filtering, job details, application tracking, bookmarks, logout, and theme persistence.

## Deployment

Orbit can be deployed with the following structure:

- Deploy the FastAPI backend as a Vercel Python function.
- Deploy the `frontend` directory as a Vite application.
- Create a PostgreSQL database in Neon.
- Set the backend environment variables on the hosting platform:
  - `LAUNCHPAD_SECRET_KEY`
  - `DATABASE_URL`
  - `ORBIT_FRONTEND_URL`
  - `ORBIT_EMAIL`
  - `ORBIT_EMAIL_PASSWORD`
- Set `VITE_API_BASE_URL` to the deployed backend URL in the frontend environment.
- Redeploy the frontend after changing its `VITE_*` environment variables.

## Security

- Passwords are hashed with PBKDF2-SHA256 and a unique salt.
- JWT tokens are used for protected API requests.
- Password-reset tokens are hashed before database storage and expire after 30 minutes.
- Sensitive values are loaded from environment variables.
- `.env`, local databases, virtual environments, and generated files should remain excluded from Git.
- `.env` files and production secrets must never be committed or shared.

## Screenshots

Interface previews are available in the [`screenshots`](screenshots/) folder.

## Known Limitations

- Job listings use local sample data rather than a live external job feed.
- Orbit records applications internally and does not submit them directly to employers.
- SMTP credentials and a valid deployed frontend URL are required for production password-reset emails.
- The backend currently allows CORS requests from all origins and can be restricted in a production deployment.

## Future Improvements

- Integrate a live job data provider
- Add advanced filters and sorting
- Add application status updates and notifications
- Add employer accounts and job posting management
- Add automated end-to-end tests
- Strengthen production CORS and security configuration
- Improve accessibility and internationalization

## Project Purpose

Orbit aims to make job discovery and application tracking clearer and easier for students and fresh graduates through a simple, accessible, and responsive interface.
