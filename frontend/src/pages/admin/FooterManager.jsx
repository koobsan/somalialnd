// frontend/src/pages/admin/FooterManager.jsx
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api from "../../services/api";
import { useSite } from "../../context/SiteContext";

export default function FooterManager() {
  const { refreshSite } = useSite();
  const [links, setLinks] = useState([]);
  const [form, setForm] = useState({
    label: "",
    url: "",
    category: "quick",
    order: 0,
    enabled: true,
  });

  const load = async () => {
    const res = await api.get("/footer-links", { params: { all: "true" } });
    setLinks(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.label.trim() || !form.url.trim()) return;
    await api.post("/footer-links", {
      ...form,
      label: form.label.trim(),
      url: form.url.trim(),
      order: Number(form.order) || 0,
    });
    setForm({ label: "", url: "", category: form.category, order: 0, enabled: true });
    await load();
    await refreshSite();
  };

  const toggleEnabled = async (item) => {
    await api.put(`/footer-links/${item._id}`, { enabled: !item.enabled });
    await load();
    await refreshSite();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this footer link?")) return;
    await api.delete(`/footer-links/${id}`);
    await load();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Footer & Social Links</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage Quick Links, Useful Links, and Social Media links dynamically.
        </p>
      </div>

      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="text"
          required
          value={form.label}
          onChange={(e) => setForm({ ...form, label: e.target.value })}
          placeholder="Label (e.g. YouTube)"
          className="h-11 rounded-xl border border-slate-300 px-3 text-sm"
        />
        <input
          type="text"
          required
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
          placeholder="/books or https://..."
          className="h-11 rounded-xl border border-slate-300 px-3 text-sm"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="quick">Quick Links</option>
          <option value="useful">Useful Links</option>
          <option value="social">Social Media</option>
        </select>
        <input
          type="number"
          value={form.order}
          onChange={(e) => setForm({ ...form, order: e.target.value })}
          placeholder="Order"
          className="h-11 rounded-xl border border-slate-300 px-3 text-sm"
        />
        <button type="submit" className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-royal-600 px-4 text-sm font-semibold text-white hover:bg-royal-500">
          <Plus className="h-4 w-4" /> Add Link
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Label</th>
              <th className="px-4 py-3">URL</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {links.map((item) => (
              <tr key={item._id}>
                <td className="px-4 py-3 font-semibold text-navy-900">{item.label}</td>
                <td className="px-4 py-3 text-slate-600">{item.url}</td>
                <td className="px-4 py-3 capitalize">{item.category}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleEnabled(item)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      item.enabled ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.enabled ? "Enabled" : "Disabled"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => handleDelete(item._id)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}