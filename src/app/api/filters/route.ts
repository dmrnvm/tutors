import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  const [subjects, languages, gradeLevels] = await Promise.all([
    prisma.tutorSubject.findMany({ distinct: ["subject"], select: { subject: true }, orderBy: { subject: "asc" } }),
    prisma.tutorLanguage.findMany({ distinct: ["language"], select: { language: true }, orderBy: { language: "asc" } }),
    prisma.tutorGradeLevel.findMany({ distinct: ["gradeLevel"], select: { gradeLevel: true }, orderBy: { gradeLevel: "asc" } }),
  ]);

  return NextResponse.json({
    subjects: subjects.map((x) => x.subject),
    languages: languages.map((x) => x.language),
    gradeLevels: gradeLevels.map((x) => x.gradeLevel),
  });
}
