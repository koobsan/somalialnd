import { useState } from "react";
import { Mail, Phone, MessageSquare, Send, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../services/api";
import { useSite } from "../context/SiteContext";

export default function ContactPage() {
  const { settings, footerLinks } = useSite();
  const socialLinks = footerLinks.filter((l) => l.category === "social" && l.enabled);

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", text: string }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setStatus({ type: "error", text: "Please fill out all required fields." });
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/contact", {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setStatus({
        type: "success",
        text: "Thank you. Your message has been received and saved for our team.",
      });
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setStatus({
        type: "error",
        text: err.response?.data?.error || "Could not submit your message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const hasDirectContact =
    settings.contactEmail ||
    settings.contactPhone ||
    settings.whatsappUrl ||
    settings.telegramUrl ||
    socialLinks.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-navy-900">Contact Us</h1>
        <p className="mt-1 text-slate-600">
          Have a question, feedback, or resource request? Send a message below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Contact Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
          {status && (
            <div
              role="alert"
              className={`mb-6 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                status.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-navy-900">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-navy-900">
                Subject *
              </label>
              <input
                type="text"
                name="subject"
                required
                value={form.subject}
                onChange={handleChange}
                placeholder="How can we help?"
                className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-royal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-navy-900">
                Message *
              </label>
              <textarea
                name="message"
                rows={5}
                required
                value={form.message}
                onChange={handleChange}
                placeholder="Write your message..."
                className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:border-royal-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-royal-600 px-6 text-sm font-semibold text-white hover:bg-royal-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "Sending..." : "Send Message"}</span>
            </button>
          </form>
        </div>

        {/* Optional Admin-Configured Contact Channels */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900">Direct Channels</h2>
          {!hasDirectContact ? (
            <p className="mt-3 text-sm text-slate-500">
              Use the contact form to reach the {settings.siteName} team directly.
            </p>
          ) : (
            <div className="mt-4 space-y-3 text-sm">
              {settings.contactEmail && (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="flex items-center gap-2.5 text-slate-700 hover:text-royal-600"
                >
                  <Mail className="h-4 w-4 text-royal-600" />
                  <span>{settings.contactEmail}</span>
                </a>
              )}
              {settings.contactPhone && (
                <a
                  href={`tel:${settings.contactPhone}`}
                  className="flex items-center gap-2.5 text-slate-700 hover:text-royal-600"
                >
                  <Phone className="h-4 w-4 text-royal-600" />
                  <span>{settings.contactPhone}</span>
                </a>
              )}
              {settings.whatsappUrl && (
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-slate-700 hover:text-royal-600"
                >
                  <MessageSquare className="h-4 w-4 text-royal-600" />
                  <span>WhatsApp</span>
                </a>
              )}
              {settings.telegramUrl && (
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-slate-700 hover:text-royal-600"
                >
                  <Send className="h-4 w-4 text-royal-600" />
                  <span>Telegram</span>
                </a>
              )}
              {socialLinks.length > 0 && (
                <div className="border-t border-slate-100 pt-3">
                  <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                    Social Links
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {socialLinks.map((link) => (
                      <a
                        key={link._id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-royal-50 hover:text-royal-600"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}