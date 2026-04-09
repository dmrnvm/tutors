import { BookingStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { TutorProfileDTO } from "@/types";

const PAGE_SIZE = 20;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const subject = searchParams.get("subject");
  const language = searchParams.get("language");
  const gradeLevel = searchParams.get("gradeLevel");
  const maxRate = searchParams.get("maxRate");
  const cursor = searchParams.get("cursor");

  const where = {
    ...(subject ? { subjects: { some: { subject } } } : {}),
    ...(language ? { languages: { some: { language } } } : {}),
    ...(gradeLevel ? { gradeLevels: { some: { gradeLevel } } } : {}),
    ...(maxRate ? { hourlyRate: { lte: Number(maxRate) } } : {}),
  };

  const profiles = await prisma.tutorProfile.findMany({
    where,
    include: { user: true, languages: true, subjects: true, gradeLevels: true, availability: { include: { bookings: true } } },
    orderBy: { createdAt: "desc" },
    take: PAGE_SIZE + 1,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });

  let nextCursor: string | null = null;
  if (profiles.length > PAGE_SIZE) {
    const next = profiles.pop();
    nextCursor = next?.id || null;
  }

  const tutors: TutorProfileDTO[] = profiles.map((profile) => ({
    id: profile.id,
    userId: profile.userId,
    userName: profile.user.name,
    userEmail: profile.user.email,
    bio: profile.bio,
    phoneNumber: profile.phoneNumber,
    hourlyRate: profile.hourlyRate,
    languages: profile.languages.map((item) => item.language),
    subjects: profile.subjects.map((item) => item.subject),
    gradeLevels: profile.gradeLevels.map((item) => item.gradeLevel),
    availability: profile.availability
      .map((slot) => ({ dayOfWeek: slot.dayOfWeek, startTime: slot.startTime, endTime: slot.endTime }))
      .sort((a, b) => (a.dayOfWeek - b.dayOfWeek) || a.startTime.localeCompare(b.startTime)),
    totalSlots: profile.availability.length,
    availableSlots: profile.availability.filter((slot) => !slot.bookings.some((b) => b.status === BookingStatus.CONFIRMED)).length,
  }));

  return NextResponse.json({ tutors, nextCursor });
}
