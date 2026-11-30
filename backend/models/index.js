import mongoose from "mongoose";

const taxonomySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["subject", "class", "year"], required: true },
  },
  { timestamps: true }
);
taxonomySchema.index({ type: 1, name: 1 }, { unique: true });

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, index: true },
    gradeClass: { type: String, required: true, index: true },
    year: { type: String, required: true, index: true },
    author: { type: String, default: "" },
    description: { type: String, default: "" },
    coverUrl: { type: String, required: true },
    pdfUrl: { type: String, required: true },
    allowDownload: { type: Boolean, default: true },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, index: true },
    gradeClass: { type: String, required: true, index: true },
    year: { type: String, required: true, index: true },
    examType: { type: String, default: "" },
    description: { type: String, default: "" },
    coverUrl: { type: String, required: true },
    examPdfUrl: { type: String, required: true },
    answerSheetPdfUrl: { type: String, default: "" },
    featured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, index: true },
    gradeClass: { type: String, required: true, index: true },
    description: { type: String, default: "" },
    googleFormUrl: { type: String, required: true },
    thumbnailUrl: { type: String, default: "" },
    displayMode: { type: String, enum: ["embedded", "external"], default: "embedded" },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: "SomalilandExam" },
    tagline: { type: String, default: "Learn • Practice • Achieve" },
    logoUrl: { type: String, default: "" },
    faviconUrl: { type: String, default: "" },
    heroTitle: { type: String, default: "Your Learning, Your Success." },
    heroDescription: {
      type: String,
      default: "Find books, past papers and exams to help you prepare for your future.",
    },
    heroBgUrl: { type: String, default: "" },
    exploreBtnText: { type: String, default: "Explore Books" },
    exploreBtnLink: { type: String, default: "/books" },
    examsBtnText: { type: String, default: "Past Exams" },
    examsBtnLink: { type: String, default: "/exams" },
    aboutContent: {
      type: String,
      default:
        "SomalilandExam is an online educational platform built to give students easy access to textbooks, past papers, and quizzes.",
    },
    missionContent: {
      type: String,
      default: "To provide accessible, structured, and reliable learning materials for students across Somaliland.",
    },
    visionContent: {
      type: String,
      default: "To empower learners with digital tools that help them practice with confidence and achieve academic success.",
    },
    contactEmail: { type: String, default: "" },
    contactPhone: { type: String, default: "" },
    whatsappUrl: { type: String, default: "" },
    telegramUrl: { type: String, default: "" },
    copyrightText: {
      type: String,
      default: "© 2026 SomalilandExam. All rights reserved.",
    },
  },
  { timestamps: true }
);

const footerLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    category: { type: String, enum: ["quick", "useful", "social"], required: true },
    order: { type: Number, default: 0 },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const adminUserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: "Administrator" },
  },
  { timestamps: true }
);

export const Taxonomy = mongoose.model("Taxonomy", taxonomySchema);
export const Book = mongoose.model("Book", bookSchema);
export const Exam = mongoose.model("Exam", examSchema);
export const Quiz = mongoose.model("Quiz", quizSchema);
export const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
export const FooterLink = mongoose.model("FooterLink", footerLinkSchema);
export const ContactMessage = mongoose.model("ContactMessage", contactMessageSchema);
export const AdminUser = mongoose.model("AdminUser", adminUserSchema);