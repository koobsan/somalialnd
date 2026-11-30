import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, FileText, CheckCircle2, Mail, Plus } from "lucide-react";
import api from "../../services/api";

export default function DashboardHome() {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalExams: 0,
    totalQuizzes: 0,
    totalMessages: 0,
    unreadMessages: 0,
    recentBooks: [],
    recentExams: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-slate-500">Loading dashboard metrics...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Live database totals and recently uploaded learning materials.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/books"
            className="inline-flex items-center gap-1.5 rounded-xl bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-royal-500"
          >
            <Plus className="h-4 w-4" /> Add Book
          </Link>
          <Link
            to="/admin/exams"
            className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
          >
            <Plus className="h-4 w-4" /> Add Exam
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Books</span>
            <BookOpen className="h-5 w-5 text-royal-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy-900">{stats.totalBooks}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Exams</span>
            <FileText className="h-5 w-5 text-royal-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy-900">{stats.totalExams}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Quizzes</span>
            <CheckCircle2 className="h-5 w-5 text-royal-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy-900">{stats.totalQuizzes}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Contact Submissions</span>
            <Mail className="h-5 w-5 text-gold-500" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy-900">{stats.totalMessages}</p>
          {stats.unreadMessages > 0 && (
            <p className="mt-1 text-xs font-semibold text-royal-600">
              {stats.unreadMessages} unread
            </p>
          )}
        </div>
      </div>

      {/* Recent Uploads */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">Recently Added Books</h2>
            <Link to="/admin/books" className="text-xs font-semibold text-royal-600 hover:underline">
              Manage All →
            </Link>
          </div>
          {stats.recentBooks.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No books uploaded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {stats.recentBooks.map((book) => (
                <li key={book._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-navy-900">{book.title}</p>
                    <p className="text-xs text-slate-500">
                      {book.subject} • {book.gradeClass} • {book.year}
                    </p>
                  </div>
                  {book.featured && (
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      Featured
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">Recently Added Exams</h2>
            <Link to="/admin/exams" className="text-xs font-semibold text-royal-600 hover:underline">
              Manage All →
            </Link>
          </div>
          {stats.recentExams.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No exams uploaded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {stats.recentExams.map((exam) => (
                <li key={exam._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-navy-900">{exam.title}</p>
                    <p className="text-xs text-slate-500">
                      {exam.subject} • {exam.gradeClass} • {exam.year}
                    </p>
                  </div>
                  {exam.answerSheetPdfUrl && (
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      + Answer Sheet
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}