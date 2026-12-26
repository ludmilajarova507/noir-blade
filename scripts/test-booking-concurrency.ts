import assert from "node:assert/strict";
import { computeSlotsForDay } from "../src/lib/slots";
import {
  BookingConflictError,
  createBooking,
} from "../src/lib/booking-service";
import { prisma } from "../src/lib/prisma";
import {
  addDaysISO,
  getDayOfWeekFromISO,
  getShopTodayISO,
  moscowDateTimeToUtc,
} from "../src/lib/time";

async function runSlotEngineUnitTests() {
  console.log("=== 1. Unit-тесты движка расчёта слотов ===");
  const baseDate = "2027-02-10"; // Среда
  const now = new Date("2027-02-01T08:00:00Z");
  const schedule = {
    isWorkingDay: true,
    startTime: "10:00",
    endTime: "20:00",
    lunchStart: "14:00",
    lunchEnd: "15:00",
  };

  // Регулярный день + обед
  const regular = computeSlotsForDay({
    dateISO: baseDate,
    durationMinutes: 60,
    schedule,
    exceptions: [],
    activeBookings: [],
    now,
  });
  assert.equal(regular.isDayOff, false);
  assert.equal(regular.slots.some((s) => s.time === "10:00" && s.available), true);
  assert.equal(regular.slots.some((s) => s.time === "14:00"), false, "Обед должен исключать 14:00");
  assert.equal(regular.slots.some((s) => s.time === "13:30"), false, "60-мин слот в 13:30 пересекает обед 14:00");
  assert.equal(regular.slots.some((s) => s.time === "15:00" && s.available), true);

  // DAY_OFF / VACATION / SICK_LEAVE
  for (const type of ["DAY_OFF", "VACATION", "SICK_LEAVE"] as const) {
    const res = computeSlotsForDay({
      dateISO: baseDate,
      durationMinutes: 60,
      schedule,
      exceptions: [{ type, startTime: null, endTime: null, status: "APPROVED" }],
      activeBookings: [],
      now,
    });
    assert.equal(res.isDayOff, true, `${type} должен закрывать день`);
    assert.equal(res.slots.length, 0);
  }

  // CUSTOM_HOURS поверх регулярного выходного
  const custom = computeSlotsForDay({
    dateISO: baseDate,
    durationMinutes: 60,
    schedule: { ...schedule, isWorkingDay: false, lunchStart: null, lunchEnd: null },
    exceptions: [{ type: "CUSTOM_HOURS", startTime: "12:00", endTime: "16:00", status: "APPROVED" }],
    activeBookings: [],
    now,
  });
  assert.equal(custom.isDayOff, false);
  assert.equal(custom.slots[0]?.time, "12:00");
  assert.equal(custom.slots[custom.slots.length - 1]?.time, "15:00");

  // EXTRA_BREAK
  const extraBreak = computeSlotsForDay({
    dateISO: baseDate,
    durationMinutes: 60,
    schedule,
    exceptions: [{ type: "EXTRA_BREAK", startTime: "17:00", endTime: "18:00", status: "APPROVED" }],
    activeBookings: [],
    now,
  });
  assert.equal(extraBreak.slots.some((s) => s.time === "16:30"), false);
  assert.equal(extraBreak.slots.some((s) => s.time === "17:00"), false);
  assert.equal(extraBreak.slots.some((s) => s.time === "18:00" && s.available), true);

  // Занятая запись блокирует только пересекающиеся слоты
  const withBooking = computeSlotsForDay({
    dateISO: baseDate,
    durationMinutes: 60,
    schedule,
    exceptions: [],
    activeBookings: [
      {
        startsAt: moscowDateTimeToUtc(baseDate, "11:00"),
        endsAt: moscowDateTimeToUtc(baseDate, "12:00"),
      },
    ],
    now,
  });
  assert.equal(withBooking.slots.find((s) => s.time === "10:00")?.available, true);
  assert.equal(withBooking.slots.find((s) => s.time === "10:30")?.available, false);
  assert.equal(withBooking.slots.find((s) => s.time === "11:00")?.available, false);
  assert.equal(withBooking.slots.find((s) => s.time === "11:30")?.available, false);
  assert.equal(withBooking.slots.find((s) => s.time === "12:00")?.available, true);

  console.log("OK: Все unit-тесты движка слотов (5 типов исключений + обед + записи) пройдены!");
}

async function runConcurrencyTest() {
  console.log("=== 2. Тест параллельного бронирования одного слота (Neon + btree_gist) ===");
  // Прогрев serverless Neon compute после scale-to-zero
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      break;
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  let targetDate = addDaysISO(getShopTodayISO(), 25);
  // Артём Волков отдыхает по понедельникам (dayOfWeek === 1)
  if (getDayOfWeekFromISO(targetDate) === 1) {
    targetDate = addDaysISO(targetDate, 1);
  }
  const targetTime = "12:00";
  const testPhones = [
    "+79990009901",
    "+79990009902",
    "+79990009903",
    "+79990009904",
    "+79990009905",
  ];

  const createdBookingIds: string[] = [];
  try {
    const results = await Promise.allSettled(
      testPhones.map((phone, idx) =>
        createBooking({
          barberSlug: "artem-volkov",
          serviceSlug: "muzhskaya-strizhka",
          dateISO: targetDate,
          time: targetTime,
          clientName: `Тест Гонки ${idx + 1}`,
          clientPhone: phone,
          skipAvailabilityCheck: true,
        }),
      ),
    );

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    for (const f of fulfilled) {
      createdBookingIds.push(f.value.id);
    }

    assert.equal(
      fulfilled.length,
      1,
      `Ожидалась ровно 1 успешная запись, получено: ${fulfilled.length}`,
    );
    assert.equal(
      rejected.length,
      4,
      `Ожидалось ровно 4 конфликта 409, получено: ${rejected.length}`,
    );

    for (const rej of rejected) {
      assert.equal(
        rej.reason instanceof BookingConflictError,
        true,
        `Ожидался BookingConflictError, получено: ${rej.reason}`,
      );
      const err = rej.reason as BookingConflictError;
      assert.equal(err.status, 409);
      assert.ok(Array.isArray(err.freshSlots) && err.freshSlots.length > 0);
    }

    console.log(
      `OK: Из 5 параллельных запросов на ${targetDate} ${targetTime} прошла ровно 1 запись, 4 отклонены с HTTP 409 (freshSlots возвращены)!`,
    );
  } finally {
    if (createdBookingIds.length > 0) {
      await prisma.booking.deleteMany({
        where: { id: { in: createdBookingIds } },
      });
    }
    await prisma.client.deleteMany({
      where: { phone: { in: testPhones } },
    });
    await prisma.$disconnect();
  }
}

async function main() {
  await runSlotEngineUnitTests();
  await runConcurrencyTest();
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
