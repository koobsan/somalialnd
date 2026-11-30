```javascript
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";

import { resourceRoutes } from "./routes/resourceRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

dotenv.config();

const app = express();

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);

// Middleware
app.use(express.json({ limit: "2mb" }));

// Static uploads
app.use("/uploads", express.static(path.resolve("uploads")));

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    name: "SomalilandExam API",
  });
});

// Resource Routes
app.use("/api/books", resourceRoutes("books"));
app.use("/api/exams", resourceRoutes("exams"));
app.use("/api/quizzes", resourceRoutes("quizzes"));

// Upload Routes
app.use("/api/upload", uploadRoutes);

// Error Handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 400).json({
    message: err.message || "Request failed",
  });
});

export default app;
```