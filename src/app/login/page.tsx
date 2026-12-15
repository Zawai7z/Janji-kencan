import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun JanjiKencan untuk mengelola daftar janji kencanmu.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-slate-400">Memuat halaman masuk...</div>}>
      <AuthForm mode="login" />
    </Suspense>
  );
}

