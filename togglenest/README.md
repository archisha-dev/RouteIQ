# ToggleNest

A MERN team task and workflow workspace, added as a standalone app under `togglenest/` so it does not replace RouteIQ's existing application.

## Requirements
- Node.js 18 or newer and npm
- MongoDB running locally, or a MongoDB Atlas connection URI

## Configure MongoDB
1. In `togglenest/backend`, copy `.env.example` to `.env`.
2. Open `togglenest/backend/.env` and set `MONGODB_URI` to your connection string. **Paste the URL on the right-hand side of `MONGODB_URI=`.** For Atlas it looks like `mongodb+srv://USERNAME:PASSWORD@cluster-name.example.mongodb.net/togglenest?retryWrites=true&w=majority`; replace the username, password, and host with the values from Atlas. For local MongoDB use `mongodb://127.0.0.1:27017/togglenest`.
3. Set `JWT_SECRET` to a long, random private value. Never commit `.env` or share your database URL.

## Run the backend
```bash
cd togglenest/backend
npm install
npm run dev
```
This runs `nodemon server.js` on `http://localhost:5000`. You can also run `node server.js`. The API listens even when MongoDB is unavailable so the process does not immediately exit; check the terminal message and fix the URI if the database did not connect. Health check: `http://localhost:5000/api/health`.

## Run the React frontend
In a second terminal:
```bash
cd togglenest/frontend
npm install
npm run dev
```
Open the Vite URL (normally `http://localhost:5173`). The frontend API defaults to `http://localhost:5000/api`; to change it, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

## Included features
- Registration/login with JWT, hashed passwords, and admin/member roles. The first registered account in a new database becomes admin; later accounts are members.
- Create and list projects with descriptions and deadlines; add existing users to projects.
- Kanban board with To do, In progress, and Done columns. Drag cards between columns or use the task menu; status is saved through the API.
- Task priorities, due dates, descriptions, assignees, deletion, and project activity history.
- Responsive desktop/tablet/mobile layouts, task search, overview cards, and visible API connection status.

## API summary
All routes are prefixed with `/api`. Except for `/health` and `/auth/register` and `/auth/login`, routes require `Authorization: Bearer <token>`.
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /users`
- `GET|POST /projects`, `GET|PATCH|DELETE /projects/:projectId`, `POST /projects/:projectId/members`
- `GET|POST /projects/:projectId/tasks`, `PATCH|DELETE /tasks/:taskId`
- `GET /projects/:projectId/activity`, `GET /health`

This is a starter application, not a production security review. Before public deployment, configure a strong secret, TLS, rate limiting, email verification, and an admin invitation flow.
