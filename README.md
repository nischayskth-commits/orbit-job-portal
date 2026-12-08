# Orbit – Fresher Job Portal

## Project Overview
Orbit is a fresher-focused job portal designed to help students and recent graduates discover job opportunities, search for roles and companies, and manage their job applications.

## Features
- User registration and login
- Password reset through email
- Search jobs by role or company
- Filter jobs by city
- View job details
- Apply for job opportunities
- Track applied jobs in My Applications
- Save and bookmark jobs
- Light and dark themes
- User session persistence

## Technology Stack

**Frontend**
- React.js
- Vite
- CSS
- Lucide React Icons

**Backend**
- Python
- FastAPI
- SQLite
- JWT Authentication

## Project Structure
```text
job-feed-starter/
├── app.py
├── data/
├── jobfeed/
├── tests/
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── requirements.txt
├── NOTES.md
└── README.md
```

## How to Run the Project

### 1. Backend Setup
Install the Python dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app:app --reload
```

Backend URL: http://127.0.0.1:8000

### 2. Frontend Setup
Open a terminal and navigate to the frontend folder:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown in the terminal, usually:

http://localhost:5173

## Testing
The application was tested for registration, login, password reset, job search, city filtering, job details, applications, bookmarks, logout, and theme persistence.

## Security
Private environment variables and credentials are stored in a local `.env` file and excluded from Git using `.gitignore`.

## Project Purpose
The purpose of Orbit is to provide a simple and user-friendly platform that makes job discovery and application tracking easier for freshers.