import Link from "next/link";

import { TutorProfileDTO } from "@/types";

type Props = {
  tutor: TutorProfileDTO;
};

function toMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

export default function TutorCard({ tutor }: Props) {
  const totalHours = tutor.availability.reduce((acc, slot) => acc + (toMinutes(slot.endTime) - toMinutes(slot.startTime)) / 60, 0);
  const roundedHours = Math.round(totalHours * 2) / 2;

  return (
    <Link href={`/tutor/${tutor.id}`} className="block border-b border-gray-300 py-4">
      <div className="flex justify-between gap-4">
        <h3 className="font-bold">{tutor.userName}</h3>
        <span className="text-gray-500">{tutor.hourlyRate ? `$${tutor.hourlyRate}/hr` : "Rate not set"}</span>
      </div>
      <p className="text-gray-500 text-sm">{tutor.userEmail}</p>
      {tutor.availability.length > 0 && <p className="text-gray-500 text-sm mt-1">{roundedHours} hrs/week available</p>}
      {typeof tutor.availableSlots === "number" && typeof tutor.totalSlots === "number" && (
        <p className="text-gray-500 text-sm">
          {tutor.availableSlots > 0 ? `${tutor.availableSlots} slots open` : tutor.totalSlots > 0 ? "Fully booked" : "No slots open"}
        </p>
      )}
      <p className="text-gray-700 line-clamp-2 mt-2">{tutor.bio || "No bio provided."}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {tutor.languages.map((item) => (
          <span key={`l-${item}`} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
            {item}
          </span>
        ))}
        {tutor.subjects.map((item) => (
          <span key={`s-${item}`} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
            {item}
          </span>
        ))}
        {tutor.gradeLevels.map((item) => (
          <span key={`g-${item}`} className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm">
            {item}
          </span>
        ))}
      </div>
    </Link>
  );
}
