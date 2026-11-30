// frontend/src/pages/ExamsPage.jsx
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, RotateCcw, Eye, Download, FileText } from "lucide-react";
import api from "../services/api";

export default function ExamsPage() {
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeClass, setGradeClass] = useState("");
  const [year, setYear] = useState("");
  const [examType, setExamType] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [taxonomy, setTaxonomy] = useState({ subjects: [], classes: [], years: [] });
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/taxonomy").then((res) => setTaxonomy(res.data)).catch(() => {});
  }, []);

  const fetchExams = useCallback(async (overridePage) => {
    const targetPage = overridePage ?? page;
    setLoading(true);
    try {
      const res = await api.get("/exams", {
        params: { q: q.trim(), subject, gradeClass, year, examType: examType.trim(), sort, page: targetPage, limit: 12 },
      });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  }, [q, subject, gradeClass, year, examType, sort, page]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchExams(1);
  };

  const handleReset = () => {
    setQ("");
    setSubject("");
    setGradeClass("");
    setYear("");
    setExamType("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-navy-900">Past Examinations</h1>
        <p className="mt-1 text-slate-600">
          Search past exam papers by subject, class, year, or exam type.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Title / Keyword</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search exam..."
                className="h-11 w-full rounded-xl border border-slate-300 pl-9 pr-3 text-sm focus:border-royal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Subject</label>
            <select
              value={subject}
              onChange={(e) => { setSubject(e.target.value); setPage(1); }}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">All Subjects</option>
              {taxonomy.subjects.map((s) => <option key={s._id} value={s.name}>{s.name}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Class / Grade</label>
            <select
              value={gradeClass}
              onChange={(e) => { setGradeClass(e.target.value); setPage(1); }}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">All Classes</option>
              {taxonomy.classes.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Year</label>
            <select
              value={year}
              onChange={(e) => { setYear(e.target.value); setPage(1); }}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">All Years</option>
              {taxonomy.years.map((y) => <option key={y._id} value={y.name}>{y.name}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Exam Type</label>
            <input
              type="text"
              value={examType}
              onChange={(e) => setExamType(e.target.value)}
              placeholder="e.g. National, Term 1"
              className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex gap-2">
            <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-xl bg-royal-600 px-5 text-sm font-semibold text-white hover:bg-royal-500">
              <Search className="h-4 w-4" /> Search
            </button>
            <button type="button" onClick={handleReset} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <RotateCcw className="h-4 w-4" /> Clear Filters
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Sort:</span>
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="newest">Newest Upload</option>
              <option value="year_desc">Year (Newest–Oldest)</option>
              <option value="year_asc">Year (Oldest–Newest)</option>
            </select>
          </div>
        </div>
      </form>

      <div className="mt-6 text-sm text-slate-600">
        Showing <strong className="text-navy-900">{data.total}</strong> {data.total === 1 ? "exam" : "exams"}
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200" />)}
        </div>
      ) : data.items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-base font-medium text-slate-700">No exams available for these filters.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((exam) => (
            <div key={exam._id} className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div>
                <img src={exam.coverUrl} alt={exam.title} loading="lazy" className="h-44 w-full object-cover" />
                <div className="p-4">
                  <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                    <span className="rounded bg-royal-50 px-2 py-0.5 text-royal-600">{exam.subject}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">{exam.gradeClass}</span>
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-800">{exam.year}</span>
                  </div>
                  <h2 className="mt-2 line-clamp-2 font-bold text-navy-900">{exam.title}</h2>
                </div>
              </div>
              <div className="flex gap-2 px-4 pb-4">
                <Link to={`/exams/${exam._id}`} className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-navy-900 py-2.5 text-xs font-semibold text-white hover:bg-navy-800">
                  <Eye className="h-3.5 w-3.5" /> View Exam
                </Link>
                <a href={exam.examPdfUrl} download aria-label={`Download ${exam.title}`} className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-3 py-2.5 text-xs text-slate-700 hover:bg-slate-50">
                  <Download className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {data.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm disabled:opacity-40">
            Previous
          </button>
          <span className="px-3 text-sm font-semibold text-navy-900">Page {data.page} of {data.pages}</span>
          <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => Math.min(data.pages, p + 1))} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </div>
  );
}