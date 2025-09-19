FullStack Rating App (Express + PostgreSQL backend, React (Vite) frontend)
---------------------------------------------------------------------
This is a scaffolded project for the coding challenge: store ratings platform.

Folders:
- backend/      : Express.js backend (API)
- frontend/     : React (Vite) frontend (minimal working UI)
- README.txt    : This file

Important: This project requires PostgreSQL. The repository includes schema.sql and seed.sql.

Quick run (development) - Backend
1. Install Postgres and create a database:
   createdb ratingdb
2. Run the schema:
   psql -d ratingdb -f backend/schema.sql
   (Optionally) psql -d ratingdb -f backend/seed.sql

3. Create .env file in backend/ (copy .env.example):
   cp backend/.env.example backend/.env
   Edit backend/.env to match your Postgres connection.

4. Start backend:
   cd backend
   npm install
   npm run dev
   The server will run on port 4000 by default.

Quick run (development) - Frontend
1. Open a new terminal
   cd frontend
   npm install
   npm run dev
2. The Vite dev server will start (usually at http://localhost:5173). Configure proxy or set REACT_APP_API_BASE accordingly.

Notes:
- The backend uses JWT auth. Use /api/v1/auth/signup and /api/v1/auth/login endpoints.
- For a production-ready repo, add proper bcrypt password hashes to seed.sql and configure env variables.
- This zip is a scaffold with working endpoints. You may need to implement small UI pieces or adjust API base URLs.

If you want, I can now:
- Fill out full frontend pages for all flows (signup, login, store list, rating).
- Generate bcrypt hashes for seed users (provide desired passwords) and update seed.sql.

Good luck — feel free to ask me to modify any file before you upload to GitHub.
