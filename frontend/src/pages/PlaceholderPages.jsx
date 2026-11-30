import { Link } from "react-router-dom";

export function StubPage({ title }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-navy-900">{title}</h1>
      <p className="mt-2 text-slate-600">Module ready to connect or expand.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white">
        Return Home
      </Link>
    </div>
  );
}