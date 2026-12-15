import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Daftar akun gratis di JanjiKencan untuk menyimpan dan memantau riwayat undangan kencanmu.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-slate-400">Memuat halaman pendaftaran...</div>}>
      <AuthForm mode="register" />
    </Suspense>
  );
}

