"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/components/Navbar";
import { useSession } from "next-auth/react";

const OPTIONS = ["Grade 1-6 (Primary)", "Grade 7-9 (Middle School)", "Grade 10-12 (High School)", "IB", "A-Level", "AP", "University"];

export default function StudentProfileEditPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [gradeLevel, setGradeLevel] = useState(OPTIONS[0]);
  const [school, setSchool] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/student/profile")
      .then((r) => r.json())
      .then((data: { phoneNumber: string | null; gradeLevel: string | null; school: string | null }) => {
        setPhoneNumber(data.phoneNumber || "");
        setGradeLevel(data.gradeLevel || OPTIONS[0]);
        setSchool(data.school || "");
      });
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/student/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phoneNumber: phoneNumber.trim() || null,
        gradeLevel: gradeLevel || null,
        school: school.trim() || null,
      }),
    });
    if (!res.ok) {
      const json: { error?: string } = await res.json();
      setError(json.error || "Unable to save profile.");
      return;
    }
    router.push("/dashboard/student");
  }

  return (
    <div>
      <Navbar name={session?.user?.name || "User"} />
      <main className="max-w-4xl mx-auto p-4">
        <div className="max-w-xl mx-auto space-y-4">
          <h1 className="text-2xl font-bold">Complete Your Profile</h1>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1">
              <label>Phone Number</label>
              <input
                type="text"
                placeholder="e.g. +371 12345678"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>
            <div className="space-y-1">
              <label>Grade Level</label>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              >
                {OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label>School</label>
              <input
                type="text"
                placeholder="e.g. Riga State Gymnasium"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>
            {error && <p className="text-red-500">{error}</p>}
            <button type="submit" className="w-full bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md">
              Save
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
