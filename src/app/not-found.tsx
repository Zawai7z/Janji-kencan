import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <div className="rounded-[30px] border border-pink-100 bg-white/95 p-8 shadow-lg">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-2xl">
          💔
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Undangan Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Link undangan kencan ini mungkin salah ketik atau sudah dihapus oleh
          pembuatnya.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/create"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-5 py-3 text-sm font-bold text-white shadow-md"
          >
            <Sparkles className="h-4 w-4" />
            Buat Undangan Baru
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-pink-200 bg-white px-5 py-3 text-sm font-bold text-pink-700"
          >
            Ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

