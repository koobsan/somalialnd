import { useEffect, useState } from "react";
import { Trash2, CheckCircle2, Save } from "lucide-react";
import api, { uploadFile } from "../../services/api";
import { useSite } from "../../context/SiteContext";
import BrandLogo from "../../components/BrandLogo";

export default function BrandingSettings() {
  const { refreshSite } = useSite();
  const [form, setForm] = useState({
    siteName: "SomalilandExam",
    tagline: "Learn • Practice • Achieve",
    logoUrl: "",
    heroTitle: "Your Learning, Your Success.",
    heroDescription: "Find books, past papers and exams to help you prepare for your future.",
    exploreBtnText: "Explore Books",
    exploreBtnLink: "/books",
    examsBtnText: "Past Exams",
    examsBtnLink: "/exams",
    aboutContent: "",
    missionContent: "",
    visionContent: "",
    contactEmail: "",
    contactPhone: "",
    whatsappUrl: "",
    telegramUrl: "",
    copyrightText: "© 2026 SomalilandExam. All rights reserved.",
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/settings").then((res) => setForm((prev) => ({ ...prev, ...res.data }))).catch(() => {});
  }, []);

  const handleLogoUpload = async (file) => {
    if (!file) return;
    setError("");
    try {
      const oldLogo = form.logoUrl;
      const url = await uploadFile(file, "branding");
      const next = { ...form, logoUrl: url };
      setForm(next);
      await api.put("/settings", next);
      if (oldLogo && oldLogo.startsWith("/uploads/")) {
        api.delete("/upload", { data: { fileUrl: oldLogo } }).catch(() => {});
      }
      await refreshSite();
      setNotice("Logo updated across the website.");
    } catch (err) {
      setError(err.response?.data?.error || "Logo upload failed.");
    }
  };

  const handleDeleteLogo = async () => {
    setError("");
    try {
      const oldLogo = form.logoUrl;
      const next = { ...form, logoUrl: "" };
      setForm(next);
      await api.put("/settings", next);
      if (oldLogo && oldLogo.startsWith("/uploads/")) {
        api.delete("/upload", { data: { fileUrl: oldLogo } }).catch(() => {});
      }
      await refreshSite();
      setNotice("Custom logo removed; reverted to default education emblem.");
    } catch {
      setError("Failed to remove logo.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api.put("/settings", form);
      await refreshSite();
      setNotice("Settings saved and published.");
    } catch (err) {
      setError(err.response?.data?.error || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Branding, Hero & About Settings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Changes update the Navbar, Footer, Homepage, and About page immediately.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-royal-500 disabled:opacity-50"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Logo & Website Name */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-navy-900">Logo & Identity</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-surface p-4">
          <BrandLogo siteName={form.siteName} logoUrl={form.logoUrl} />
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800">
              <span>{form.logoUrl ? "Replace Logo" : "Upload Logo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleLogoUpload(e.target.files[0])}
                className="hidden"
              />
            </label>
            {form.logoUrl && (
              <button
                type="button"
                onClick={handleDeleteLogo}
                className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Logo
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Website Name</label>
            <input
              type="text"
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Top Bar Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-navy-900">Homepage Hero</h2>
        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-900">Hero Headline</label>
          <input
            type="text"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-900">Hero Description</label>
          <textarea
            rows={2}
            value={form.heroDescription}
            onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Primary Button Text</label>
            <input type="text" value={form.exploreBtnText} onChange={(e) => setForm({ ...form, exploreBtnText: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Secondary Button Text</label>
            <input type="text" value={form.examsBtnText} onChange={(e) => setForm({ ...form, examsBtnText: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
        </div>
      </div>

      {/* About Page & Contact Details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-navy-900">About Page & Contact Channels</h2>
        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-900">About SomalilandExam</label>
          <textarea rows={3} value={form.aboutContent} onChange={(e) => setForm({ ...form, aboutContent: e.target.value })} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Our Mission</label>
            <textarea rows={3} value={form.missionContent} onChange={(e) => setForm({ ...form, missionContent: e.target.value })} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Our Vision</label>
            <textarea rows={3} value={form.visionContent} onChange={(e) => setForm({ ...form, visionContent: e.target.value })} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Contact Email (Optional)</label>
            <input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Contact Phone (Optional)</label>
            <input type="text" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">WhatsApp URL (Optional)</label>
            <input type="url" value={form.whatsappUrl} onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-navy-900">Telegram URL (Optional)</label>
            <input type="url" value={form.telegramUrl} onChange={(e) => setForm({ ...form, telegramUrl: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-900">Footer Copyright Text</label>
          <input type="text" value={form.copyrightText} onChange={(e) => setForm({ ...form, copyrightText: e.target.value })} className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm" />
        </div>
      </div>
    </form>
  );
}