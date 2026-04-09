"use client";

import { useState } from "react";

import { AvailabilitySlot } from "@/types";

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type Props = {
  slots: AvailabilitySlot[];
  subjects: string[];
  canBook: boolean;
  onBooked: () => void;
};

export default function AvailabilitySchedule({ slots, subjects, canBook, onBooked }: Props) {
  const [selected, setSelected] = useState<AvailabilitySlot | null>(null);
  const [subject, setSubject] = useState(subjects[0] || "");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function confirmBooking() {
    if (!selected?.id) return;
    setError("");
    setLoading(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tutorAvailabilityId: selected.id,
        subject,
        notes: notes.trim() || undefined,
      }),
    });
    setLoading(false);

    if (!res.ok) {
      const json: { error?: string } = await res.json();
      setError(json.error || "Unable to create booking.");
      return;
    }

    setMessage("Booking confirmed!");
    setSelected(null);
    onBooked();
  }

  return (
    <div className="space-y-3">
      {message && <p>{message}</p>}
      {DAY_NAMES.map((dayName, dayOfWeek) => {
        const daySlots = slots
          .filter((slot) => slot.dayOfWeek === dayOfWeek)
          .sort((a, b) => a.startTime.localeCompare(b.startTime));
        if (daySlots.length === 0) return null;

        return (
          <div key={dayName} className="space-y-2">
            <p className="font-bold">{dayName}</p>
            <div className="flex flex-wrap gap-2">
              {daySlots.map((slot) => {
                const key = `${slot.id}-${slot.startTime}-${slot.endTime}`;
                if (slot.bookedByCurrentUser) {
                  return (
                    <span key={key} className="bg-black text-white px-3 py-1 rounded-md text-sm">
                      {slot.startTime}-{slot.endTime} - Your Booking
                    </span>
                  );
                }
                if (slot.isBooked) {
                  return (
                    <span key={key} className="bg-gray-200 text-gray-400 px-3 py-1 rounded-md text-sm cursor-not-allowed">
                      {slot.startTime}-{slot.endTime} - Booked
                    </span>
                  );
                }
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!canBook}
                    onClick={() => {
                      setSelected(slot);
                      setSubject(subjects[0] || "");
                      setNotes("");
                      setError("");
                    }}
                    className="bg-white border border-black text-black hover:bg-gray-100 px-3 py-1 rounded-md text-sm disabled:cursor-not-allowed"
                  >
                    {slot.startTime}-{slot.endTime}
                  </button>
                );
              })}
            </div>
            {selected?.dayOfWeek === dayOfWeek && (
              <div className="border border-gray-200 rounded-md p-4 space-y-3">
                <p className="font-bold">
                  {dayName} {selected.startTime}-{selected.endTime}
                </p>
                <div className="space-y-1">
                  <label>Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                  >
                    {subjects.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label>Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any specific topics or requests? (optional)"
                    className="w-full border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
                {error && <p className="text-red-500">{error}</p>}
                <button
                  type="button"
                  onClick={() => void confirmBooking()}
                  disabled={loading}
                  className="w-full bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md"
                >
                  Confirm Booking
                </button>
                <button type="button" onClick={() => setSelected(null)} className="text-gray-500">
                  Cancel
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
