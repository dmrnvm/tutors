import { Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

const availabilitySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(TIME_RE),
  endTime: z.string().regex(TIME_RE),
});

const updateSchema = z.object({
  bio: z.string().nullable(),
  phoneNumber: z.string().nullable(),
  hourlyRate: z.number().nullable(),
  languages: z.array(z.string()),
  subjects: z.array(z.string()),
  gradeLevels: z.array(z.string()),
  availability: z.array(availabilitySchema),
});

function timeToMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== Role.TUTOR) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const profile = await prisma.tutorProfile.findUnique({
    where: { userId: session.user.id },
    include: { languages: true, subjects: true, gradeLevels: true, availability: true },
  });

  if (!profile) {
    return NextResponse.json({ bio: null, phoneNumber: null, hourlyRate: null, languages: [], subjects: [], gradeLevels: [], availability: [] });
  }

  return NextResponse.json({
    bio: profile.bio,
    phoneNumber: profile.phoneNumber,
    hourlyRate: profile.hourlyRate,
    languages: profile.languages.map((x) => x.language),
    subjects: profile.subjects.map((x) => x.subject),
    gradeLevels: profile.gradeLevels.map((x) => x.gradeLevel),
    availability: profile.availability
      .map((x) => ({ dayOfWeek: x.dayOfWeek, startTime: x.startTime, endTime: x.endTime }))
      .sort((a, b) => (a.dayOfWeek - b.dayOfWeek) || a.startTime.localeCompare(b.startTime)),
  });
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== Role.TUTOR) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }

    const data = parsed.data;
    const invalidRange = data.availability.find((slot) => timeToMinutes(slot.endTime) <= timeToMinutes(slot.startTime));
    if (invalidRange) {
      return NextResponse.json({ error: "Invalid availability range." }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      const profile = await tx.tutorProfile.upsert({
        where: { userId: session.user.id },
        create: { userId: session.user.id, bio: data.bio, phoneNumber: data.phoneNumber, hourlyRate: data.hourlyRate },
        update: { bio: data.bio, phoneNumber: data.phoneNumber, hourlyRate: data.hourlyRate },
      });

      await tx.tutorLanguage.deleteMany({ where: { tutorProfileId: profile.id } });
      await tx.tutorSubject.deleteMany({ where: { tutorProfileId: profile.id } });
      await tx.tutorGradeLevel.deleteMany({ where: { tutorProfileId: profile.id } });
      await tx.tutorAvailability.deleteMany({ where: { tutorProfileId: profile.id } });

      if (data.languages.length > 0) {
        await tx.tutorLanguage.createMany({
          data: data.languages.map((language) => ({ tutorProfileId: profile.id, language: language.trim() })),
        });
      }
      if (data.subjects.length > 0) {
        await tx.tutorSubject.createMany({
          data: data.subjects.map((subject) => ({ tutorProfileId: profile.id, subject: subject.trim() })),
        });
      }
      if (data.gradeLevels.length > 0) {
        await tx.tutorGradeLevel.createMany({
          data: data.gradeLevels.map((gradeLevel) => ({ tutorProfileId: profile.id, gradeLevel: gradeLevel.trim() })),
        });
      }
      if (data.availability.length > 0) {
        await tx.tutorAvailability.createMany({
          data: data.availability.map((slot) => ({
            tutorProfileId: profile.id,
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
          })),
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
