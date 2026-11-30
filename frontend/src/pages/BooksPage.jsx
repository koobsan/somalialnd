import { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, RotateCcw, Eye, Download, BookOpen } from "lucide-react";
import api from "../services/api";

export default function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const [gradeClass, setGradeClass] = useState(searchParams.get("gradeClass") || "");
  const [year, setYear] = useState(searchParams.get("year") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const [taxonomy, setTaxonomy] = useState({ subjects: [], classes: [], years: [] });
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/taxonomy").then((res) => setTaxonomy(res.data)).catch(() => {});
  }, []);

  const fetchBooks = useCallback(async (overridePage) => {
    const targetPage = overridePage ?? page;
    setLoading(true);
    setError("");
    try {
      const params = {
        q: q.trim(),
        subject,
        gradeClass,
        year,
        sort,
        page: targetPage,
        limit: 12,
      };
      const res = await api.get("/books", { params });
      setData(res.data);
    } catch {
      setError("Failed to load books. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [q, subject, gradeClass, year, sort, page]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    const next = {};
    if (q.trim()) next.q = q.trim();
    if (subject) next.subject = subject;
    if (gradeClass) next.gradeClass = gradeClass;
    if (year) next.year = year;
    if (sort !== "newest") next.sort = sort;
    setSearchParams(next);
    fetchBooks(1);
  };

  const handleReset = () => {
    setQ("");
    setSubject("");
    setGradeClass("");
    setYear("");
    setSort("newest");
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-navy-900">Books Library</h1>
        <p className="mt-1 text-slate-600">
          Browse, search, and read curriculum textbooks by subject, grade, and year.
        </p>
      </div>

      {/* Search & Filters */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Search Keyword
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Book title, subject, or author..."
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
              onChange={(e) => { setSubject(e.target.value); setPage(1); }}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-royal-600 focus:outline-none"
            >
              <option value="">All Subjects</option>
              {taxonomy.subjects.map((s) => (
                <option key={s._id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Class / Grade
            </label>
            <select
              value={gradeClass}
              onChange={(e) => { setGradeClass(e.target.value); setPage(1); }}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-royal-600 focus:outline-none"
            >
              <option value="">All Classes</option>
              {taxonomy.classes.map((c) => (
                <option key={c._id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
              Year
            </label>
            <select
              value={year}
              onChange={(e) => { setYear(e.target.value); setPage(1); }}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-royal-600 focus:outline-none"
            >
              <option value="">All Years</option>
              {taxonomy.years.map((y) => (
                <option key={y._id} value={y.name}>{y.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2">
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

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Sort by:</span>
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-royal-600 focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="alpha">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>
      </form>

      {/* Result Count */}
      <div className="mt-6 flex items-center justify-between text-sm text-slate-600">
        <span>
          Showing <strong className="text-navy-900">{data.total}</strong>{" "}
          {data.total === 1 ? "book" : "books"}
        </span>
      </div>

      {/* States & Grid */}
      {error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
          {error}
        </div>
      ) : loading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-base font-medium text-slate-700">
            No books found. Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((book) => (
            <div
              key={book._id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <div>
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  loading="lazy"
                  className="h-52 w-full object-cover"
                />
                <div className="p-4">
                  <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                    <span className="rounded bg-royal-50 px-2 py-0.5 text-royal-600">{book.subject}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">{book.gradeClass}</span>
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-800">{book.year}</span>
                  </div>
                  <h2 className="mt-2 line-clamp-2 font-bold text-navy-900">{book.title}</h2>
                  {book.author && (
                    <p className="mt-1 text-xs text-slate-500">By {book.author}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-2 px-4 pb-4">
                <Link
                  to={`/books/${book._id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-royal-600 py-2.5 text-xs font-semibold text-white hover:bg-royal-500"
                >
                  <Eye className="h-3.5 w-3.5" /> View PDF
                </Link>
                {book.allowDownload && (
                  <a
                    href={book.pdfUrl}
                    download
                    aria-label={`Download ${book.title}`}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-3 text-sm font-semibold text-navy-900">
            Page {data.page} of {data.pages}
          </span>
          <button
            type="button"
            disabled={page >= data.pages}
            onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}