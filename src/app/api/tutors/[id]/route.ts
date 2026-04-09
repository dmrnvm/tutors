import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { BookingStatus, Role } from "@prisma/client";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const currentUserId = session?.user?.id;
  let studentProfileId: string | null = null;
  if (session?.user?.role === Role.STUDENT && currentUserId) {
    const sp = await prisma.studentProfile.findUnique({ where: { userId: currentUserId } });
    studentProfileId = sp?.id || null;
  }

  const profile = await prisma.tutorProfile.findUnique({
    where: { id: params.id },
    include: { user: true, languages: true, subjects: true, gradeLevels: true, availability: { include: { bookings: true } } },
  });

  if (!profile) return NextResponse.json({ error: "Tutor not found." }, { status: 404 });

  return NextResponse.json({
    id: profile.id,
    userName: profile.user.name,
    userEmail: profile.user.email,
    bio: profile.bio,
    phoneNumber: profile.phoneNumber,
    hourlyRate: profile.hourlyRate,
    languages: profile.languages.map((x) => x.language),
    subjects: profile.subjects.map((x) => x.subject),
    gradeLevels: profile.gradeLevels.map((x) => x.gradeLevel),
    availability: profile.availability
      .map((slot) => {
        const confirmed = slot.bookings.find((b) => b.status === BookingStatus.CONFIRMED);
        return {
          id: slot.id,
          dayOfWeek: slot.dayOfWeek,
          startTime: slot.startTime,
          endTime: slot.endTime,
          isBooked: Boolean(confirmed),
          bookedByCurrentUser: Boolean(confirmed && studentProfileId && confirmed.studentProfileId === studentProfileId),
        };
      })
      .sort((a, b) => (a.dayOfWeek - b.dayOfWeek) || a.startTime.localeCompare(b.startTime)),
  });
}
