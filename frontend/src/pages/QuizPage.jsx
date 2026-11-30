import { useEffect, useState, useCallback } from "react";
import { Search, ExternalLink, CheckCircle2, X, RotateCcw } from "lucide-react";
import api from "../services/api";

function getEmbedUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.hostname === "docs.google.com") {
      parsed.searchParams.set("embedded", "true");
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export default function QuizPage() {
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeClass, setGradeClass] = useState("");
  const [taxonomy, setTaxonomy] = useState({ subjects: [], classes: [] });
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeQuiz, setActiveQuiz] = useState(null);

  useEffect(() => {
    api
      .get("/taxonomy")
      .then((res) => setTaxonomy(res.data))
      .catch(() => {});
  }, []);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/quizzes", {
        params: { q: q.trim(), subject, gradeClass },
      });
      setQuizzes(res.data);
    } catch {
      setError("Failed to load quizzes. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [q, subject, gradeClass]);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchQuizzes();
  };

  const handleReset = () => {
    setQ("");
    setSubject("");
    setGradeClass("");
    setActiveQuiz(null);
  };

  const handleStartQuiz = (quiz) => {
    if (quiz.displayMode === "external") {
      window.open(quiz.googleFormUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setActiveQuiz(quiz);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-navy-900">Online Quizzes</h1>
        <p className="mt-1 text-slate-600">
          Test your understanding with subject and grade-level quizzes.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Quiz Title
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search quizzes by title..."
                className="h-11 w-full rounded-xl border border-slate-300 pl-10 pr-4 text-sm focus:border-royal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Subject
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-royal-600 focus:outline-none"
            >
              <option value="">All Subjects</option>
              {taxonomy.subjects.map((s) => (
                <option key={s._id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Class / Grade
            </label>
            <select
              value={gradeClass}
              onChange={(e) => setGradeClass(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-royal-600 focus:outline-none"
            >
              <option value="">All Classes</option>
              {taxonomy.classes.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-royal-600 px-5 text-sm font-semibold text-white hover:bg-royal-500"
            >
              <Search className="h-4 w-4" /> Search
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Clear Filters
            </button>
          </div>
          <span className="text-sm text-slate-600">
            <strong className="text-navy-900">{quizzes.length}</strong>{" "}
            {quizzes.length === 1 ? "quiz" : "quizzes"} available
          </span>
        </div>
      </form>

      {/* Active Embedded Quiz Viewer */}
      {activeQuiz && (
        <div className="mt-8 rounded-2xl border border-royal-200 bg-white p-5 shadow-md sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="rounded bg-royal-50 px-2.5 py-1 text-xs font-semibold text-royal-600">
                Embedded Quiz
              </span>
              <h2 className="mt-2 text-xl font-bold text-navy-900">{activeQuiz.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={activeQuiz.googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-royal-600 px-3.5 py-2 text-xs font-semibold text-royal-600 hover:bg-royal-50"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open in New Tab
              </a>
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                aria-label="Close quiz"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <iframe
              src={getEmbedUrl(activeQuiz.googleFormUrl)}
              title={activeQuiz.title}
              className="h-[75vh] min-h-[520px] w-full"
            />
          </div>
        </div>
      )}

      {/* Quizzes Grid */}
      {error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
          {error}
        </div>
      ) : loading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-72 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : quizzes.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-base font-medium text-slate-700">
            No quizzes are currently available.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <div
              key={quiz._id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <div>
                {quiz.thumbnailUrl ? (
                  <img
                    src={quiz.thumbnailUrl}
                    alt={quiz.title}
                    loading="lazy"
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-36 w-full items-center justify-center bg-gradient-to-r from-navy-900 to-royal-600 text-gold-400">
                    <CheckCircle2 className="h-12 w-12" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                    <span className="rounded bg-royal-50 px-2 py-0.5 text-royal-600">
                      {quiz.subject}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                      {quiz.gradeClass}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-lg font-bold text-navy-900">{quiz.title}</h2>
                  {quiz.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                      {quiz.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => handleStartQuiz(quiz)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-royal-500"
                >
                  <span>Start Quiz</span>
                  {quiz.displayMode === "external" && <ExternalLink className="h-4 w-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}