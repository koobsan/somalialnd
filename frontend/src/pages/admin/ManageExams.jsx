import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Star, Search, X, Upload, CheckCircle2 } from "lucide-react";
import api, { uploadFile } from "../../services/api";

const EMPTY_EXAM = {
  title: "",
  subject: "",
  gradeClass: "",
  year: "",
  examType: "",
  description: "",
  coverUrl: "",
  examPdfUrl: "",
  answerSheetPdfUrl: "",
  featured: false,
};

export default function ManageExams() {
  const [exams, setExams] = useState([]);
  const [taxonomy, setTaxonomy] = useState({ subjects: [], classes: [], years: [] });
  const [filterQ, setFilterQ] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [filterYear, setFilterYear] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EXAM);
  const [progress, setProgress] = useState({ cover: 0, exam: 0, answer: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchExams = async () => {
    const res = await api.get("/exams", {
      params: { q: filterQ, subject: filterSubject, gradeClass: filterClass, year: filterYear, limit: 50 },
    });
    setExams(res.data.items);
  };

  useEffect(() => {
    api.get("/taxonomy").then((res) => setTaxonomy(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchExams();
  }, [filterQ, filterSubject, filterClass, filterYear]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_EXAM);
    setProgress({ cover: 0, exam: 0, answer: 0 });
    setError("");
    setModalOpen(true);
  };

  const openEdit = (exam) => {
    setEditingId(exam._id);
    setForm({
      title: exam.title,
      subject: exam.subject,
      gradeClass: exam.gradeClass,
      year: exam.year,
      examType: exam.examType || "",
      description: exam.description || "",
      coverUrl: exam.coverUrl,
      examPdfUrl: exam.examPdfUrl,
      answerSheetPdfUrl: exam.answerSheetPdfUrl || "",
      featured: Boolean(exam.featured),
    });
    setProgress({ cover: 0, exam: 0, answer: 0 });
    setError("");
    setModalOpen(true);
  };

  const handleUpload = async (file, folder, field, key) => {
    if (!file) return;
    setError("");
    setProgress((p) => ({ ...p, [key]: 1 }));
    try {
      const oldUrl = form[field];
      const url = await uploadFile(file, folder, (pct) =>
        setProgress((p) => ({ ...p, [key]: pct }))
      );
      setForm((prev) => ({ ...prev, [field]: url }));
      if (oldUrl && oldUrl.startsWith("/uploads/")) {
        api.delete("/upload", { data: { fileUrl: oldUrl } }).catch(() => {});
      }
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed.");
      setProgress((p) => ({ ...p, [key]: 0 }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim() || !form.subject || !form.gradeClass || !form.year || !form.coverUrl || !form.examPdfUrl) {
      setError("Title, Subject, Class, Year, Cover Image, and Exam PDF are required.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/exams/${editingId}`, form);
        setNotice("Exam updated successfully.");
      } else {
        await api.post("/exams", form);
        setNotice("Exam added successfully.");
      }
      setModalOpen(false);
      fetchExams();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save exam.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (exam) => {
    if (!window.confirm(`Delete "${exam.title}"?`)) return;
    await api.delete(`/exams/${exam._id}`);
    [exam.coverUrl, exam.examPdfUrl, exam.answerSheetPdfUrl].forEach((u) => {
      if (u) api.delete("/upload", { data: { fileUrl: u } }).catch(() => {});
    });
    setNotice("Exam deleted.");
    fetchExams();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Manage Exams</h1>
          <p className="mt-1 text-sm text-slate-600">Upload past papers and optional marking schemes.</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" /> Add New Exam
        </button>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> {notice}</span>
          <button type="button" onClick={() => setNotice("")}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filterQ}
            onChange={(e) => setFilterQ(e.target.value)}
            placeholder="Search exams..."
            className="h-10 w-full rounded-xl border border-slate-300 pl-9 pr-3 text-sm"
          />
        </div>
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm">
          <option value="">All Subjects</option>
          {taxonomy.subjects.map((s) => <option key={s._id} value={s.name}>{s.name}</option>)}
        </select>
        <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm">
          <option value="">All Classes</option>
          {taxonomy.classes.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
        </select>
        <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm">
          <option value="">All Years</option>
          {taxonomy.years.map((y) => <option key={y._id} value={y.name}>{y.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Exam</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3">Answer Sheet</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {exams.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No exams found.</td></tr>
            ) : (
              exams.map((exam) => (
                <tr key={exam._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={exam.coverUrl} alt="" className="h-11 w-14 rounded object-cover" />
                      <div>
                        <p className="font-semibold text-navy-900">{exam.title}</p>
                        {exam.examType && <p className="text-xs text-slate-500">{exam.examType}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{exam.subject}</td>
                  <td className="px-4 py-3">{exam.gradeClass}</td>
                  <td className="px-4 py-3">{exam.year}</td>
                  <td className="px-4 py-3">
                    {exam.answerSheetPdfUrl ? (
                      <span className="rounded bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Attached</span>
                    ) : (
                      <span className="text-xs text-slate-400">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(exam)} className="rounded-lg p-2 text-slate-600 hover:bg-royal-50 hover:text-royal-600">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => handleDelete(exam)} className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-navy-900">{editingId ? "Edit Exam" : "Add New Exam"}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-500"><X className="h-5 w-5" /></button>
            </div>

            {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Exam Title *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-navy-900">Subject *</label>
                  <select required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                    <option value="">Select Subject</option>
                    {taxonomy.subjects.map((s) => <option key={s._id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-navy-900">Class / Grade *</label>
                  <select required value={form.gradeClass} onChange={(e) => setForm({ ...form, gradeClass: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                    <option value="">Select Class</option>
                    {taxonomy.classes.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-navy-900">Year *</label>
                  <select required value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                    <option value="">Select Year</option>
                    {taxonomy.years.map((y) => <option key={y._id} value={y.name}>{y.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Exam Type (Optional)</label>
                <input type="text" value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })} placeholder="e.g. National Exam, Midterm" className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 p-3">
                  <label className="block text-xs font-semibold text-navy-900">Cover Image *</label>
                  <input type="file" accept="image/*" onChange={(e) => handleUpload(e.target.files[0], "covers", "coverUrl", "cover")} className="mt-2 block w-full text-xs" />
                  {progress.cover > 0 && progress.cover < 100 && <p className="mt-1 text-xs text-royal-600">{progress.cover}%</p>}
                  {form.coverUrl && <img src={form.coverUrl} alt="" className="mt-2 h-16 w-full rounded object-cover" />}
                </div>

                <div className="rounded-xl border border-slate-200 p-3">
                  <label className="block text-xs font-semibold text-navy-900">Exam PDF *</label>
                  <input type="file" accept="application/pdf" onChange={(e) => handleUpload(e.target.files[0], "exams", "examPdfUrl", "exam")} className="mt-2 block w-full text-xs" />
                  {progress.exam > 0 && progress.exam < 100 && <p className="mt-1 text-xs text-royal-600">{progress.exam}%</p>}
                  {form.examPdfUrl && <p className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-700"><Upload className="h-3 w-3" /> Exam Ready</p>}
                </div>

                <div className="rounded-xl border border-slate-200 p-3">
                  <label className="block text-xs font-semibold text-navy-900">Answer Sheet PDF (Optional)</label>
                  <input type="file" accept="application/pdf" onChange={(e) => handleUpload(e.target.files[0], "exams", "answerSheetPdfUrl", "answer")} className="mt-2 block w-full text-xs" />
                  {progress.answer > 0 && progress.answer < 100 && <p className="mt-1 text-xs text-royal-600">{progress.answer}%</p>}
                  {form.answerSheetPdfUrl && (
                    <div className="mt-2 flex items-center justify-between text-xs text-emerald-700">
                      <span>Attached</span>
                      <button type="button" onClick={() => setForm({ ...form, answerSheetPdfUrl: "" })} className="text-red-600 hover:underline">Remove</button>
                    </div>
                  )}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-navy-900">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />
                <Star className="h-4 w-4 text-gold-500" /> Mark as Featured Exam
              </label>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50">
                  {saving ? "Saving..." : editingId ? "Update Exam" : "Save Exam"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}