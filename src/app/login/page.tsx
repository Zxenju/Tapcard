import Link from "next/link";
import { Nfc } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { getSupabaseEnv } from "@/lib/supabase/env";

export default function LoginPage() {
  const { isConfigured } = getSupabaseEnv();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Nfc className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              TapCard
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <AuthForm supabaseConfigured={isConfigured} />
      </main>
    </div>
  );
}
