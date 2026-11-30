export default function BrandLogo({ siteName = "SomalilandExam", logoUrl = "", lightText = false }) {
  return (
    <div className="flex items-center gap-3">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${siteName} logo`}
          className="h-10 w-auto max-w-[160px] rounded object-contain"
        />
      ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-600 text-white shadow-sm ring-2 ring-gold-400/60">
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
            <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z" />
          </svg>
        </div>
      )}
      <span
        className={`text-xl font-bold tracking-tight ${
          lightText ? "text-white" : "text-navy-900"
        }`}
      >
        {siteName}
      </span>
    </div>
  );
}