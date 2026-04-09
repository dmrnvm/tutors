import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import DashboardTabs from "@/components/DashboardTabs";
import Navbar from "@/components/Navbar";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default async function TutorDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const profile = await prisma.tutorProfile.findUnique({
    where: { userId: session.user.id },
    include: { languages: true, subjects: true, gradeLevels: true, availability: true },
  });

  return (
    <div>
      <Navbar name={session.user.name || "User"} />
      <main className="max-w-4xl mx-auto p-4 space-y-4">
        <DashboardTabs
          tabs={[
            { label: "My Profile", href: "/dashboard/tutor" },
            { label: "Appointments", href: "/dashboard/tutor/appointments" },
          ]}
        />
        <h1 className="text-2xl font-bold">Your Profile</h1>
        {!profile ? (
          <div className="border border-gray-200 p-4 rounded-md space-y-4">
            <p className="text-gray-500">You haven&apos;t set up your profile yet.</p>
            <Link href="/dashboard/tutor/edit" className="inline-block bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md">
              Create Profile
            </Link>
          </div>
        ) : (
          <div className="border border-gray-200 p-4 rounded-md space-y-4">
            <div>
              <h2 className="font-bold">Bio</h2>
              <p>{profile.bio || "No bio set."}</p>
            </div>
            {profile.phoneNumber && <p>Phone: {profile.phoneNumber}</p>}
            <div>
              <h2 className="font-bold">Hourly Rate</h2>
              <p>{profile.hourlyRate ? `$${profile.hourlyRate}/hr` : "Not set"}</p>
            </div>
            <div>
              <h2 className="font-bold">Languages</h2>
              <div className="flex flex-wrap gap-2">
                {profile.languages.map((item) => (
                  <span key={item.id} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
                    {item.language}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-bold">Subjects</h2>
              <div className="flex flex-wrap gap-2">
                {profile.subjects.map((item) => (
                  <span key={item.id} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
                    {item.subject}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-bold">Availability</h2>
              {profile.availability.length === 0 ? (
                <p className="text-gray-500">No availability set.</p>
              ) : (
                <div className="space-y-1">
                  {DAY_NAMES.map((dayName, dayOfWeek) => {
                    const slots = profile.availability
                      .filter((slot) => slot.dayOfWeek === dayOfWeek)
                      .sort((a, b) => a.startTime.localeCompare(b.startTime));
                    if (slots.length === 0) return null;
                    return (
                      <p key={dayName}>
                        {dayName}: {slots.map((slot) => `${slot.startTime}-${slot.endTime}`).join(", ")}
                      </p>
                    );
                  })}
                </div>
              )}
            </div>
            <div>
              <h2 className="font-bold">Grade Levels</h2>
              <div className="flex flex-wrap gap-2">
                {profile.gradeLevels.map((item) => (
                  <span key={item.id} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
                    {item.gradeLevel}
                  </span>
                ))}
              </div>
            </div>
            <Link href="/dashboard/tutor/edit" className="inline-block bg-black text-white hover:bg-gray-800 px-3 py-2 rounded-md">
              Edit Profile
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
