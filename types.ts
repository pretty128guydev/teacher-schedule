export type LessonType = "schedule" | "booked" | "bookedByOther";

export interface Lesson {
  id: number;
  type: LessonType;
  start: Date;
  end: Date;
  student?: string;
}

export interface CalendarProps {
  view: "day" | "3days" | "week";
  startDate: Date;
  lessons: Lesson[];
  slotDuration?: number; // minutes, default 30
  onSlotSelect?: (slot: { start: Date; end: Date }) => void;
}

export interface TimeSlot {
  start: Date;
  end: Date;
  isAvailable: boolean;
  isBooked: boolean;
  isBlocked: boolean;
  lesson?: Lesson;
}
