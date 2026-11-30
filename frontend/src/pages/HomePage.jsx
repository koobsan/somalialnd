import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, FileText, CheckCircle2, Info, Search, ArrowRight, Eye, Download } from "lucide-react";
import api from "../services/api";
import { useSite } from "../context/SiteContext";

export default function HomePage() {
  const navigate = useNavigate();
  const { settings } = useSite();
  const [query, setQuery] = useState("");
  const [data, setData] = useState({
    stats: { totalBooks: 0, totalExams: 0, totalQuizzes: 0 },
    featuredBooks: [],
    latestExams: [],
  });

  useEffect(() => {
    api.get("/home").then((res) => setData(res.data)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/books?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-950 via-navy-900 to-royal-600 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {settings.heroTitle}
            </h1>
            <p className="mt-4 text-base text-slate-200 sm:text-xl">
              {settings.heroDescription}
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search books, subjects, or exams..."
                  className="h-12 w-full rounded-xl bg-white pl-12 pr-4 text-slate-900 placeholder-slate-400 shadow-lg focus:outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>
              <button
                type="submit"
                className="h-12 rounded-xl bg-gold-500 px-6 font-bold text-navy-950 shadow-lg hover:bg-gold-400"
              >
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={settings.exploreBtnLink || "/books"}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-navy-900 hover:bg-slate-100"
              >
                <BookOpen className="h-4 w-4 text-royal-600" />
                {settings.exploreBtnText || "Explore Books"}
              </Link>
              <Link
                to={settings.examsBtnLink || "/exams"}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                <FileText className="h-4 w-4 text-gold-400" />
                {settings.examsBtnText || "Past Exams"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Resource Cards */}
      <section className="mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Books Library", desc: "Browse PDF textbooks", cta: "View Books", to: "/books", icon: BookOpen },
            { title: "Past Exams", desc: "Practice previous papers", cta: "View Exams", to: "/exams", icon: FileText },
            { title: "Quiz", desc: "Take online quizzes", cta: "Start Quiz", to: "/quiz", icon: CheckCircle2 },
            { title: "About SomalilandExam", desc: "Learn about the platform", cta: "About Us", to: "/about", icon: Info },
          ].map((card) => (
            <div key={card.title} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                  <card.icon className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-navy-900">{card.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{card.desc}</p>
              </div>
              <Link to={card.to} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:text-navy-900">
                {card.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Live Stats */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 rounded-2xl bg-navy-900 p-6 text-center text-white sm:grid-cols-3 sm:p-8">
          <div>
            <p className="text-3xl font-extrabold text-gold-400 sm:text-4xl">{data.stats.totalBooks}</p>
            <p className="mt-1 text-sm text-slate-300">Total Books</p>
          </div>
          <div className="border-y border-white/10 py-4 sm:border-x sm:border-y-0 sm:py-0">
            <p className="text-3xl font-extrabold text-gold-400 sm:text-4xl">{data.stats.totalExams}</p>
            <p className="mt-1 text-sm text-slate-300">Total Exams</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-gold-400 sm:text-4xl">{data.stats.totalQuizzes}</p>
            <p className="mt-1 text-sm text-slate-300">Total Quizzes</p>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-navy-900">Featured Books</h2>
          <Link to="/books" className="text-sm font-semibold text-royal-600 hover:underline">
            View All Books →
          </Link>
        </div>
        {data.featuredBooks.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            No books found yet.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.featuredBooks.map((book) => (
              <div key={book._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <img src={book.coverUrl} alt={book.title} className="h-48 w-full object-cover" />
                <div className="p-4">
                  <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                    <span className="rounded bg-royal-50 px-2 py-0.5 text-royal-600">{book.subject}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">{book.gradeClass}</span>
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-700">{book.year}</span>
                  </div>
                  <h3 className="mt-2 line-clamp-1 font-bold text-navy-900">{book.title}</h3>
                  <div className="mt-4 flex gap-2">
                    <Link to={`/books/${book._id}`} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-royal-600 py-2 text-xs font-semibold text-white">
                      <Eye className="h-3.5 w-3.5" /> View PDF
                    </Link>
                    {book.allowDownload && (
                      <a href={book.pdfUrl} download className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700">
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Latest Exams */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-navy-900">Latest Exams</h2>
          <Link to="/exams" className="text-sm font-semibold text-royal-600 hover:underline">
            View All Exams →
          </Link>
        </div>
        {data.latestExams.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            No exams available yet.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.latestExams.map((exam) => (
              <div key={exam._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <img src={exam.coverUrl} alt={exam.title} className="h-44 w-full object-cover" />
                <div className="p-4">
                  <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                    <span className="rounded bg-royal-50 px-2 py-0.5 text-royal-600">{exam.subject}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">{exam.gradeClass}</span>
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-700">{exam.year}</span>
                  </div>
                  <h3 className="mt-2 line-clamp-1 font-bold text-navy-900">{exam.title}</h3>
                  <div className="mt-4 flex gap-2">
                    <Link to={`/exams/${exam._id}`} className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-navy-900 py-2 text-xs font-semibold text-white">
                      <Eye className="h-3.5 w-3.5" /> View Exam
                    </Link>
                    <a href={exam.examPdfUrl} download className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700">
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quiz CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-royal-600 to-navy-900 p-8 text-white shadow-lg sm:flex-row sm:p-12">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Take a Quiz and Test Your Knowledge!</h2>
            <p className="mt-2 text-slate-200">Challenge yourself with our online quizzes.</p>
          </div>
          <Link to="/quiz" className="shrink-0 rounded-xl bg-gold-500 px-7 py-3.5 text-base font-bold text-navy-950 hover:bg-gold-400">
            Start Quiz
          </Link>
        </div>
      </section>
    </div>
  );
}