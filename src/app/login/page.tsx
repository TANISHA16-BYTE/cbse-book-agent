import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Sign in | Book Agent",
  description: "Sign in or create your Book Agent student account.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f2ea] flex items-center justify-center text-sm text-[#765e68]">Loading sign in...</div>}>
      <LoginForm />
    </Suspense>
  );
}
