"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Lock, Mail, Sparkles, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { readGuestClaims } from "@/lib/guest-claims";

interface AuthFormProps {
  mode: "login" | "register";
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau password belum cocok. Coba periksa lagi ya!";
  }
  if (lower.includes("email not confirmed")) {
    return "Email kamu belum dikonfirmasi. Cek kotak masuk / spam emailmu dulu ya.";
  }
  if (lower.includes("user already registered")) {
    return "Email ini sudah terdaftar. Yuk langsung masuk di halaman Login!";
  }
  if (lower.includes("password should be at least")) {
    return "Password minimal 6 karakter ya biar akunmu aman.";
  }
  if (lower.includes("provider is not enabled")) {
    return "Login dengan Google belum diaktifkan di proyek Supabase ini. Gunakan Email & Password dulu ya!";
  }
  return message;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const callbackError = searchParams.get("error");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    callbackError === "auth_callback_failed"
      ? "Sesi autentikasi gagal diverifikasi. Silakan coba masuk lagi."
      : null
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [pendingGuestCount, setPendingGuestCount] = useState(0);

  useEffect(() => {
    setPendingGuestCount(readGuestClaims().length);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (mode === "register" && !fullName.trim()) {
      setErrorMsg("Isi nama panggilanmu dulu ya 😊");
      return;
    }

    if (!email.trim() || !password) {
      setErrorMsg("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(translateAuthError(error.message));
          return;
        }
        router.push(
          nextPath.startsWith("/") && !nextPath.startsWith("//")
            ? nextPath
            : "/dashboard"
        );
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim().slice(0, 60),
            },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          },
        });

        if (error) {
          setErrorMsg(translateAuthError(error.message));
          return;
        }

        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setSuccessMsg(
            "Akun berhasil dibuat! Cek emailmu untuk konfirmasi, lalu kamu bisa langsung masuk ke Dashboard."
          );
        }
      }
    } catch {
      setErrorMsg("Terjadi gangguan jaringan. Coba lagi sebentar ya.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const safeNext =
        nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/dashboard";

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
        },
      });
      if (error) {
        setErrorMsg(translateAuthError(error.message));
        setGoogleLoading(false);
      }
    } catch {
      setErrorMsg("Gagal memulai login dengan Google.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-[30px] border border-pink-100 bg-white/95 p-7 shadow-[0_24px_60px_-24px_rgba(225,29,100,0.22)] backdrop-blur-md sm:p-8">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-xl shadow-md shadow-pink-500/25">
            💌
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {mode === "login" ? "Selamat Datang Kembali" : "Buat Akun Gratis"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {mode === "login"
              ? "Masuk untuk memantau status undangan & balasan dari doi."
              : "Simpan semua riwayat janji kencanmu secara privat di Dashboard."}
          </p>
        </div>

        {pendingGuestCount > 0 ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-pink-200 bg-pink-50/80 p-3.5 text-xs text-pink-900">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-pink-600" />
            <p>
              Ada <strong>{pendingGuestCount} undangan tamu</strong> di browser
              ini! Setelah kamu {mode === "login" ? "masuk" : "mendaftar"},
              undangan tersebut otomatis tersimpan ke Dashboard-mu.
            </p>
          </div>
        ) : null}

        {errorMsg ? (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
          >
            {errorMsg}
          </div>
        ) : null}

        {successMsg ? (
          <div
            role="status"
            className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
          >
            {successMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "register" ? (
            <div>
              <label
                htmlFor="fullName"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Nama Panggilan
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="fullName"
                  type="text"
                  required
                  maxLength={60}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="misal: Zawai"
                  className="w-full rounded-2xl border border-pink-100 bg-pink-50/30 py-3 pr-4 pl-10 text-sm text-slate-900 transition outline-none focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
                />
              </div>
            </div>
          ) : null}

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-bold text-slate-700"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kamu@email.com"
                className="w-full rounded-2xl border border-pink-100 bg-pink-50/30 py-3 pr-4 pl-10 text-sm text-slate-900 transition outline-none focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-bold text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type="password"
                required
                minLength={6}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-2xl border border-pink-100 bg-pink-50/30 py-3 pr-4 pl-10 text-sm text-slate-900 transition outline-none focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-pink-500/25 transition hover:brightness-105 disabled:opacity-60"
          >
            {loading
              ? mode === "login"
                ? "Sedang masuk..."
                : "Mendaftarkan akun..."
              : mode === "login"
                ? "Masuk ke Dashboard"
                : "Daftar Sekarang"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-pink-100" />
          <span>atau</span>
          <div className="h-px flex-1 bg-pink-100" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-pink-200 hover:bg-pink-50/40 disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5.04c1.9 0 3.53.66 4.84 1.9l3.6-3.6C18.23 1.24 15.39 0 12 0 7.31 0 3.25 2.69 1.27 6.62l4.22 3.27C6.49 6.95 9.02 5.04 12 5.04z"
            />
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-2 3.72-4.94 3.72-8.69z"
            />
            <path
              fill="#FBBC05"
              d="M5.49 14.11a7.2 7.2 0 0 1 0-4.22L1.27 6.62a11.98 11.98 0 0 0 0 10.76l4.22-3.27z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-2.98 0-5.51-1.91-6.51-4.85l-4.22 3.27C3.25 21.31 7.31 24 12 24z"
            />
          </svg>
          {googleLoading ? "Menghubungkan Google..." : "Lanjutkan dengan Google"}
        </button>

        <p className="mt-6 text-center text-xs text-slate-500">
          {mode === "login" ? (
            <>
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-bold text-pink-600 hover:underline"
              >
                Daftar gratis
              </Link>
            </>
          ) : (
            <>
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="font-bold text-pink-600 hover:underline"
              >
                Masuk di sini
              </Link>
            </>
          )}
        </p>

        <div className="mt-4 border-t border-pink-100 pt-4 text-center">
          <Link
            href="/create"
            className="text-xs font-semibold text-slate-500 transition hover:text-pink-600"
          >
            Mau coba langsung tanpa login? Buat sebagai Tamu →
          </Link>
        </div>
      </div>
    </div>
  );
}

