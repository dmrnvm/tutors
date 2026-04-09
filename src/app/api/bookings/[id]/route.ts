import { BookingStatus } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  status: z.literal(BookingStatus.CANCELLED),
});

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        studentProfile: true,
        tutorAvailability: {
          include: { tutorProfile: true },
        },
      },
    });
    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

    const isStudentOwner = booking.studentProfile.userId === session.user.id;
    const isTutorOwner = booking.tutorAvailability.tutorProfile.userId === session.user.id;
    if (!isStudentOwner && !isTutorOwner) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.CANCELLED },
    });

    return NextResponse.json({ booking: updated });
  } catch {
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
