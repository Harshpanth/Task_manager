# Team Task Management Web Application

## Live URL
[Your Railway URL will go here]

## Project Overview
A complete, production-ready full-stack task management application designed for teams. It features role-based access control, real-time dashboard statistics, and a responsive modern UI using Tailwind CSS. 

### Key Features
- **Authentication**: JWT-based secure authentication.
- **Role-Based Rules**: Admins can manage projects, add/remove members, and manage all tasks. Members can only view their project tasks and update the status of tasks assigned specifically to them.
- **Dashboard**: High-level statistical overview of tasks per project.
- **Projects & Tasks**: Create projects, invite team members via email, create tasks with priority levels, due dates, and assignments.

## Tech Stack
- **Frontend**: React, Vite, React Router v6, Tailwind CSS, Axios, Context API
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: JWT & bcryptjs

## Local Setup Steps

1. **Clone the repository** (if using git)
2. **Setup Backend**:
   ```bash
   cd backend
   npm install
   ```
3. **Setup Frontend**:
   ```bash
   cd ../frontend
   npm install
   ```
4. **Environment Variables**:
   Create a `backend/.env` file and configure it:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/taskmanager?schema=public"
   JWT_SECRET="your_secure_random_string_here"
   NODE_ENV="development"
   PORT="5000"
   ```
   *(Ensure you have a PostgreSQL database running or provide a remote database URL)*
5. **Initialize Database**:
   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```
6. **Run Locally**:
   Open two terminal tabs.
   - Terminal 1 (Backend): `cd backend && npm run dev`
   - Terminal 2 (Frontend): `cd frontend && npm run dev`

## API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/projects` | List user's projects | Required |
| POST | `/api/projects` | Create a project | Required |
| GET | `/api/projects/:id` | Get project details & members | Member |
| POST | `/api/projects/:id/members`| Add member to project | Admin |
| DELETE| `/api/projects/:id/members/:userId` | Remove member | Admin |
| GET | `/api/tasks?projectId=X` | Get tasks for a project | Member |
| POST | `/api/tasks` | Create a task | Admin |
| PATCH | `/api/tasks/:id` | Update task status/details | Assignee/Admin |
| DELETE| `/api/tasks/:id` | Delete task | Admin |
| GET | `/api/dashboard/:projectId` | Get project stats | Member |

## Deployment Notes (Railway)

This repository is structured to deploy automatically as a single unified service on Railway. The backend Express server will statically serve the frontend build in production.

1. Create a new project on Railway.
2. Add a **PostgreSQL** database plugin to your Railway project.
3. Connect your GitHub repository to Railway.
4. Railway will automatically detect the Node.js environment from `backend/package.json`.
5. Set the root directory if necessary, but typically Railway builds from the root. Since our `package.json` for the backend is in `/backend`, configure Railway's **Root Directory** settings to `/backend`.
6. **Environment Variables** in Railway:
   - `DATABASE_URL` (Railway populates this automatically if linked)
   - `JWT_SECRET` (Add a secure random string)
   - `NODE_ENV` = `production`
   - `PORT` = `5000` (or leave blank, Railway injects it)
7. **Build Command**: The `backend/package.json` has a custom build script that builds the frontend: `cd ../frontend && npm install && npm run build`
8. **Start Command**: Railway will use `npm start` which runs `node src/index.js`.
