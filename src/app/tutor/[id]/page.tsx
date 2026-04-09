"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import AvailabilitySchedule from "@/components/AvailabilitySchedule";
import { StudentProfileDTO, TutorProfileDTO } from "@/types";

export default function TutorPublicPage({ params }: { params: { id: string } }) {
  const [tutor, setTutor] = useState<TutorProfileDTO | null>(null);
  const [profile, setProfile] = useState<StudentProfileDTO | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/tutors/${params.id}`);
    if (!res.ok) return;
    const data: TutorProfileDTO = await res.json();
    setTutor(data);
  }, [params.id]);

  useEffect(() => {
    void load();
    fetch("/api/student/profile")
      .then((r) => r.json())
      .then((data: StudentProfileDTO) => setProfile(data));
  }, [load]);

  if (!tutor) return <main className="max-w-4xl mx-auto p-4">Loading...</main>;
  const canBook = Boolean(profile?.phoneNumber && profile?.gradeLevel);

  return (
    <main className="max-w-4xl mx-auto p-4 space-y-4">
      <Link href="/dashboard/student" className="text-gray-500">
        Back to Feed
      </Link>
      <h1 className="text-3xl font-bold">{tutor.userName}</h1>
      <p className="text-gray-600">{tutor.userEmail}</p>
      {tutor.phoneNumber && <p className="text-gray-600">{tutor.phoneNumber}</p>}
      <p>{tutor.bio || "No bio provided."}</p>
      <p className="text-gray-500">{tutor.hourlyRate ? `$${tutor.hourlyRate}/hr` : "Rate not set"}</p>
      <div className="flex flex-wrap gap-2">
        {tutor.languages.map((item) => (
          <span key={item} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
            {item}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {tutor.subjects.map((item) => (
          <span key={item} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
            {item}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {tutor.gradeLevels.map((item) => (
          <span key={item} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
            {item}
          </span>
        ))}
      </div>
      <div className="space-y-3">
        <h2 className="font-bold">Book a Session</h2>
        {!canBook && (
          <p className="text-gray-500">
            Please complete your profile before booking.{" "}
            <Link href="/dashboard/student/profile/edit" className="underline">
              Complete profile
            </Link>
          </p>
        )}
        <AvailabilitySchedule slots={tutor.availability} subjects={tutor.subjects} canBook={canBook} onBooked={load} />
      </div>
    </main>
  );
}
