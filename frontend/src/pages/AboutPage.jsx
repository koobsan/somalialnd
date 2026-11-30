import { Link } from "react-router-dom";
import { BookOpen, FileText, CheckCircle2, Target, Eye, Sparkles } from "lucide-react";
import { useSite } from "../context/SiteContext";

export default function AboutPage() {
  const { settings } = useSite();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header / About Section */}
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-50 px-3.5 py-1 text-xs font-semibold text-royal-600">
          <Sparkles className="h-3.5 w-3.5" /> {settings.tagline}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-navy-900 sm:text-4xl">
          About {settings.siteName}
        </h1>
        <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-600 sm:text-lg">
          {settings.aboutContent}
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
            <Target className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-navy-900">Our Mission</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
            {settings.missionContent}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-gold-500">
            <Eye className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-navy-900">Our Vision</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
            {settings.visionContent}
          </p>
        </div>
      </div>

      {/* What Students Can Find */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold text-navy-900">What Students Can Find</h2>
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <BookOpen className="h-7 w-7 text-royal-600" />
            <h3 className="mt-3 text-lg font-bold text-navy-900">Books</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Curriculum textbooks organized by subject, grade/class, and year with online PDF viewing and downloads.
            </p>
            <Link to="/books" className="mt-4 inline-block text-sm font-semibold text-royal-600 hover:underline">
              Browse Books →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <FileText className="h-7 w-7 text-royal-600" />
            <h3 className="mt-3 text-lg font-bold text-navy-900">Exams</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Past examination papers and available answer sheets to help students practice exam formats and timing.
            </p>
            <Link to="/exams" className="mt-4 inline-block text-sm font-semibold text-royal-600 hover:underline">
              Explore Exams →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <CheckCircle2 className="h-7 w-7 text-royal-600" />
            <h3 className="mt-3 text-lg font-bold text-navy-900">Quizzes</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Interactive online quizzes for self-testing across subjects and class levels.
            </p>
            <Link to="/quiz" className="mt-4 inline-block text-sm font-semibold text-royal-600 hover:underline">
              Take a Quiz →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}