"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";

import BookingCard from "@/components/BookingCard";
import DashboardTabs from "@/components/DashboardTabs";
import Navbar from "@/components/Navbar";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type TutorBooking = {
  id: string;
  subject: string;
  notes: string | null;
  status: "CONFIRMED" | "CANCELLED";
  studentProfile: {
    phoneNumber: string | null;
    gradeLevel: string | null;
    school: string | null;
    user: { name: string; email: string };
  };
  tutorAvailability: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  };
};

export default function TutorAppointmentsPage() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState<TutorBooking[]>([]);

  async function load() {
    const res = await fetch("/api/bookings");
    const json: { bookings: TutorBooking[] } = await res.json();
    setBookings(json.bookings);
  }

  useEffect(() => {
    void load();
  }, []);

  async function cancelBooking(id: string) {
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    void load();
  }

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === "CONFIRMED").length;
    const cancelled = bookings.filter((b) => b.status === "CANCELLED").length;
    return { confirmed, cancelled };
  }, [bookings]);

  return (
    <div>
      <Navbar name={session?.user?.name || "User"} />
      <main className="max-w-4xl mx-auto p-4 space-y-4">
        <DashboardTabs
          tabs={[
            { label: "My Profile", href: "/dashboard/tutor" },
            { label: "Appointments", href: "/dashboard/tutor/appointments" },
          ]}
        />
        <h1 className="text-2xl font-bold">Your Appointments</h1>
        <div className="flex gap-8">
          <div>
            <p className="text-3xl font-bold">{stats.confirmed}</p>
            <p className="text-gray-500">Total Appointments</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{stats.confirmed}</p>
            <p className="text-gray-500">This Week</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{stats.cancelled}</p>
            <p className="text-gray-500">Cancelled</p>
          </div>
        </div>
        {bookings.length === 0 ? (
          <p className="text-gray-500 text-center">No appointments yet. Students will be able to book your available time slots.</p>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                title={booking.studentProfile.user.name}
                subtitle={booking.studentProfile.user.email}
                status={booking.status}
                cancelLabel="Cancel Appointment"
                onCancel={booking.status === "CONFIRMED" ? () => void cancelBooking(booking.id) : undefined}
                lines={[
                  ...(booking.studentProfile.phoneNumber ? [booking.studentProfile.phoneNumber] : []),
                  ...(booking.studentProfile.gradeLevel ? [booking.studentProfile.gradeLevel] : []),
                  ...(booking.studentProfile.school ? [booking.studentProfile.school] : []),
                  `${DAYS[booking.tutorAvailability.dayOfWeek]} ${booking.tutorAvailability.startTime}-${booking.tutorAvailability.endTime}`,
                  `Subject: ${booking.subject}`,
                  ...(booking.notes ? [`Student notes: ${booking.notes}`] : []),
                ]}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
