import { BookingStatus, Role } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  tutorAvailabilityId: z.string().min(1),
  subject: z.string().min(1),
  notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== Role.STUDENT) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }

    const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (!studentProfile || !studentProfile.phoneNumber || !studentProfile.gradeLevel) {
      return NextResponse.json({ error: "Please complete your profile before booking." }, { status: 400 });
    }

    const slot = await prisma.tutorAvailability.findUnique({
      where: { id: parsed.data.tutorAvailabilityId },
      include: {
        tutorProfile: { include: { subjects: true } },
        bookings: { where: { status: BookingStatus.CONFIRMED } },
      },
    });
    if (!slot) return NextResponse.json({ error: "Slot not found." }, { status: 404 });
    if (slot.bookings.length > 0) return NextResponse.json({ error: "Slot already booked." }, { status: 409 });

    const allowedSubjects = slot.tutorProfile.subjects.map((x) => x.subject);
    if (!allowedSubjects.includes(parsed.data.subject)) {
      return NextResponse.json({ error: "Invalid subject for this tutor." }, { status: 400 });
    }

    const existingSelf = await prisma.booking.findFirst({
      where: {
        tutorAvailabilityId: slot.id,
        studentProfileId: studentProfile.id,
      },
    });

    if (existingSelf) {
      if (existingSelf.status === BookingStatus.CONFIRMED) {
        return NextResponse.json({ error: "You already booked this slot." }, { status: 409 });
      }
      await prisma.booking.update({
        where: { id: existingSelf.id },
        data: {
          subject: parsed.data.subject,
          notes: parsed.data.notes?.trim() || null,
          status: BookingStatus.CONFIRMED,
          bookedAt: new Date(),
        },
      });
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    await prisma.booking.create({
      data: {
        tutorAvailabilityId: parsed.data.tutorAvailabilityId,
        studentProfileId: studentProfile.id,
        subject: parsed.data.subject,
        notes: parsed.data.notes?.trim() || null,
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  if (session.user.role === Role.STUDENT) {
    const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (!studentProfile) return NextResponse.json({ bookings: [] });

    const bookings = await prisma.booking.findMany({
      where: { studentProfileId: studentProfile.id },
      include: {
        tutorAvailability: {
          include: {
            tutorProfile: {
              include: {
                user: true,
              },
            },
          },
        },
      },
      orderBy: [{ tutorAvailability: { dayOfWeek: "asc" } }, { tutorAvailability: { startTime: "asc" } }],
    });
    return NextResponse.json({ bookings });
  }

  if (session.user.role === Role.TUTOR) {
    const tutorProfile = await prisma.tutorProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (!tutorProfile) return NextResponse.json({ bookings: [] });

    const bookings = await prisma.booking.findMany({
      where: { tutorAvailability: { tutorProfileId: tutorProfile.id } },
      include: {
        studentProfile: { include: { user: true } },
        tutorAvailability: true,
      },
      orderBy: [{ tutorAvailability: { dayOfWeek: "asc" } }, { tutorAvailability: { startTime: "asc" } }],
    });
    return NextResponse.json({ bookings });
  }

  return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
}
