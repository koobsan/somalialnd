// frontend/src/pages/ExamDetailPage.jsx
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, FileCheck2 } from "lucide-react";
import api from "../services/api";
import PdfViewer from "../components/PdfViewer";

export default function ExamDetailPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/exams/${id}`).then((res) => setExam(res.data)).catch(() => setExam(null)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12 text-center text-slate-500">Loading exam...</div>;
  if (!exam) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-navy-900">Exam Not Found</h1>
        <Link to="/exams" className="mt-4 inline-block rounded-xl bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white">Back to Exams</Link>
      </div>
    );
  }

  const hasAnswerSheet = Boolean(exam.answerSheetPdfUrl && exam.answerSheetPdfUrl.trim());
  const showingAnswers = hasAnswerSheet && searchParams.get("view") === "answers";
  const activePdf = showingAnswers ? exam.answerSheetPdfUrl : exam.examPdfUrl;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/exams" className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:text-navy-900">
        <ArrowLeft className="h-4 w-4" /> Back to Exams
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded bg-royal-50 px-2.5 py-1 text-royal-600">{exam.subject}</span>
            <span className="rounded bg-slate-100 px-2.5 py-1 text-slate-700">{exam.gradeClass}</span>
            <span className="rounded bg-amber-50 px-2.5 py-1 text-amber-800">{exam.year}</span>
            {exam.examType && <span className="rounded bg-emerald-50 px-2.5 py-1 text-emerald-800">{exam.examType}</span>}
          </div>
          <h1 className="mt-2 text-2xl font-bold text-navy-900">{exam.title}</h1>
          {exam.description && <p className="mt-1 text-sm text-slate-600">{exam.description}</p>}
        </div>

        {hasAnswerSheet && (
          <button
            type="button"
            onClick={() => setSearchParams(showingAnswers ? {} : { view: "answers" })}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-navy-950 hover:bg-gold-400"
          >
            <FileCheck2 className="h-4 w-4" />
            {showingAnswers ? "View Question Paper" : "View Answer Sheet"}
          </button>
        )}
      </div>

      <div className="mt-6">
        <PdfViewer pdfUrl={activePdf} title={showingAnswers ? `${exam.title} — Answer Sheet` : exam.title} />
      </div>
    </div>
  );
}