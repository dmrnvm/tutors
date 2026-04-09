"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import AuthForm from "@/components/AuthForm";
import { Role } from "@/types";

type Errors = Partial<Record<"name" | "email" | "password" | "confirmPassword" | "role" | "form", string>>;

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function validate(): Errors {
    const next: Errors = {};
    if (!role) next.role = "Select a role.";
    if (!name.trim()) next.name = "Full name is required.";
    if (!email.trim()) next.email = "Email is required.";
    if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (confirmPassword !== password) next.confirmPassword = "Passwords do not match.";
    return next;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !role) return;

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      }),
    });

    if (!res.ok) {
      const json: { error?: string; field?: keyof Errors } = await res.json();
      setErrors({
        [json.field || "form"]: json.error || "Unable to create account.",
      });
      return;
    }

    router.push("/login?created=1");
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <AuthForm title="Create an account">
        <p className="text-gray-500">I am a...</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className={`px-4 py-3 rounded-md border border-black ${role === "STUDENT" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"}`}
            onClick={() => setRole("STUDENT")}
          >
            Student
          </button>
          <button
            type="button"
            className={`px-4 py-3 rounded-md border border-black ${role === "TUTOR" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"}`}
            onClick={() => setRole("TUTOR")}
          >
            Tutor
          </button>
        </div>
        {errors.role && <p className="text-red-500">{errors.role}</p>}

        {role && (
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1">
              <label>Full Name</label>
              <input
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && <p className="text-red-500">{errors.name}</p>}
            </div>
            <div className="space-y-1">
              <label>Email</label>
              <input
                type="email"
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <p className="text-red-500">{errors.email}</p>}
            </div>
            <div className="space-y-1">
              <label>Password</label>
              <input
                type="password"
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {errors.password && <p className="text-red-500">{errors.password}</p>}
            </div>
            <div className="space-y-1">
              <label>Confirm Password</label>
              <input
                type="password"
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && <p className="text-red-500">{errors.confirmPassword}</p>}
            </div>
            {errors.form && <p className="text-red-500">{errors.form}</p>}
            <button type="submit" className="w-full bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md">
              Create Account
            </button>
            <p className="text-gray-500">
              Already have an account?{" "}
              <Link href="/login" className="underline">
                Log in
              </Link>
            </p>
          </form>
        )}
      </AuthForm>
    </main>
  );
}
