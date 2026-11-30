import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Star, Search, X, Upload, CheckCircle2 } from "lucide-react";
import api, { uploadFile } from "../../services/api";

const EMPTY_FORM = {
  title: "",
  subject: "",
  gradeClass: "",
  year: "",
  author: "",
  description: "",
  coverUrl: "",
  pdfUrl: "",
  allowDownload: true,
  featured: false,
};

export default function ManageBooks() {
  const [books, setBooks] = useState([]);
  const [taxonomy, setTaxonomy] = useState({ subjects: [], classes: [], years: [] });
  const [filterQ, setFilterQ] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [filterYear, setFilterYear] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [coverProgress, setCoverProgress] = useState(0);
  const [pdfProgress, setPdfProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchBooks = async () => {
    const res = await api.get("/books", {
      params: { q: filterQ, subject: filterSubject, gradeClass: filterClass, year: filterYear, limit: 50 },
    });
    setBooks(res.data.items);
  };

  useEffect(() => {
    api.get("/taxonomy").then((res) => setTaxonomy(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [filterQ, filterSubject, filterClass, filterYear]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setCoverProgress(0);
    setPdfProgress(0);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (book) => {
    setEditingId(book._id);
    setForm({
      title: book.title,
      subject: book.subject,
      gradeClass: book.gradeClass,
      year: book.year,
      author: book.author || "",
      description: book.description || "",
      coverUrl: book.coverUrl,
      pdfUrl: book.pdfUrl,
      allowDownload: book.allowDownload ?? true,
      featured: Boolean(book.featured),
    });
    setCoverProgress(0);
    setPdfProgress(0);
    setError("");
    setModalOpen(true);
  };

  const handleFileUpload = async (file, folder, field, setProgress) => {
    if (!file) return;
    setError("");
    setProgress(1);
    try {
      const oldUrl = form[field];
      const url = await uploadFile(file, folder, setProgress);
      setForm((prev) => ({ ...prev, [field]: url }));
      if (oldUrl && oldUrl.startsWith("/uploads/")) {
        api.delete("/upload", { data: { fileUrl: oldUrl } }).catch(() => {});
      }
    } catch (err) {
      setError(err.response?.data?.error || "File upload failed.");
      setProgress(0);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim() || !form.subject || !form.gradeClass || !form.year || !form.coverUrl || !form.pdfUrl) {
      setError("Title, Subject, Class, Year, Cover Image, and Book PDF are all required.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/books/${editingId}`, form);
        setNotice("Book updated successfully.");
      } else {
        await api.post("/books", form);
        setNotice("New book added successfully.");
      }
      setModalOpen(false);
      fetchBooks();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save book.");
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (book) => {
    await api.put(`/books/${book._id}`, { featured: !book.featured });
    fetchBooks();
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Are you sure you want to delete "${book.title}"? This action cannot be undone.`)) {
      return;
    }
    await api.delete(`/books/${book._id}`);
    if (book.coverUrl) api.delete("/upload", { data: { fileUrl: book.coverUrl } }).catch(() => {});
    if (book.pdfUrl) api.delete("/upload", { data: { fileUrl: book.pdfUrl } }).catch(() => {});
    setNotice("Book deleted.");
    fetchBooks();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Manage Books</h1>
          <p className="mt-1 text-sm text-slate-600">Upload, edit, feature, or remove PDF textbooks.</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-royal-500"
        >
          <Plus className="h-4 w-4" /> Add New Book
        </button>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {notice}
          </span>
          <button type="button" onClick={() => setNotice("")}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Admin Search & Filter */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filterQ}
            onChange={(e) => setFilterQ(e.target.value)}
            placeholder="Search books..."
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

      {/* Books Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Book</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {books.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">No books found.</td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={book.coverUrl} alt="" className="h-12 w-9 rounded object-cover" />
                      <div>
                        <p className="font-semibold text-navy-900">{book.title}</p>
                        {book.author && <p className="text-xs text-slate-500">{book.author}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{book.subject}</td>
                  <td className="px-4 py-3">{book.gradeClass}</td>
                  <td className="px-4 py-3">{book.year}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(book)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        book.featured ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" /> {book.featured ? "Featured" : "Standard"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(book)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-royal-50 hover:text-royal-600"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(book)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-navy-900">
                {editingId ? "Edit Book" : "Add New Book"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Book Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-navy-900">Subject *</label>
                  <select
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="">Select Subject</option>
                    {taxonomy.subjects.map((s) => <option key={s._id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-navy-900">Class / Grade *</label>
                  <select
                    required
                    value={form.gradeClass}
                    onChange={(e) => setForm({ ...form, gradeClass: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="">Select Class</option>
                    {taxonomy.classes.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-navy-900">Year *</label>
                  <select
                    required
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="">Select Year</option>
                    {taxonomy.years.map((y) => <option key={y._id} value={y.name}>{y.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Author (Optional)</label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">Description (Optional)</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
              </div>

              {/* Cover Upload */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3.5">
                  <label className="block text-sm font-semibold text-navy-900">Cover Image *</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files[0], "covers", "coverUrl", setCoverProgress)}
                    className="mt-2 block w-full text-xs text-slate-600"
                  />
                  {coverProgress > 0 && coverProgress < 100 && (
                    <p className="mt-1 text-xs text-royal-600">Uploading cover: {coverProgress}%</p>
                  )}
                  {form.coverUrl && (
                    <img src={form.coverUrl} alt="Preview" className="mt-2 h-24 w-18 rounded object-cover" />
                  )}
                </div>

                {/* PDF Upload */}
                <div className="rounded-xl border border-slate-200 p-3.5">
                  <label className="block text-sm font-semibold text-navy-900">Book PDF File *</label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => handleFileUpload(e.target.files[0], "books", "pdfUrl", setPdfProgress)}
                    className="mt-2 block w-full text-xs text-slate-600"
                  />
                  {pdfProgress > 0 && pdfProgress < 100 && (
                    <p className="mt-1 text-xs text-royal-600">Uploading PDF: {pdfProgress}%</p>
                  )}
                  {form.pdfUrl && (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <Upload className="h-3.5 w-3.5" /> PDF Ready
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-navy-900">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Mark as Featured Book
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-medium text-navy-900">
                  <input
                    type="checkbox"
                    checked={form.allowDownload}
                    onChange={(e) => setForm({ ...form, allowDownload: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Allow PDF Download
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-royal-500 disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Update Book" : "Save Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}