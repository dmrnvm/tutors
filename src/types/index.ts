export type Role = "STUDENT" | "TUTOR";

export type AvailabilitySlot = {
  id?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isBooked?: boolean;
  bookedByCurrentUser?: boolean;
};

export type TutorProfileDTO = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  bio: string | null;
  phoneNumber: string | null;
  hourlyRate: number | null;
  languages: string[];
  subjects: string[];
  gradeLevels: string[];
  availability: AvailabilitySlot[];
  totalSlots?: number;
  availableSlots?: number;
};

export type StudentProfileDTO = {
  phoneNumber: string | null;
  gradeLevel: string | null;
  school: string | null;
};
