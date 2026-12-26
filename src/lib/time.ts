export const SHOP_TIMEZONE = process.env.SHOP_TIMEZONE || "Europe/Moscow";
const SHOP_UTC_OFFSET = "+03:00";

const WEEKDAYS_RU = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
const MONTHS_RU = [
  "янв",
  "фев",
  "мар",
  "апр",
  "май",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export function getShopTodayISO(now = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHOP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

export function addDaysISO(dateISO: string, offsetDays: number): string {
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dt.toISOString().slice(0, 10);
}

export function getDayOfWeekFromISO(dateISO: string): number {
  const [y, m, d] = dateISO.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function dateISOToUtcDateOnly(dateISO: string): Date {
  const [y, m, d] = dateISO.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function utcDateOnlyToISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function moscowDateTimeToUtc(dateISO: string, hhmm: string): Date {
  return new Date(`${dateISO}T${hhmm}:00${SHOP_UTC_OFFSET}`);
}

export function getMoscowDayRangeUtc(dateISO: string): {
  startUtc: Date;
  endUtc: Date;
} {
  const startUtc = moscowDateTimeToUtc(dateISO, "00:00");
  const endUtc = new Date(startUtc.getTime() + 24 * 60 * 60_000);
  return { startUtc, endUtc };
}

export function formatDayMeta(
  dateISO: string,
  todayISO: string,
): { weekdayShort: string; dayNumber: string; monthShort: string } {
  const [, m, d] = dateISO.split("-").map(Number);
  const tomorrowISO = addDaysISO(todayISO, 1);
  const dow = getDayOfWeekFromISO(dateISO);

  let weekdayShort = WEEKDAYS_RU[dow];
  if (dateISO === todayISO) weekdayShort = "Сег";
  else if (dateISO === tomorrowISO) weekdayShort = "Звт";

  return {
    weekdayShort,
    dayNumber: String(d).padStart(2, "0"),
    monthShort: MONTHS_RU[m - 1] ?? "",
  };
}

export function formatShopTimeHHMM(date: Date): string {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: SHOP_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatShopDateLabel(date: Date): string {
  const iso = getShopTodayISO(date);
  const [, m, d] = iso.split("-").map(Number);
  return `${String(d).padStart(2, "0")} ${MONTHS_RU[m - 1] ?? ""}`;
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("8")) {
    return `+7${digits.slice(1)}`;
  }
  if (digits.length === 11 && digits.startsWith("7")) {
    return `+${digits}`;
  }
  if (digits.length === 10) {
    return `+7${digits}`;
  }
  if (digits.length >= 11) {
    return `+${digits}`;
  }
  return "";
}
