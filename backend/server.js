import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { connectDB } from "./config/db.js";
import { requireAdmin } from "./middleware/auth.js";
import { upload } from "./middleware/upload.js";
import {
  AdminUser,
  Book,
  ContactMessage,
  Exam,
  FooterLink,
  Quiz,
  SiteSettings,
  Taxonomy,
} from "./models/index.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api/health", (req, res) => res.json({ status: "ok", name: "SomalilandExam API" }));

// Helper: validate Google Forms URL
function isValidGoogleFormUrl(urlStr) {
  try {
    const u = new URL(urlStr.trim());
    return (
      (u.hostname === "docs.google.com" && u.pathname.startsWith("/forms/")) ||
      u.hostname === "forms.gle"
    );
  } catch {
    return false;
  }
}

// --- AUTH ---
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await AdminUser.findOne({ email: email.toLowerCase().trim() });
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user._id, email: user.email, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({ token, admin: { id: user._id, email: user.email, name: user.name } });
});

app.put("/api/auth/password", requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: "New password must be at least 8 characters" });
  }
  const user = await AdminUser.findById(req.admin.id);
  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) return res.status(400).json({ error: "Current password is incorrect" });

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: "Password updated" });
});

// --- FILE UPLOAD & DELETE ---
app.post("/api/upload", requireAdmin, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const folder = (req.query.folder || "misc").replace(/[^a-z0-9_-]/gi, "");
  res.status(201).json({ url: `/uploads/${folder}/${req.file.filename}` });
});

app.delete("/api/upload", requireAdmin, (req, res) => {
  const { fileUrl } = req.body;
  if (fileUrl && fileUrl.startsWith("/uploads/")) {
    const fullPath = path.join(process.cwd(), fileUrl);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
  }
  res.json({ success: true });
});

// --- PUBLIC BOOTSTRAP & STATS ---
app.get("/api/home", async (req, res) => {
  const [settingsDoc, totalBooks, totalExams, totalQuizzes, featuredBooks, latestExams, footerLinks] =
    await Promise.all([
      SiteSettings.findOne(),
      Book.countDocuments(),
      Exam.countDocuments(),
      Quiz.countDocuments({ active: true }),
      Book.find().sort({ featured: -1, createdAt: -1 }).limit(4),
      Exam.find().sort({ featured: -1, createdAt: -1 }).limit(4),
      FooterLink.find({ enabled: true }).sort({ order: 1 }),
    ]);

  const settings = settingsDoc || (await SiteSettings.create({}));
  res.json({
    settings,
    stats: { totalBooks, totalExams, totalQuizzes },
    featuredBooks,
    latestExams,
    footerLinks,
  });
});

// --- ADMIN OVERVIEW STATS ---
app.get("/api/admin/stats", requireAdmin, async (req, res) => {
  const [totalBooks, totalExams, totalQuizzes, totalMessages, unreadMessages, recentBooks, recentExams] =
    await Promise.all([
      Book.countDocuments(),
      Exam.countDocuments(),
      Quiz.countDocuments(),
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ read: false }),
      Book.find().sort({ createdAt: -1 }).limit(5),
      Exam.find().sort({ createdAt: -1 }).limit(5),
    ]);

  res.json({
    totalBooks,
    totalExams,
    totalQuizzes,
    totalMessages,
    unreadMessages,
    recentBooks,
    recentExams,
  });
});

