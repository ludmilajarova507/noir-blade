import {
  BookingSource,
  BookingStatus,
  ExceptionStatus,
  PrismaClient,
  Role,
  ScheduleExceptionType,
  ServiceCategory,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { BARBERS, REVIEWS, SERVICES } from "../src/lib/mock-data";

const prisma = new PrismaClient();

const CATEGORY_MAP: Record<string, ServiceCategory> = {
  haircuts: ServiceCategory.HAIRCUTS,
  beard: ServiceCategory.BEARD,
  rituals: ServiceCategory.RITUALS,
  combos: ServiceCategory.COMBOS,
};

const BARBER_EMAILS: Record<string, string> = {
  "artem-volkov": "artem@noirblade.uz",
  "marat-karimov": "marat@noirblade.uz",
  "ilya-sokolov": "ilya@noirblade.uz",
  "timur-orlov": "timur@noirblade.uz",
  "rustam-azimov": "rustam@noirblade.uz",
  "davron-rahimov": "davron@noirblade.uz",
  "sanzhar-kasymov": "sanzhar@noirblade.uz",
  "aziz-nazarov": "aziz@noirblade.uz",
};

function hhmm(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

function shopDate(daysOffset: number, hour: number, minute = 0): Date {
  const base = new Date();
  const y = base.getUTCFullYear();
  const m = base.getUTCMonth();
  const d = base.getUTCDate() + daysOffset;
  const iso = `${new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10)}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+05:00`;
  return new Date(iso);
}

function utcDateOnly(daysOffset: number): Date {
  const base = new Date();
  return new Date(
    Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + daysOffset),
  );
}

async function main() {
  console.log("Запуск seed для NOIR & BLADE...");

  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  const barberPasswordHash = await bcrypt.hash("Barber123!", 10);

  // 1. Администратор
  await prisma.user.upsert({
    where: { email: "admin@noirblade.uz" },
    update: { name: "Администратор NOIR & BLADE", role: Role.ADMIN },
    create: {
      email: "admin@noirblade.uz",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      name: "Администратор NOIR & BLADE",
    },
  });

  // 2. Услуги
  const serviceIdBySlug = new Map<string, string>();
  for (let i = 0; i < SERVICES.length; i += 1) {
    const s = SERVICES[i];
    const record = await prisma.service.upsert({
      where: { slug: s.slug },
      update: {
        indexLabel: s.index,
        name: s.name,
        category: CATEGORY_MAP[s.category],
        description: s.description,
        durationMinutes: s.durationMinutes,
        priceRub: s.priceRub,
        imageUrl: s.imageUrl,
        included: s.included,
        isFeatured: s.featured,
        sortOrder: i + 1,
        isActive: true,
      },
      create: {
        id: s.id,
        slug: s.slug,
        indexLabel: s.index,
        name: s.name,
        category: CATEGORY_MAP[s.category],
        description: s.description,
        durationMinutes: s.durationMinutes,
        priceRub: s.priceRub,
        imageUrl: s.imageUrl,
        included: s.included,
        isFeatured: s.featured,
        sortOrder: i + 1,
        isActive: true,
      },
    });
    serviceIdBySlug.set(s.slug, record.id);
  }

  // 3. Барберы, пользователи BARBER, портфолио, прайс и регулярное расписание
  const barberIdBySlug = new Map<string, string>();
  for (let i = 0; i < BARBERS.length; i += 1) {
    const b = BARBERS[i];
    const email = BARBER_EMAILS[b.slug];

    const user = await prisma.user.upsert({
      where: { email },
      update: { name: b.name, role: Role.BARBER },
      create: {
        email,
        passwordHash: barberPasswordHash,
        role: Role.BARBER,
        name: b.name,
      },
    });

    const barber = await prisma.barber.upsert({
      where: { slug: b.slug },
      update: {
        userId: user.id,
        chairNumber: b.chairNumber,
        name: b.name,
        grade: b.grade,
        experienceYears: b.experienceYears,
        shortBio: b.shortBio,
        fullBio: b.fullBio,
        approach: b.approach,
        specializations: b.specializations,
        photoUrl: b.photoUrl,
        ratingCache: b.rating,
        reviewsCountCache: b.reviewsCount,
        sortOrder: i + 1,
        isActive: true,
      },
      create: {
        id: b.id,
        userId: user.id,
        slug: b.slug,
        chairNumber: b.chairNumber,
        name: b.name,
        grade: b.grade,
        experienceYears: b.experienceYears,
        shortBio: b.shortBio,
        fullBio: b.fullBio,
        approach: b.approach,
        specializations: b.specializations,
        photoUrl: b.photoUrl,
        ratingCache: b.rating,
        reviewsCountCache: b.reviewsCount,
        sortOrder: i + 1,
        isActive: true,
      },
    });
    barberIdBySlug.set(b.slug, barber.id);

    // Портфолио мастера
    for (let pIdx = 0; pIdx < b.portfolio.length; pIdx += 1) {
      const p = b.portfolio[pIdx];
      await prisma.barberPortfolioItem.upsert({
        where: { id: p.id },
        update: {
          barberId: barber.id,
          imageUrl: p.imageUrl,
          title: p.title,
          serviceTag: p.serviceTag,
          caption: p.caption,
          sortOrder: pIdx + 1,
        },
        create: {
          id: p.id,
          barberId: barber.id,
          imageUrl: p.imageUrl,
          title: p.title,
          serviceTag: p.serviceTag,
          caption: p.caption,
          sortOrder: pIdx + 1,
        },
      });
    }

    // Привязка услуг и индивидуальные цены
    for (const sp of b.servicesPricing) {
      const serviceId = serviceIdBySlug.get(sp.serviceSlug);
      if (!serviceId) continue;
      await prisma.barberService.upsert({
        where: {
          barberId_serviceId: {
            barberId: barber.id,
            serviceId,
          },
        },
        update: {
          priceOverrideRub: sp.priceRub,
          durationOverrideMinutes: sp.durationMinutes,
        },
        create: {
          barberId: barber.id,
          serviceId,
          priceOverrideRub: sp.priceRub,
          durationOverrideMinutes: sp.durationMinutes,
        },
      });
    }

    // Регулярный график (0=Вс .. 6=Сб)
    for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek += 1) {
      const isWorkingDay = !b.daysOff.includes(dayOfWeek);
      await prisma.workingSchedule.upsert({
        where: {
          barberId_dayOfWeek: {
            barberId: barber.id,
            dayOfWeek,
          },
        },
        update: {
          isWorkingDay,
          startTime: hhmm(b.workStartHour),
          endTime: hhmm(b.workEndHour),
          lunchStart: hhmm(b.lunchStartHour),
          lunchEnd: hhmm(b.lunchEndHour),
        },
        create: {
          barberId: barber.id,
          dayOfWeek,
          isWorkingDay,
          startTime: hhmm(b.workStartHour),
          endTime: hhmm(b.workEndHour),
          lunchStart: hhmm(b.lunchStartHour),
          lunchEnd: hhmm(b.lunchEndHour),
        },
      });
    }
  }

  // 4. Исключения расписания (3 реалистичных примера)
  const artemId = barberIdBySlug.get("artem-volkov")!;
  const maratId = barberIdBySlug.get("marat-karimov")!;
  const ilyaId = barberIdBySlug.get("ilya-sokolov")!;
  const timurId = barberIdBySlug.get("timur-orlov")!;

  const exceptions = [
    {
      id: "exc-seed-1",
      barberId: maratId,
      type: ScheduleExceptionType.DAY_OFF,
      startsDate: utcDateOnly(8),
      endsDate: utcDateOnly(8),
      startTime: null,
      endTime: null,
      note: "Личный выходной",
      status: ExceptionStatus.APPROVED,
      createdByRole: Role.ADMIN,
    },
    {
      id: "exc-seed-2",
      barberId: artemId,
      type: ScheduleExceptionType.EXTRA_BREAK,
      startsDate: utcDateOnly(3),
      endsDate: utcDateOnly(3),
      startTime: "17:00",
      endTime: "18:00",
      note: "Съёмка лукбука в ателье",
      status: ExceptionStatus.APPROVED,
      createdByRole: Role.BARBER,
    },
    {
      id: "exc-seed-3",
      barberId: ilyaId,
      type: ScheduleExceptionType.CUSTOM_HOURS,
      startsDate: utcDateOnly(5),
      endsDate: utcDateOnly(5),
      startTime: "12:00",
      endTime: "20:00",
      note: "Сокращённая смена",
      status: ExceptionStatus.APPROVED,
      createdByRole: Role.ADMIN,
    },
  ];

  for (const exc of exceptions) {
    await prisma.scheduleException.upsert({
      where: { id: exc.id },
      update: exc,
      create: exc,
    });
  }

  // 5. Клиенты (Ташкент, +998)
  const seedClients = [
    { name: "Денис Ковалёв", phone: "+998901001001", telegramUsername: "denis_kovalev" },
    { name: "Андрей Лебедев", phone: "+998901001002", telegramUsername: "alebedev" },
    { name: "Руслан Ахметов", phone: "+998901001003", telegramUsername: null },
    { name: "Егор Никитин", phone: "+998901001004", telegramUsername: "egor_n" },
    { name: "Максим Фролов", phone: "+998901001005", telegramUsername: null },
    { name: "Виктор Савин", phone: "+998901001006", telegramUsername: "vsavin" },
  ];

  const clientIds: string[] = [];
  for (const c of seedClients) {
    const client = await prisma.client.upsert({
      where: { phone: c.phone },
      update: { name: c.name, telegramUsername: c.telegramUsername },
      create: {
        name: c.name,
        phone: c.phone,
        telegramUsername: c.telegramUsername,
      },
    });
    clientIds.push(client.id);
  }

  // 6. Приватные заметки мастеров о клиентах
  const notes = [
    {
      clientId: clientIds[0],
      barberId: artemId,
      note: "Любит тишину, эспрессо без сахара. Виски снимать ножницами, без бритвы на затылке.",
    },
    {
      clientId: clientIds[1],
      barberId: ilyaId,
      note: "Чувствительная кожа шеи — два горячих полотенца с сандалом и ледяной компресс в конце.",
    },
    {
      clientId: clientIds[2],
      barberId: maratId,
      note: "Low Skin Fade с нуля, верх оставить 3–4 см под матовую глину.",
    },
    {
      clientId: clientIds[3],
      barberId: timurId,
      note: "Отращивает длину, убирать не более 1 см, лёгкая филировка концов.",
    },
  ];

  for (const n of notes) {
    await prisma.clientBarberNote.upsert({
      where: { clientId_barberId: { clientId: n.clientId, barberId: n.barberId } },
      update: { note: n.note },
      create: n,
    });
  }

  // 7. Тестовые записи (цены в сумах UZS, время Ташкент +05:00)
  const bookingsData = [
    {
      token: "seed_bk_01",
      clientId: clientIds[0],
      barberId: artemId,
      serviceSlug: "muzhskaya-strizhka",
      startsAt: shopDate(-14, 12),
      durationMinutes: 60,
      priceRub: 320000,
      status: BookingStatus.COMPLETED,
      source: BookingSource.WEB,
    },
    {
      token: "seed_bk_02",
      clientId: clientIds[0],
      barberId: artemId,
      serviceSlug: "kompleks-noir-signature",
      startsAt: shopDate(-2, 16),
      durationMinutes: 90,
      priceRub: 480000,
      status: BookingStatus.COMPLETED,
      source: BookingSource.MINI_APP,
    },
    {
      token: "seed_bk_03",
      clientId: clientIds[1],
      barberId: ilyaId,
      serviceSlug: "korolevskoe-brite",
      startsAt: shopDate(-10, 15),
      durationMinutes: 60,
      priceRub: 240000,
      status: BookingStatus.COMPLETED,
      source: BookingSource.WEB,
    },
    {
      token: "seed_bk_04",
      clientId: clientIds[1],
      barberId: ilyaId,
      serviceSlug: "arhitektura-borody",
      startsAt: shopDate(-3, 18),
      durationMinutes: 45,
      priceRub: 200000,
      status: BookingStatus.COMPLETED,
      source: BookingSource.ADMIN,
    },
    {
      token: "seed_bk_05",
      clientId: clientIds[2],
      barberId: maratId,
      serviceSlug: "skin-fade",
      startsAt: shopDate(-6, 13),
      durationMinutes: 45,
      priceRub: 220000,
      status: BookingStatus.COMPLETED,
      source: BookingSource.MINI_APP,
    },
    {
      token: "seed_bk_06",
      clientId: clientIds[3],
      barberId: timurId,
      serviceSlug: "strizhka-dlinnyh-volos",
      startsAt: shopDate(-5, 11),
      durationMinutes: 75,
      priceRub: 290000,
      status: BookingStatus.COMPLETED,
      source: BookingSource.WEB,
    },
    {
      token: "seed_bk_07",
      clientId: clientIds[4],
      barberId: maratId,
      serviceSlug: "muzhskaya-strizhka",
      startsAt: shopDate(-4, 17),
      durationMinutes: 60,
      priceRub: 250000,
      status: BookingStatus.CANCELLED,
      source: BookingSource.WEB,
    },
    {
      token: "seed_bk_08",
      clientId: clientIds[5],
      barberId: timurId,
      serviceSlug: "okantovka-i-ukladka",
      startsAt: shopDate(-1, 15),
      durationMinutes: 30,
      priceRub: 120000,
      status: BookingStatus.NO_SHOW,
      source: BookingSource.WEB,
    },
    {
      token: "seed_bk_09",
      clientId: clientIds[2],
      barberId: artemId,
      serviceSlug: "muzhskaya-strizhka",
      startsAt: shopDate(1, 11),
      durationMinutes: 60,
      priceRub: 320000,
      status: BookingStatus.CONFIRMED,
      source: BookingSource.WEB,
    },
    {
      token: "seed_bk_10",
      clientId: clientIds[4],
      barberId: maratId,
      serviceSlug: "skin-fade",
      startsAt: shopDate(1, 13),
      durationMinutes: 45,
      priceRub: 220000,
      status: BookingStatus.CONFIRMED,
      source: BookingSource.MINI_APP,
    },
    {
      token: "seed_bk_11",
      clientId: clientIds[5],
      barberId: ilyaId,
      serviceSlug: "arhitektura-borody",
      startsAt: shopDate(2, 16),
      durationMinutes: 45,
      priceRub: 200000,
      status: BookingStatus.CONFIRMED,
      source: BookingSource.WEB,
    },
    {
      token: "seed_bk_12",
      clientId: clientIds[3],
      barberId: timurId,
      serviceSlug: "uhod-za-kozhey-golovy",
      startsAt: shopDate(2, 12),
      durationMinutes: 45,
      priceRub: 180000,
      status: BookingStatus.PENDING,
      source: BookingSource.ADMIN,
    },
  ];

  for (const bk of bookingsData) {
    const serviceId = serviceIdBySlug.get(bk.serviceSlug);
    if (!serviceId) continue;
    const endsAt = new Date(bk.startsAt.getTime() + bk.durationMinutes * 60_000);
    await prisma.booking.upsert({
      where: { token: bk.token },
      update: {
        clientId: bk.clientId,
        startsAt: bk.startsAt,
        endsAt,
        priceRub: bk.priceRub,
        status: bk.status,
      },
      create: {
        token: bk.token,
        clientId: bk.clientId,
        barberId: bk.barberId,
        serviceId,
        startsAt: bk.startsAt,
        endsAt,
        priceRub: bk.priceRub,
        durationMinutes: bk.durationMinutes,
        status: bk.status,
        source: bk.source,
      },
    });
  }

  // Удаление устаревших seed-записей (.ru / +7) после перепривязки
  await prisma.client.deleteMany({
    where: {
      phone: { startsWith: "+7999100100" },
      bookings: { none: {} },
    },
  });
  await prisma.user.deleteMany({
    where: {
      email: { endsWith: "@noirblade.ru" },
      barber: { is: null },
    },
  });

  // 8. Отзывы
  for (const r of REVIEWS) {
    const barberId = barberIdBySlug.get(r.barberSlug);
    if (!barberId) continue;
    await prisma.review.upsert({
      where: { id: r.id },
      update: {
        barberId,
        serviceName: r.serviceName,
        clientName: r.clientName,
        rating: r.rating,
        comment: r.comment,
        adminReply: r.adminReply ?? null,
        isPublished: true,
      },
      create: {
        id: r.id,
        barberId,
        serviceName: r.serviceName,
        clientName: r.clientName,
        rating: r.rating,
        comment: r.comment,
        adminReply: r.adminReply ?? null,
        isPublished: true,
      },
    });
  }

  console.log("Seed завершён успешно:");
  console.log("  Админ: admin@noirblade.uz / Admin123!");
  console.log("  Барберы (8): artem@, marat@, ilya@, timur@, rustam@, davron@, sanzhar@, aziz@noirblade.uz / Barber123!");
  console.log(`  Услуг: ${SERVICES.length}, Барберов: ${BARBERS.length}, Отзывов: ${REVIEWS.length}`);
}

main()
  .catch((err) => {
    console.error("Ошибка seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
