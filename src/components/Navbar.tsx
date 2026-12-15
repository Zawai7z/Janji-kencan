"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  CalendarHeart,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  UserCircle2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface NavbarProps {
  user: {
    id: string;
    email?: string;
    name: string;
  } | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setMenuOpen(false);
    router.push("/");
    router.refresh();
    setLoggingOut(false);
  }

  const isInvitePage = pathname?.startsWith("/invite/");

  return (
    <header className="sticky top-0 z-40 border-b border-pink-100/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-lg shadow-md shadow-pink-500/25 transition group-hover:scale-105">
            💌
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Janji<span className="text-pink-600">Kencan</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        {!isInvitePage ? (
          <nav
            className="hidden items-center gap-1.5 md:flex"
            aria-label="Navigasi utama"
          >
            <Link
              href="/"
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                pathname === "/"
                  ? "bg-pink-50 text-pink-700"
                  : "text-slate-600 hover:bg-pink-50/70 hover:text-slate-900"
              }`}
            >
              Beranda
            </Link>
            <Link
              href="/create"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                pathname === "/create"
                  ? "bg-pink-50 text-pink-700"
                  : "text-slate-600 hover:bg-pink-50/70 hover:text-slate-900"
              }`}
            >
              <Sparkles className="h-4 w-4 text-pink-500" />
              Buat Ajakan
            </Link>
            {user ? (
              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  pathname === "/dashboard"
                    ? "bg-pink-50 text-pink-700"
                    : "text-slate-600 hover:bg-pink-50/70 hover:text-slate-900"
                }`}
              >
                <CalendarHeart className="h-4 w-4 text-pink-500" />
                Dashboard
              </Link>
            ) : null}
          </nav>
        ) : null}

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <div className="inline-flex items-center gap-2 rounded-full border border-pink-100 bg-pink-50/70 px-3.5 py-1.5 text-xs font-semibold text-slate-700">
                <UserCircle2 className="h-4 w-4 text-pink-600" />
                <span className="max-w-[140px] truncate">{user.name}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" />
                {loggingOut ? "Keluar..." : "Keluar"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-pink-50 hover:text-pink-700"
              >
                <LogIn className="h-4 w-4" />
                Masuk
              </Link>
              <Link
                href="/create"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:brightness-105"
              >
                <Sparkles className="h-4 w-4" />
                Buat Undangan
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-pink-100 bg-white text-slate-700 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen ? (
        <div className="border-t border-pink-100 bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-pink-50"
            >
              Beranda
            </Link>
            <Link
              href="/create"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-pink-50"
            >
              ✨ Buat Ajakan
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-pink-50"
                >
                  📅 Dashboard Janji
                </Link>
                <div className="my-1 border-t border-pink-100 pt-2">
                  <p className="px-3.5 text-xs font-medium text-slate-500">
                    Masuk sebagai <strong className="text-slate-800">{user.name}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-pink-100 pt-3">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border border-pink-200 py-2.5 text-center text-sm font-semibold text-pink-700"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 py-2.5 text-center text-sm font-bold text-white"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

