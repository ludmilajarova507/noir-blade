export type AdminBarber = {
  id: string;
  slug: string;
  chairNumber: string;
  name: string;
  grade: string;
  experienceYears: number;
  shortBio: string;
  fullBio: string;
  approach: string;
  specializations: string[];
  photoUrl: string;
  ratingCache: number;
  reviewsCountCache: number;
  telegramChatId: string | null;
  sortOrder: number;
  isActive: boolean;
  user: { id: string; email: string } | null;
  portfolioItems: Array<{
    id?: string;
    imageUrl: string;
    title: string;
    serviceTag: string;
    caption: string;
  }>;
  _count?: { bookings: number; reviews: number };
};

export type AdminService = {
  id: string;
  slug: string;
  indexLabel: string;
  name: string;
  category: "HAIRCUTS" | "BEARD" | "RITUALS" | "COMBOS";
  description: string;
  durationMinutes: number;
  priceRub: number;
  imageUrl: string;
  included: string[];
  isFeatured: boolean;
  sortOrder: number;
  isActive: boolean;
  barberServices: Array<{
    barberId: string;
    priceOverrideRub: number | null;
    durationOverrideMinutes: number | null;
  }>;
  _count?: { bookings: number };
};

export type AdminBooking = {
  id: string;
  token: string;
  startsAt: string;
  endsAt: string;
  priceRub: number;
  durationMinutes: number;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  source: "WEB" | "MINI_APP" | "ADMIN";
  comment: string | null;
  client: {
    id: string;
    name: string;
    phone: string;
    telegramUsername: string | null;
  };
  barber: { id: string; name: string; slug: string; grade: string };
  service: { id: string; name: string; slug: string };
};

export type AdminReview = {
  id: string;
  barberId: string;
  barber: { id: string; name: string; slug: string };
  serviceName: string;
  clientName: string;
  rating: number;
  comment: string;
  adminReply: string | null;
  isPublished: boolean;
  createdAt: string;
};

export type AdminScheduleRow = {
  id?: string;
  barberId?: string;
  dayOfWeek: number;
  isWorkingDay: boolean;
  startTime: string;
  endTime: string;
  lunchStart: string | null;
  lunchEnd: string | null;
};

export type AdminExceptionRow = {
  id: string;
  barberId: string;
  type: "DAY_OFF" | "VACATION" | "SICK_LEAVE" | "CUSTOM_HOURS" | "EXTRA_BREAK";
  startsDate: string;
  endsDate: string;
  startTime: string | null;
  endTime: string | null;
  note: string | null;
  status: "APPROVED" | "PENDING" | "REJECTED";
  createdByRole: "ADMIN" | "BARBER";
};

export const CATEGORY_LABELS: Record<AdminService["category"], string> = {
  HAIRCUTS: "Стрижки",
  BEARD: "Борода",
  RITUALS: "Ритуалы",
  COMBOS: "Комплексы",
};

export const BOOKING_STATUS_LABELS: Record<AdminBooking["status"], string> = {
  PENDING: "Ожидает",
  CONFIRMED: "Подтверждена",
  COMPLETED: "Завершена",
  CANCELLED: "Отменена",
  NO_SHOW: "Неявка",
};

export const EXCEPTION_TYPE_LABELS: Record<AdminExceptionRow["type"], string> = {
  DAY_OFF: "Выходной",
  VACATION: "Отпуск",
  SICK_LEAVE: "Больничный",
  CUSTOM_HOURS: "Особые часы",
  EXTRA_BREAK: "Разовый перерыв",
};

export const WEEKDAYS_FULL = [
  "Воскресенье",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];
