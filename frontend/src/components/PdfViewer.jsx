import { Download, ExternalLink } from "lucide-react";

export default function PdfViewer({ pdfUrl, title, allowDownload = true }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">
          Document: <strong className="text-navy-900">{title}</strong>
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-royal-600 px-4 py-2 text-sm font-semibold text-royal-600 hover:bg-royal-50"
          >
            <ExternalLink className="h-4 w-4" /> Open PDF
          </a>
          {allowDownload && (
            <a
              href={pdfUrl}
              download
              className="inline-flex items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-royal-500"
            >
              <Download className="h-4 w-4" /> Download PDF
            </a>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-inner">
        <iframe
          src={`${pdfUrl}#view=FitH`}
          title={title}
          className="h-[72vh] min-h-[460px] w-full"
        />
      </div>
    </div>
  );
}