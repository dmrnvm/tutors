"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

import Navbar from "@/components/Navbar";
import TagInput from "@/components/TagInput";
import { AvailabilitySlot } from "@/types";

const LANGUAGE_SUGGESTIONS = ["English", "Russian", "French", "German", "Spanish", "Latvian", "Chinese", "Arabic"];
const SUBJECT_SUGGESTIONS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Economics",
  "Computer Science",
  "English Literature",
  "History",
  "Geography",
];
const GRADE_SUGGESTIONS = ["Grade 1-6 (Primary)", "Grade 7-9 (Middle School)", "Grade 10-12 (High School)", "IB", "A-Level", "AP", "University"];
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type DayDraft = {
  open: boolean;
  startTime: string;
  endTime: string;
  error: string;
};

function minutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

function sortSlots(slots: AvailabilitySlot[]): AvailabilitySlot[] {
  return [...slots].sort((a, b) => (a.dayOfWeek - b.dayOfWeek) || a.startTime.localeCompare(b.startTime));
}

export default function TutorEditPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [bio, setBio] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [gradeLevels, setGradeLevels] = useState<string[]>([]);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [draftByDay, setDraftByDay] = useState<Record<number, DayDraft>>({
    0: { open: false, startTime: "09:00", endTime: "10:00", error: "" },
    1: { open: false, startTime: "09:00", endTime: "10:00", error: "" },
    2: { open: false, startTime: "09:00", endTime: "10:00", error: "" },
    3: { open: false, startTime: "09:00", endTime: "10:00", error: "" },
    4: { open: false, startTime: "09:00", endTime: "10:00", error: "" },
    5: { open: false, startTime: "09:00", endTime: "10:00", error: "" },
    6: { open: false, startTime: "09:00", endTime: "10:00", error: "" },
  });
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/tutor/profile");
      if (!res.ok) return;
      const data: {
        bio: string | null;
        phoneNumber: string | null;
        hourlyRate: number | null;
        languages: string[];
        subjects: string[];
        gradeLevels: string[];
        availability: AvailabilitySlot[];
      } = await res.json();
      setBio(data.bio || "");
      setPhoneNumber(data.phoneNumber || "");
      setHourlyRate(data.hourlyRate?.toString() || "");
      setLanguages(data.languages);
      setSubjects(data.subjects);
      setGradeLevels(data.gradeLevels);
      setAvailability(sortSlots(data.availability));
    }
    load();
  }, []);

  function openAdd(dayOfWeek: number) {
    setDraftByDay((prev) => ({
      ...prev,
      [dayOfWeek]: { ...prev[dayOfWeek], open: true, error: "" },
    }));
  }

  function updateDraft(dayOfWeek: number, patch: Partial<DayDraft>) {
    setDraftByDay((prev) => ({
      ...prev,
      [dayOfWeek]: { ...prev[dayOfWeek], ...patch },
    }));
  }

  function addSlot(dayOfWeek: number) {
    const draft = draftByDay[dayOfWeek];
    const start = minutes(draft.startTime);
    const end = minutes(draft.endTime);

    if (end <= start) {
      updateDraft(dayOfWeek, { error: "End time must be after start time." });
      return;
    }

    const daySlots = availability.filter((slot) => slot.dayOfWeek === dayOfWeek);
    const overlap = daySlots.some((slot) => {
      const slotStart = minutes(slot.startTime);
      const slotEnd = minutes(slot.endTime);
      return start < slotEnd && end > slotStart;
    });

    if (overlap) {
      updateDraft(dayOfWeek, { error: "Time slot overlaps with an existing slot." });
      return;
    }

    setAvailability(sortSlots([...availability, { dayOfWeek, startTime: draft.startTime, endTime: draft.endTime }]));
    updateDraft(dayOfWeek, { open: false, startTime: "09:00", endTime: "10:00", error: "" });
  }

  function removeSlot(dayOfWeek: number, startTime: string, endTime: string) {
    setAvailability((prev) =>
      prev.filter((slot) => !(slot.dayOfWeek === dayOfWeek && slot.startTime === startTime && slot.endTime === endTime)),
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const rate = hourlyRate.trim() ? Number(hourlyRate) : null;
    if (rate !== null && Number.isNaN(rate)) {
      setError("Hourly rate must be a number.");
      return;
    }
    const res = await fetch("/api/tutor/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bio: bio.trim() || null,
        phoneNumber: phoneNumber.trim() || null,
        hourlyRate: rate,
        languages,
        subjects,
        gradeLevels,
        availability,
      }),
    });
    if (!res.ok) {
      const json: { error?: string } = await res.json();
      setError(json.error || "Unable to save profile.");
      return;
    }
    router.push("/dashboard/tutor");
  }

  return (
    <div>
      <Navbar name={session?.user?.name || "User"} />
      <main className="max-w-4xl mx-auto p-4">
        <div className="max-w-xl mx-auto space-y-4">
          <h1 className="text-2xl font-bold">Edit Profile</h1>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <label>Bio</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell students about yourself..."
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>
            <div className="space-y-2">
              <label>Phone Number</label>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="e.g. +371 12345678"
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>
            <div className="space-y-2">
              <label>Hourly Rate</label>
              <input
                type="number"
                min="0"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                placeholder="e.g. 25"
                className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>
            <TagInput label="Languages" placeholder="Type and press Enter" values={languages} onChange={setLanguages} suggestions={LANGUAGE_SUGGESTIONS} />
            <TagInput label="Subjects" placeholder="Type and press Enter" values={subjects} onChange={setSubjects} suggestions={SUBJECT_SUGGESTIONS} />
            <TagInput label="Grade Levels" placeholder="Type and press Enter" values={gradeLevels} onChange={setGradeLevels} suggestions={GRADE_SUGGESTIONS} />
            <div className="space-y-3">
              <h2 className="font-bold">Weekly Availability</h2>
              {DAY_NAMES.map((dayName, dayOfWeek) => {
                const daySlots = availability.filter((slot) => slot.dayOfWeek === dayOfWeek).sort((a, b) => a.startTime.localeCompare(b.startTime));
                const draft = draftByDay[dayOfWeek];

                return (
                  <div key={dayName} className="border border-gray-200 rounded-md p-3 space-y-2">
                    <div className="font-bold">{dayName}</div>
                    <div className="flex flex-wrap gap-2">
                      {daySlots.map((slot) => (
                        <span key={`${slot.dayOfWeek}-${slot.startTime}-${slot.endTime}`} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm inline-flex items-center gap-1">
                          {slot.startTime} - {slot.endTime}
                          <button type="button" onClick={() => removeSlot(dayOfWeek, slot.startTime, slot.endTime)}>
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    {!draft.open ? (
                      <button type="button" className="text-gray-500" onClick={() => openAdd(dayOfWeek)}>
                        + Add time slot
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex gap-2 items-center">
                          <input
                            type="time"
                            value={draft.startTime}
                            onChange={(e) => updateDraft(dayOfWeek, { startTime: e.target.value, error: "" })}
                            className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                          />
                          <input
                            type="time"
                            value={draft.endTime}
                            onChange={(e) => updateDraft(dayOfWeek, { endTime: e.target.value, error: "" })}
                            className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                          />
                          <button type="button" onClick={() => addSlot(dayOfWeek)} className="bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md">
                            Add
                          </button>
                        </div>
                        {draft.error && <p className="text-red-500">{draft.error}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {error && <p className="text-red-500">{error}</p>}
            <button type="submit" className="w-full bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md">
              Save
            </button>
            <Link href="/dashboard/tutor" className="text-gray-500 inline-block">
              Cancel
            </Link>
          </form>
        </div>
      </main>
    </div>
  );
}