// --- BOOKS ---
app.get("/api/books", async (req, res) => {
  const { q, subject, gradeClass, year, sort = "newest", page = 1, limit = 12 } = req.query;
  const filter = {};
  if (subject) filter.subject = subject;
  if (gradeClass) filter.gradeClass = gradeClass;
  if (year) filter.year = year;
  if (q && q.trim()) {
    filter.$or = [
      { title: { $regex: q.trim(), $options: "i" } },
      { subject: { $regex: q.trim(), $options: "i" } },
      { author: { $regex: q.trim(), $options: "i" } },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    alpha: { title: 1 },
  };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const total = await Book.countDocuments(filter);
  const items = await Book.find(filter)
    .sort(sortMap[sort] || sortMap.newest)
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  res.json({ items, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

app.get("/api/books/:id", async (req, res) => {
  const book = await Book.findById(req.params.id).catch(() => null);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

app.post("/api/books", requireAdmin, async (req, res) => {
  const created = await Book.create(req.body);
  res.status(201).json(created);
});

app.put("/api/books/:id", requireAdmin, async (req, res) => {
  const updated = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ error: "Book not found" });
  res.json(updated);
});

app.delete("/api/books/:id", requireAdmin, async (req, res) => {
  const deleted = await Book.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Book not found" });
  res.json({ success: true });
});

// --- EXAMS ---
app.get("/api/exams", async (req, res) => {
  const { q, subject, gradeClass, year, examType, sort = "newest", page = 1, limit = 12 } = req.query;
  const filter = {};
  if (subject) filter.subject = subject;
  if (gradeClass) filter.gradeClass = gradeClass;
  if (year) filter.year = year;
  if (examType) filter.examType = { $regex: examType.trim(), $options: "i" };
  if (q && q.trim()) {
    filter.$or = [
      { title: { $regex: q.trim(), $options: "i" } },
      { subject: { $regex: q.trim(), $options: "i" } },
      { examType: { $regex: q.trim(), $options: "i" } },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    year_desc: { year: -1, createdAt: -1 },
    year_asc: { year: 1, createdAt: -1 },
  };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const total = await Exam.countDocuments(filter);
  const items = await Exam.find(filter)
    .sort(sortMap[sort] || sortMap.newest)
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  res.json({ items, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

app.get("/api/exams/:id", async (req, res) => {
  const exam = await Exam.findById(req.params.id).catch(() => null);
  if (!exam) return res.status(404).json({ error: "Exam not found" });
  res.json(exam);
});

app.post("/api/exams", requireAdmin, async (req, res) => {
  const created = await Exam.create(req.body);
  res.status(201).json(created);
});

app.put("/api/exams/:id", requireAdmin, async (req, res) => {
  const updated = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ error: "Exam not found" });
  res.json(updated);
});

app.delete("/api/exams/:id", requireAdmin, async (req, res) => {
  const deleted = await Exam.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Exam not found" });
  res.json({ success: true });
});



app.get("/", (req, res) => {
  res.status(200).send("SomalilandExam Backend is Running!");
});











// --- QUIZZES ---
app.get("/api/quizzes", async (req, res) => {
  const { q, subject, gradeClass, includeInactive } = req.query;
  const filter = includeInactive === "true" ? {} : { active: true };
  if (subject) filter.subject = subject;
  if (gradeClass) filter.gradeClass = gradeClass;
  if (q && q.trim()) {
    filter.title = { $regex: q.trim(), $options: "i" };
  }
  const items = await Quiz.find(filter).sort({ createdAt: -1 });
  res.json(items);
});

app.post("/api/quizzes", requireAdmin, async (req, res) => {
  if (!isValidGoogleFormUrl(req.body.googleFormUrl || "")) {
    return res.status(400).json({ error: "Please provide a valid Google Forms URL" });
  }
  const created = await Quiz.create(req.body);
  res.status(201).json(created);
});

app.put("/api/quizzes/:id", requireAdmin, async (req, res) => {
  if (req.body.googleFormUrl && !isValidGoogleFormUrl(req.body.googleFormUrl)) {
    return res.status(400).json({ error: "Please provide a valid Google Forms URL" });
  }
  const updated = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ error: "Quiz not found" });
  res.json(updated);
});

app.delete("/api/quizzes/:id", requireAdmin, async (req, res) => {
  const deleted = await Quiz.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Quiz not found" });
  res.json({ success: true });
});

// --- TAXONOMY (SUBJECTS, CLASSES, YEARS) ---
app.get("/api/taxonomy", async (req, res) => {
  const items = await Taxonomy.find().sort({ name: 1 });
  res.json({
    subjects: items.filter((i) => i.type === "subject"),
    classes: items.filter((i) => i.type === "class"),
    years: items.filter((i) => i.type === "year").sort((a, b) => b.name.localeCompare(a.name)),
  });
});

app.post("/api/taxonomy", requireAdmin, async (req, res) => {
  const created = await Taxonomy.create(req.body);
  res.status(201).json(created);
});

app.delete("/api/taxonomy/:id", requireAdmin, async (req, res) => {
  await Taxonomy.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// --- SITE SETTINGS & FOOTER LINKS ---
app.get("/api/settings", async (req, res) => {
  const settings = (await SiteSettings.findOne()) || (await SiteSettings.create({}));
  res.json(settings);
});

app.put("/api/settings", requireAdmin, async (req, res) => {
  const updated = await SiteSettings.findOneAndUpdate(
    {},
    { $set: req.body },
    { new: true, upsert: true }
  );
  res.json(updated);
});

app.get("/api/footer-links", async (req, res) => {
  const filter = req.query.all === "true" ? {} : { enabled: true };
  const links = await FooterLink.find(filter).sort({ order: 1, createdAt: 1 });
  res.json(links);
});

app.post("/api/footer-links", requireAdmin, async (req, res) => {
  const created = await FooterLink.create(req.body);
  res.status(201).json(created);
});

app.put("/api/footer-links/:id", requireAdmin, async (req, res) => {
  const updated = await FooterLink.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

app.delete("/api/footer-links/:id", requireAdmin, async (req, res) => {
  await FooterLink.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// --- CONTACT MESSAGES ---
app.post("/api/contact", async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }
  const saved = await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({ id: saved._id, message: "Your message has been saved." });
});

app.get("/api/contact", requireAdmin, async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json(messages);
});

app.patch("/api/contact/:id/read", requireAdmin, async (req, res) => {
  const updated = await ContactMessage.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
  res.json(updated);
});

app.delete("/api/contact/:id", requireAdmin, async (req, res) => {
  await ContactMessage.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Backend server running on http://localhost:${PORT}`));
});
