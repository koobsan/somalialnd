# SomalilandExam starter project

Separate React/Vite frontend and Express backend starter.


## Run frontend
Open terminal 1:
```bash
cd frontend
npm install
npm run dev
```
Frontend defaults to http://localhost:5173.

## Run backend
Open terminal 2:
```bash
cd backend
npm install
```

Create `backend/.env` with your MongoDB connection string, a JWT secret, and admin credentials:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/somalilandexam
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@somalilandexam.com
ADMIN_PASSWORD=replace-with-a-strong-password
```

Initialize the admin account, then start the API:
```bash
npm run seed
npm run dev
```
Backend defaults to http://localhost:5000. Health check: `/api/health`.

## API endpoints
- `GET /api/books`, `POST /api/books`, `PUT /api/books/:id`, `DELETE /api/books/:id`
- `GET /api/exams`, `POST /api/exams`, `PUT /api/exams/:id`, `DELETE /api/exams/:id`
- `GET /api/quizzes`, `POST /api/quizzes`, `PUT /api/quizzes/:id`, `DELETE /api/quizzes/:id`
- `POST /api/upload` multipart form field `file` (PDF/JPG/PNG/WebP; max 20MB)

Admin routes use a JWT issued by `POST /api/auth/login`. Books, exams, quizzes, and site content are stored in MongoDB.
