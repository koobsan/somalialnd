// backend/src/middleware/upload.js
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/x-icon",
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = (req.query.folder || "misc").replace(/[^a-z0-9_-]/gi, "");
    const dest = path.join(process.cwd(), "uploads", folder);
    fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".bin";
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error("Unsupported file type. Only PDF and image files are allowed."));
    }
    cb(null, true);
  },
});