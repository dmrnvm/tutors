"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

import BookingCard from "@/components/BookingCard";
import DashboardTabs from "@/components/DashboardTabs";
import Navbar from "@/components/Navbar";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type StudentBooking = {
  id: string;
  subject: string;
  notes: string | null;
  status: "CONFIRMED" | "CANCELLED";
  tutorAvailability: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    tutorProfile: {
      phoneNumber: string | null;
      hourlyRate: number | null;
      user: { name: string; email: string };
    };
  };
};

export default function StudentAppointmentsPage() {
  const { data: session } = useSession();
  const [bookings, setBookings] = useState<StudentBooking[]>([]);

  async function load() {
    const res = await fetch("/api/bookings");
    const json: { bookings: StudentBooking[] } = await res.json();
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

  return (
    <div>
      <Navbar name={session?.user?.name || "User"} />
      <main className="max-w-4xl mx-auto p-4 space-y-4">
        <DashboardTabs
          tabs={[
            { label: "Find Tutors", href: "/dashboard/student" },
            { label: "My Appointments", href: "/dashboard/student/appointments" },
          ]}
        />
        <h1 className="text-2xl font-bold">My Appointments</h1>
        {bookings.length === 0 ? (
          <p className="text-gray-500 text-center">
            You haven&apos;t booked any sessions yet.{" "}
            <Link href="/dashboard/student" className="underline">
              Find Tutors
            </Link>
          </p>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                title={booking.tutorAvailability.tutorProfile.user.name}
                subtitle={booking.tutorAvailability.tutorProfile.user.email}
                status={booking.status}
                onCancel={booking.status === "CONFIRMED" ? () => void cancelBooking(booking.id) : undefined}
                lines={[
                  ...(booking.tutorAvailability.tutorProfile.phoneNumber ? [booking.tutorAvailability.tutorProfile.phoneNumber] : []),
                  `${DAYS[booking.tutorAvailability.dayOfWeek]} ${booking.tutorAvailability.startTime}-${booking.tutorAvailability.endTime}`,
                  `Subject: ${booking.subject}`,
                  `Hourly Rate: ${booking.tutorAvailability.tutorProfile.hourlyRate ? `$${booking.tutorAvailability.tutorProfile.hourlyRate}/hr` : "Not set"}`,
                  ...(booking.notes ? [`Notes: ${booking.notes}`] : []),
                ]}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
