// frontend/src/pages/admin/ContactMessages.jsx
import { useEffect, useState } from "react";
import { MailOpen, Trash2 } from "lucide-react";
import api from "../../services/api";

export default function ContactMessages() {
  const [messages, setMessages] = useState([]);

  const load = async () => {
    const res = await api.get("/contact");
    setMessages(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    await api.patch(`/contact/${id}/read`);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this message?")) return;
    await api.delete(`/contact/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Contact Messages</h1>
        <p className="mt-1 text-sm text-slate-600">Submissions saved from the public Contact page.</p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No contact messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`rounded-2xl border bg-white p-5 shadow-sm ${
                msg.read ? "border-slate-200" : "border-royal-300 ring-1 ring-royal-100"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-navy-900">{msg.subject}</h2>
                    {!msg.read && (
                      <span className="rounded bg-royal-50 px-2 py-0.5 text-xs font-semibold text-royal-600">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    From <strong>{msg.name}</strong> ({msg.email}) •{" "}
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  {!msg.read && (
                    <button
                      type="button"
                      onClick={() => markRead(msg._id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <MailOpen className="h-3.5 w-3.5" /> Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(msg._id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{msg.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}