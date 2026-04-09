"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }

    const sessionRes = await fetch("/api/auth/session");
    const sessionJson: { user?: { role?: "TUTOR" | "STUDENT" } } = await sessionRes.json();
    const role = sessionJson.user?.role;
    if (role === "TUTOR") {
      router.push("/dashboard/tutor");
      return;
    }

    const profileRes = await fetch("/api/student/profile");
    const profileJson: { phoneNumber: string | null; gradeLevel: string | null } = await profileRes.json();
    if (!profileJson.phoneNumber || !profileJson.gradeLevel) {
      router.push("/dashboard/student/profile/edit");
      return;
    }
    router.push("/dashboard/student");
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <AuthForm title="Log in">
        <form className="space-y-4" onSubmit={onSubmit}>
          {params.get("created") === "1" && (
            <p className="text-gray-700 border border-gray-300 rounded-md px-3 py-2">Account created successfully. Please log in.</p>
          )}
          <div className="space-y-2">
            <label>Email</label>
            <input
              type="email"
              className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label>Password</label>
            <input
              type="password"
              className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-red-500">{error}</p>}
          <button type="submit" className="w-full bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md">
            Log In
          </button>
          <p className="text-gray-500">
            Don&apos;t have an account?{" "}
            <Link className="underline" href="/signup">
              Sign up
            </Link>
          </p>
        </form>
      </AuthForm>
    </main>
  );
}
