import Link from "next/link";
import { Nfc } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mb-5 shadow-sm">
        <Nfc className="w-6 h-6" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Card not found</h1>
      <p className="mt-2 text-sm text-slate-500 max-w-sm">
        This TapCard profile doesn&apos;t exist yet or the link may have
        changed.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
        >
          Go Home
        </Link>
        <Link
          href="/login"
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
        >
          Claim This Link
        </Link>
      </div>
    </div>
  );
}
