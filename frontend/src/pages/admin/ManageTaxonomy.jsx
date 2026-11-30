import { useEffect, useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import api from "../../services/api";

export default function ManageTaxonomy() {
  const [taxonomy, setTaxonomy] = useState({ subjects: [], classes: [], years: [] });
  const [inputs, setInputs] = useState({ subject: "", class: "", year: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get("/taxonomy");
      setTaxonomy(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e, type) => {
    e.preventDefault();
    setError("");
    const name = inputs[type].trim();
    if (!name) return;

    try {
      await api.post("/taxonomy", { name, type });
      setInputs((prev) => ({ ...prev, [type]: "" }));
      load();
    } catch (err) {
      setError(err.response?.data?.error || `Could not add ${type}. It may already exist.`);
    }
  };

  const handleDelete = async (id, label) => {
    if (!window.confirm(`Delete "${label}"?`)) return;
    await api.delete(`/taxonomy/${id}`);
    load();
  };

  const sections = [
    { key: "subject", title: "Subjects", items: taxonomy.subjects, placeholder: "e.g. Mathematics" },
    { key: "class", title: "Classes / Grades", items: taxonomy.classes, placeholder: "e.g. Form 4" },
    { key: "year", title: "Years", items: taxonomy.years, placeholder: "e.g. 2026" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Subjects, Classes & Years</h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure dropdown categories used across Books, Exams, and Quizzes.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading categories...</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {sections.map((sec) => (
            <div key={sec.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-navy-900">{sec.title}</h2>

              <form onSubmit={(e) => handleAdd(e, sec.key)} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={inputs[sec.key]}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [sec.key]: e.target.value }))}
                  placeholder={sec.placeholder}
                  className="h-10 flex-1 rounded-xl border border-slate-300 px-3 text-sm focus:border-royal-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-1 rounded-xl bg-royal-600 px-3.5 text-sm font-semibold text-white hover:bg-royal-500"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </form>

              <ul className="mt-4 divide-y divide-slate-100">
                {sec.items.length === 0 ? (
                  <li className="py-4 text-center text-xs text-slate-400">No items added yet.</li>
                ) : (
                  sec.items.map((item) => (
                    <li key={item._id} className="flex items-center justify-between py-2.5 text-sm">
                      <span className="font-medium text-navy-900">{item.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id, item.name)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}