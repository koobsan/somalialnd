import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../services/api";
import PdfViewer from "../components/PdfViewer";

export default function BookDetailPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/books/${id}`)
      .then((res) => setBook(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-12 text-center text-slate-500">Loading book...</div>;
  }

  if (notFound || !book) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-navy-900">Book Not Found</h1>
        <Link to="/books" className="mt-4 inline-block rounded-xl bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white">
          Back to Books
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/books"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Books
      </Link>

      <div className="mt-4 flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row">
        <img
          src={book.coverUrl}
          alt={book.title}
          className="h-56 w-40 shrink-0 rounded-xl object-cover shadow"
        />
        <div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded bg-royal-50 px-2.5 py-1 text-royal-600">{book.subject}</span>
            <span className="rounded bg-slate-100 px-2.5 py-1 text-slate-700">{book.gradeClass}</span>
            <span className="rounded bg-amber-50 px-2.5 py-1 text-amber-800">{book.year}</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-navy-900">{book.title}</h1>
          {book.author && <p className="mt-1 text-sm text-slate-500">Author: {book.author}</p>}
          {book.description && <p className="mt-3 text-sm leading-relaxed text-slate-600">{book.description}</p>}
        </div>
      </div>

      <div className="mt-6">
        <PdfViewer pdfUrl={book.pdfUrl} title={book.title} allowDownload={book.allowDownload} />
      </div>
    </div>
  );
}