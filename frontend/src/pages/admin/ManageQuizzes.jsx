import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, CheckCircle2, ExternalLink } from "lucide-react";
import api, { uploadFile } from "../../services/api";

const EMPTY_QUIZ = {
  title: "",
  subject: "",
  gradeClass: "",
  description: "",
  googleFormUrl: "",
  thumbnailUrl: "",
  displayMode: "embedded",
  active: true,
};

function isValidGoogleForm(urlStr) {
  try {
    const parsed = new URL(urlStr.trim());
    return (
      (parsed.hostname === "docs.google.com" && parsed.pathname.startsWith("/forms/")) ||
      parsed.hostname === "forms.gle"
    );
  } catch {
    return false;
  }
}

export default function ManageQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [taxonomy, setTaxonomy] = useState({ subjects: [], classes: [] });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_QUIZ);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchQuizzes = async () => {
    const res = await api.get("/quizzes", { params: { includeInactive: "true" } });
    setQuizzes(res.data);
  };

  useEffect(() => {
    api.get("/taxonomy").then((res) => setTaxonomy(res.data)).catch(() => {});
    fetchQuizzes();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_QUIZ);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (quiz) => {
    setEditingId(quiz._id);
    setForm({
      title: quiz.title,
      subject: quiz.subject,
      gradeClass: quiz.gradeClass,
      description: quiz.description || "",
      googleFormUrl: quiz.googleFormUrl,
      thumbnailUrl: quiz.thumbnailUrl || "",
      displayMode: quiz.displayMode || "embedded",
      active: Boolean(quiz.active),
    });
    setError("");
    setModalOpen(true);
  };

  const handleThumbUpload = async (file) => {
    if (!file) return;
    setError("");
    try {
      const url = await uploadFile(file, "thumbnails");
      setForm((prev) => ({ ...prev, thumbnailUrl: url }));
    } catch (err) {
      setError(err.response?.data?.error || "Thumbnail upload failed.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.subject || !form.gradeClass || !form.googleFormUrl.trim()) {
      setError("Title, Subject, Class, and Google Forms URL are required.");
      return;
    }

    if (!isValidGoogleForm(form.googleFormUrl)) {
      setError("Please enter a valid Google Forms link (docs.google.com/forms/... or forms.gle/...).");
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, googleFormUrl: form.googleFormUrl.trim() };
      if (editingId) {
        await api.put(`/quizzes/${editingId}`, payload);
        setNotice("Quiz updated.");
      } else {
        await api.post("/quizzes", payload);
        setNotice("Quiz created.");
      }
      setModalOpen(false);
      fetchQuizzes();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save quiz.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (quiz) => {
    await api.put(`/quizzes/${quiz._id}`, { active: !quiz.active });
    fetchQuizzes();
  };

  const handleDelete = async (quiz) => {
    if (!window.confirm(`Delete quiz "${quiz.title}"?`)) return;
    await api.delete(`/quizzes/${quiz._id}`);
    setNotice("Quiz deleted.");
    fetchQuizzes();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Manage Quizzes</h1>
          <p className="mt-1 text-sm text-slate-600">
            Connect Google Forms quizzes in embedded or external tab mode.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-royal-500"
        >
          <Plus className="h-4 w-4" /> Add Quiz
        </button>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> {notice}</span>
          <button type="button" onClick={() => setNotice("")}><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Quiz</th>
              <th className="px-4 py-3">Subject / Class</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {quizzes.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No quizzes configured yet.</td></tr>
            ) : (
              quizzes.map((quiz) => (
                <tr key={quiz._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">{quiz.title}</p>
                    <a
                      href={quiz.googleFormUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-royal-600 hover:underline"
                    >
                      Form Link <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    {quiz.subject} • {quiz.gradeClass}
                  </td>
                  <td className="px-4 py-3 capitalize">{quiz.displayMode}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(quiz)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        quiz.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {quiz.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(quiz)} className="rounded-lg p-2 text-slate-600 hover:bg-royal-50 hover:text-royal-600">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => handleDelete(quiz)} className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600">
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-navy-900">{editingId ? "Edit Quiz" : "Add New Quiz"}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-500"><X className="h-5 w-5" /></button>
            </div>

            {error && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Quiz Title *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Google Forms URL *</label>
                <input
                  type="url"
                  required
                  value={form.googleFormUrl}
                  onChange={(e) => setForm({ ...form, googleFormUrl: e.target.value })}
                  placeholder="https://docs.google.com/forms/d/e/.../viewform"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-navy-900">Display Mode</label>
                  <select
                    value={form.displayMode}
                    onChange={(e) => setForm({ ...form, displayMode: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="embedded">Embedded (Iframe on page)</option>
                    <option value="external">External Link (New browser tab)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-navy-900">Thumbnail (Optional)</label>
                  <input type="file" accept="image/*" onChange={(e) => handleThumbUpload(e.target.files[0])} className="mt-1.5 block w-full text-xs" />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Description (Optional)</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-navy-900">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />
                Active (visible to students)
              </label>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-royal-500 disabled:opacity-50">
                  {saving ? "Saving..." : editingId ? "Update Quiz" : "Save Quiz"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}