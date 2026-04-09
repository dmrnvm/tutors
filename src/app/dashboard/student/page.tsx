"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import DashboardTabs from "@/components/DashboardTabs";
import FilterSidebar from "@/components/FilterSidebar";
import Navbar from "@/components/Navbar";
import TutorCard from "@/components/TutorCard";
import { StudentProfileDTO, TutorProfileDTO } from "@/types";

type Filters = { subject: string; language: string; gradeLevel: string; maxRate: string };
type Options = { subjects: string[]; languages: string[]; gradeLevels: string[] };

export default function StudentDashboardPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [profile, setProfile] = useState<StudentProfileDTO | null>(null);
  const [options, setOptions] = useState<Options>({ subjects: [], languages: [], gradeLevels: [] });
  const [filters, setFilters] = useState<Filters>({ subject: "", language: "", gradeLevel: "", maxRate: "" });
  const [tutors, setTutors] = useState<TutorProfileDTO[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/student/profile")
      .then((r) => r.json())
      .then((data: StudentProfileDTO) => {
        setProfile(data);
        if (!data.phoneNumber || !data.gradeLevel) {
          router.push("/dashboard/student/profile/edit");
        }
      });
  }, [router]);

  useEffect(() => {
    fetch("/api/filters")
      .then((r) => r.json())
      .then((data: Options) => setOptions(data));
  }, []);

  useEffect(() => {
    applyFilters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchTutors(append: boolean) {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.subject) params.set("subject", filters.subject);
    if (filters.language) params.set("language", filters.language);
    if (filters.gradeLevel) params.set("gradeLevel", filters.gradeLevel);
    if (filters.maxRate) params.set("maxRate", filters.maxRate);
    if (append && cursor) params.set("cursor", cursor);

    const res = await fetch(`/api/tutors?${params.toString()}`);
    const data: { tutors: TutorProfileDTO[]; nextCursor: string | null } = await res.json();
    setTutors((prev) => (append ? [...prev, ...data.tutors] : data.tutors));
    setCursor(data.nextCursor);
    setLoading(false);
  }

  function applyFilters() {
    void fetchTutors(false);
  }

  function clearFilters() {
    setFilters({ subject: "", language: "", gradeLevel: "", maxRate: "" });
    setTimeout(() => {
      void fetchTutors(false);
    }, 0);
  }

  return (
    <div>
      <Navbar name={session?.user?.name || "User"} />
      <main className="max-w-4xl mx-auto p-4">
        <div className="space-y-4">
          <DashboardTabs
            tabs={[
              { label: "Find Tutors", href: "/dashboard/student" },
              { label: "My Appointments", href: "/dashboard/student/appointments" },
            ]}
          />
          <div className="border border-gray-200 p-3 rounded-md text-sm">
            <span>{session?.user?.name || "Student"}</span>
            <span className="text-gray-500"> | {session?.user?.email || ""}</span>
            <span className="text-gray-500"> | {profile?.phoneNumber || "No phone"}</span>
            <span className="text-gray-500"> | {profile?.gradeLevel || "No grade level"}</span>
            <span className="text-gray-500"> | {profile?.school || "No school"}</span>
            <Link href="/dashboard/student/profile/edit" className="ml-2 underline text-gray-500">
              Edit Profile
            </Link>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-[260px_1fr] mt-4">
          <FilterSidebar filters={filters} setFilters={setFilters} options={options} onApply={applyFilters} onClear={clearFilters} />
          <section className="space-y-4">
            <h1 className="text-2xl font-bold">Available Tutors</h1>
            {tutors.length === 0 && !loading && <p className="text-gray-500 text-center">No tutors found matching your criteria.</p>}
            <div>
              {tutors.map((tutor) => (
                <TutorCard key={tutor.id} tutor={tutor} />
              ))}
            </div>
            {cursor && (
              <button
                type="button"
                className="bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md"
                onClick={() => void fetchTutors(true)}
                disabled={loading}
              >
                Load More
              </button>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
