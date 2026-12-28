import type {
  BarberProfile,
  DayAvailability,
  ReviewItem,
  ServiceCategory,
  ServiceItem,
  ShopInfo,
  SlotOption,
} from "./types";

export const SHOP_INFO: ShopInfo = {
  brand: "NOIR & BLADE",
  tagline: "Барбершоп-ателье на Тараса Шевченко",
  address: "Ташкент, ул. Тараса Шевченко, 24",
  metro: "Минг Урик / Ойбек — 5 мин пешком",
  city: "Ташкент",
  hours: "Ежедневно · 10:00 — 22:00",
  phone: "+998 (71) 200-18-90",
  phoneHref: "tel:+998712001890",
  email: "atelier@noirblade.uz",
  telegramUsername: process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_bot",
  telegramUrl: `https://t.me/${process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "noir_blade_bot"}`,
  coordinates: "41.3014° N, 69.2760° E",
  lat: 41.30137,
  lng: 69.276018,
  yandexMapsUrl: "https://yandex.uz/maps/?text=Ташкент,+улица+Тараса+Шевченко,+24",
  twoGisUrl: "https://2gis.uz/tashkent/search/Тараса%20Шевченко%2024",
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { slug: "all", label: "Все услуги" },
  { slug: "haircuts", label: "Стрижки" },
  { slug: "beard", label: "Борода" },
  { slug: "rituals", label: "Ритуалы" },
  { slug: "combos", label: "Комплексы" },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "srv-signature-cut",
    slug: "muzhskaya-strizhka",
    index: "01",
    name: "Авторская стрижка",
    category: "haircuts",
    categoryLabel: "Стрижки",
    description:
      "Точная геометрия по форме головы и направлению роста волос. Ножницы, тонкая тушёвка, мытьё головы и укладка матовой пастой.",
    durationMinutes: 60,
    priceRub: 250000,
    imageUrl: "/images/lookbook-3.jpg",
    included: [
      "Персональная консультация и подбор силуэта",
      "Мытьё головы с массажем кожи и горячим полотенцем",
      "Стрижка ножницами / фейд с ювелирной окантовкой",
      "Финальная укладка и рекомендации по уходу",
    ],
    featured: true,
  },
  {
    id: "srv-skin-fade",
    slug: "skin-fade",
    index: "02",
    name: "Skin Fade / Crop",
    category: "haircuts",
    categoryLabel: "Стрижки",
    description:
      "Бесшовный переход от нуля с шейвером, текстурированный верх и чистая графика височной зоны.",
    durationMinutes: 45,
    priceRub: 220000,
    imageUrl: "/images/lookbook-1.jpg",
    included: [
      "Выстраивание линии перехода под форму черепа",
      "Шейвер и полировка контура опасной бритвой",
      "Текстурирование верха филировочной или пойнтинг-техникой",
      "Тоник с эвкалиптом и лёгкая укладка",
    ],
    featured: true,
  },
  {
    id: "srv-beard-arch",
    slug: "arhitektura-borody",
    index: "03",
    name: "Архитектура бороды",
    category: "beard",
    categoryLabel: "Борода",
    description:
      "Моделирование формы с учётом линии скул и челюсти, распаривание полотенцем, подбривание опасной бритвой и питание маслом.",
    durationMinutes: 45,
    priceRub: 180000,
    imageUrl: "/images/craft-razor.jpg",
    included: [
      "Коррекция объёма и симметрии бороды",
      "Компресс с эфирным маслом кедра",
      "Выведение чёткого контура опасной бритвой",
      "Успокаивающий бальзам и премиальное масло",
    ],
    featured: true,
  },
  {
    id: "srv-royal-shave",
    slug: "korolevskoe-brite",
    index: "04",
    name: "Королевское бритьё",
    category: "rituals",
    categoryLabel: "Ритуалы",
    description:
      "Медленный классический ритуал в три этапа: горячие льняные полотенца, плотная пена помазком из барсучьего ворса, сталь и ледяной компресс.",
    durationMinutes: 60,
    priceRub: 240000,
    imageUrl: "/images/lookbook-2.jpg",
    included: [
      "Двойное распаривание с маслами сандала",
      "Два прохода опасной бритвой по и против роста",
      "Охлаждающий компресс и квасцовый камень",
      "Увлажняющая эмульсия после бритья",
    ],
    featured: true,
  },
  {
    id: "srv-noir-combo",
    slug: "kompleks-noir-signature",
    index: "05",
    name: "Комплекс Noir Signature",
    category: "combos",
    categoryLabel: "Комплексы",
    description:
      "Полное обновление образа за один визит: авторская стрижка, архитектура бороды опасной бритвой, восковая коррекция и эспрессо-ритуал.",
    durationMinutes: 90,
    priceRub: 390000,
    imageUrl: "/images/hero-atelier.jpg",
    included: [
      "Авторская стрижка любой сложности",
      "Архитектура бороды и окантовка лезвием",
      "Горячее и холодное полотенце",
      "Воск (нос/уши) и авторский напиток из бара",
    ],
    featured: true,
  },
  {
    id: "srv-head-spa",
    slug: "uhod-za-kozhey-golovy",
    index: "06",
    name: "Ритуал кожи и волос",
    category: "rituals",
    categoryLabel: "Ритуалы",
    description:
      "Глубокий детокс кожи головы с чёрной глиной, паровой компресс, точечный расслабляющий массаж и восстановление плотности волос.",
    durationMinutes: 45,
    priceRub: 190000,
    imageUrl: "/images/atelier-space.jpg",
    included: [
      "Пилинг и детокс-маска с вулканическим углём",
      "Лимфодренажный массаж головы и шеи",
      "Паровое полотенце с маслом розмарина",
      "Укрепляющая сыворотка без утяжеления",
    ],
    featured: true,
  },
  {
    id: "srv-long-hair",
    slug: "strizhka-dlinnyh-volos",
    index: "07",
    name: "Длинные волосы",
    category: "haircuts",
    categoryLabel: "Стрижки",
    description:
      "Бережная работа с длиной выше и ниже плеч исключительно ножницами. Баланс массы, естественное движение и чистая линия шеи.",
    durationMinutes: 75,
    priceRub: 290000,
    imageUrl: "/images/lookbook-3.jpg",
    included: [
      "Анализ густоты и естественной волны",
      "Градуировка прямыми ножницами",
      "Питательный кондиционер и сушка диффузором",
    ],
    featured: false,
  },
  {
    id: "srv-camo-beard",
    slug: "kamuflyazh-sediny",
    index: "08",
    name: "Камуфляж седины",
    category: "beard",
    categoryLabel: "Борода",
    description:
      "Мягкое тонирование волос или бороды без эффекта окрашивания: холодный натуральный подтон, плавно сходящий за 3 недели.",
    durationMinutes: 30,
    priceRub: 150000,
    imageUrl: "/images/craft-razor.jpg",
    included: [
      "Подбор оттенка под природный пигмент",
      "Тонирование за 10 минут без аммиака",
      "Защитный уход после смывания",
    ],
    featured: false,
  },
  {
    id: "srv-express-contour",
    slug: "okantovka-i-ukladka",
    index: "09",
    name: "Окантовка и укладка",
    category: "haircuts",
    categoryLabel: "Стрижки",
    description:
      "Быстрое обновление контуров висков и шеи между основными стрижками плюс мытьё и укладка перед важной встречей.",
    durationMinutes: 30,
    priceRub: 120000,
    imageUrl: "/images/lookbook-1.jpg",
    included: [
      "Чистый контур триммером и бритвой",
      "Освежающее мытьё головы",
      "Финальный стайлинг",
    ],
    featured: false,
  },
  {
    id: "srv-gentleman-full",
    slug: "polnyy-ritual-dzhentlmena",
    index: "10",
    name: "Полный ритуал ателье",
    category: "combos",
    categoryLabel: "Комплексы",
    description:
      "Два часа тишины: авторская стрижка, королевское бритьё или архитектура бороды, детокс кожи головы и чёрная маска для лица.",
    durationMinutes: 120,
    priceRub: 550000,
    imageUrl: "/images/hero-atelier.jpg",
    included: [
      "Авторская стрижка и укладка",
      "Королевское бритьё или архитектура бороды",
      "Скраб и чёрная маска для лица",
      "Детокс-массаж головы и напиток на выбор",
    ],
    featured: false,
  },
];

export const BARBERS: BarberProfile[] = [
  {
    id: "barber-artem",
    slug: "artem-volkov",
    chairNumber: "01",
    name: "Артём Волков",
    grade: "Арт-директор",
    experienceYears: 11,
    rating: 4.98,
    reviewsCount: 148,
    photoUrl: "/images/barber-artem.jpg",
    shortBio:
      "Архитектурные мужские стрижки и сложная работа с формой головы. Стажировался в Лондоне и Токио.",
    fullBio:
      "Артём основал NOIR & BLADE с идеей убрать спешку из мужского груминга. За 11 лет практики он выработал собственную систему построения силуэта: стрижка должна идеально лежать не только в кресле после фена, но и через четыре недели утром дома без сложной укладки.",
    approach:
      "Сначала мы смотрим на пропорции лица, рост волос и привычки, а уже потом берём ножницы. Тишина, точность каждого среза и абсолютное отсутствие лишнего.",
    specializations: [
      "Классические стрижки",
      "Ножницы",
      "Skin Fade",
      "Сложная форма головы",
      "Ребрендинг образа",
    ],
    daysOff: [1], // Понедельник
    workStartHour: 10,
    workEndHour: 22,
    lunchStartHour: 14,
    lunchEndHour: 15,
    portfolio: [
      {
        id: "p-artem-1",
        imageUrl: "/images/lookbook-3.jpg",
        title: "Текстурная классика",
        serviceTag: "Авторская стрижка",
        caption: "Градуированный верх под матовую глину и чистая естественная окантовка висков.",
      },
      {
        id: "p-artem-2",
        imageUrl: "/images/lookbook-1.jpg",
        title: "Низкий бесшовный фейд",
        serviceTag: "Skin Fade / Crop",
        caption: "Плавный переход от шейвера с сохранением плотной графики теменной зоны.",
      },
      {
        id: "p-artem-3",
        imageUrl: "/images/hero-atelier.jpg",
        title: "Кресло 01 — Ателье",
        serviceTag: "Атмосфера",
        caption: "Индивидуальная настройка света и тишины для вечерних визитов.",
      },
      {
        id: "p-artem-4",
        imageUrl: "/images/craft-razor.jpg",
        title: "Финишная сталь",
        serviceTag: "Архитектура бороды",
        caption: "Работа японским клинком с горячим льняным компрессом.",
      },
    ],
    servicesPricing: [
      { serviceSlug: "muzhskaya-strizhka", priceRub: 320000, durationMinutes: 60 },
      { serviceSlug: "skin-fade", priceRub: 280000, durationMinutes: 45 },
      { serviceSlug: "arhitektura-borody", priceRub: 220000, durationMinutes: 45 },
      { serviceSlug: "kompleks-noir-signature", priceRub: 480000, durationMinutes: 90 },
      { serviceSlug: "polnyy-ritual-dzhentlmena", priceRub: 640000, durationMinutes: 120 },
    ],
  },
  {
    id: "barber-marat",
    slug: "marat-karimov",
    chairNumber: "02",
    name: "Марат Каримов",
    grade: "Топ-барбер",
    experienceYears: 8,
    rating: 4.95,
    reviewsCount: 112,
    photoUrl: "/images/barber-marat.jpg",
    shortBio:
      "Специалист по чистому Skin Fade, современным текстурным формам и резкой графичной окантовке.",
    fullBio:
      "Марат превращает короткие и средние формы в выверенную скульптуру. Его визитная карточка — идеальный градиент перехода без пятен и полос, который держит контур минимум две недели.",
    approach:
      "Каждый переход выверяю под тремя углами света. Люблю лаконичные мужские силуэты, которые подчёркивают черты лица без крикливости.",
    specializations: ["Skin Fade", "Modern Crop", "Графичные контуры", "Текстура", "Экспресс-образ"],
    daysOff: [2], // Вторник
    workStartHour: 10,
    workEndHour: 22,
    lunchStartHour: 15,
    lunchEndHour: 16,
    portfolio: [
      {
        id: "p-marat-1",
        imageUrl: "/images/lookbook-1.jpg",
        title: "Low Skin Fade & Contour",
        serviceTag: "Skin Fade / Crop",
        caption: "Холодный контраст и тонкая линия бороды в единой геометрии.",
      },
      {
        id: "p-marat-2",
        imageUrl: "/images/lookbook-3.jpg",
        title: "Structured Crop",
        serviceTag: "Авторская стрижка",
        caption: "Плотная рваная текстура для прямых густых волос.",
      },
      {
        id: "p-marat-3",
        imageUrl: "/images/atelier-space.jpg",
        title: "Зона ожидания",
        serviceTag: "Атмосфера",
        caption: "Эспрессо и выдержанный джаз перед началом визита.",
      },
    ],
    servicesPricing: [
      { serviceSlug: "muzhskaya-strizhka", priceRub: 250000, durationMinutes: 60 },
      { serviceSlug: "skin-fade", priceRub: 220000, durationMinutes: 45 },
      { serviceSlug: "arhitektura-borody", priceRub: 180000, durationMinutes: 45 },
      { serviceSlug: "kompleks-noir-signature", priceRub: 390000, durationMinutes: 90 },
      { serviceSlug: "okantovka-i-ukladka", priceRub: 120000, durationMinutes: 30 },
    ],
  },
  {
    id: "barber-ilya",
    slug: "ilya-sokolov",
    chairNumber: "03",
    name: "Илья Соколов",
    grade: "Мастер бороды",
    experienceYears: 9,
    rating: 4.97,
    reviewsCount: 129,
    photoUrl: "/images/barber-ilya.jpg",
    shortBio:
      "Опасное бритьё, скульптурная работа с густыми бородами, камуфляж седины и горячие ритуалы.",
    fullBio:
      "Илья работает с опасной бритвой более девяти лет и знает, как превратить уход за бородой в спокойную перезагрузку. Он точно выстраивает баланс скул и подбородка, подбирает натуральные масла и делает идеальный незаметный камуфляж.",
    approach:
      "Ритуал важнее скорости. Тёплый пар, острая сталь и грамотное закрытие пор — кожа после бритья должна отдыхать, а не гореть.",
    specializations: [
      "Королевское бритьё",
      "Архитектура бороды",
      "Опасная бритва",
      "Камуфляж седины",
      "Уход за кожей",
    ],
    daysOff: [3], // Среда
    workStartHour: 11,
    workEndHour: 22,
    lunchStartHour: 14,
    lunchEndHour: 15,
    portfolio: [
      {
        id: "p-ilya-1",
        imageUrl: "/images/lookbook-2.jpg",
        title: "Ритуал горячего пара",
        serviceTag: "Королевское бритьё",
        caption: "Подготовка кожи тремя компрессами с эфирным маслом сандала.",
      },
      {
        id: "p-ilya-2",
        imageUrl: "/images/craft-razor.jpg",
        title: "Дамасская сталь",
        serviceTag: "Инструмент",
        caption: "Ежедневная правка лезвий на кожаном ремне перед сменой.",
      },
      {
        id: "p-ilya-3",
        imageUrl: "/images/lookbook-1.jpg",
        title: "Скульптура бороды",
        serviceTag: "Архитектура бороды",
        caption: "Чёткая линия шеи и естественный переход в височную зону.",
      },
    ],
    servicesPricing: [
      { serviceSlug: "arhitektura-borody", priceRub: 200000, durationMinutes: 45 },
      { serviceSlug: "korolevskoe-brite", priceRub: 240000, durationMinutes: 60 },
      { serviceSlug: "kamuflyazh-sediny", priceRub: 150000, durationMinutes: 30 },
      { serviceSlug: "uhod-za-kozhey-golovy", priceRub: 190000, durationMinutes: 45 },
      { serviceSlug: "kompleks-noir-signature", priceRub: 420000, durationMinutes: 90 },
      { serviceSlug: "polnyy-ritual-dzhentlmena", priceRub: 550000, durationMinutes: 120 },
    ],
  },
  {
    id: "barber-timur",
    slug: "timur-orlov",
    chairNumber: "04",
    name: "Тимур Орлов",
    grade: "Старший мастер",
    experienceYears: 6,
    rating: 4.94,
    reviewsCount: 84,
    photoUrl: "/images/barber-timur.jpg",
    shortBio:
      "Длинные и средние мужские волосы, классическая укладка ножницами и мягкая естественная форма.",
    fullBio:
      "Тимур специализируется на работе с длинными и вьющимися волосами, где особенно важна чуткость ножниц и уважение к природной текстуре. Помогает отрастить форму без неловких промежуточных этапов.",
    approach:
      "Не ломаю естественное движение волос, а направляю его. Чем меньше стайлинга требуется утром, тем точнее выполнена работа.",
    specializations: ["Длинные волосы", "Slick Back", "Вьющиеся волосы", "Ножницы", "Детокс кожи"],
    daysOff: [0], // Воскресенье
    workStartHour: 10,
    workEndHour: 21,
    lunchStartHour: 13,
    lunchEndHour: 14,
    portfolio: [
      {
        id: "p-timur-1",
        imageUrl: "/images/lookbook-3.jpg",
        title: "Естественный объём",
        serviceTag: "Длинные волосы",
        caption: "Мягкая градуировка, позволяющая носить форму без тяжёлых восков.",
      },
      {
        id: "p-timur-2",
        imageUrl: "/images/atelier-space.jpg",
        title: "Лаунж-зона ателье",
        serviceTag: "Атмосфера",
        caption: "Светлое пространство с приглушённой акустикой.",
      },
      {
        id: "p-timur-3",
        imageUrl: "/images/lookbook-2.jpg",
        title: "Горячий компресс",
        serviceTag: "Ритуал кожи и волос",
        caption: "Расслабляющий уход после долгой недели.",
      },
    ],
    servicesPricing: [
      { serviceSlug: "muzhskaya-strizhka", priceRub: 230000, durationMinutes: 60 },
      { serviceSlug: "strizhka-dlinnyh-volos", priceRub: 290000, durationMinutes: 75 },
      { serviceSlug: "uhod-za-kozhey-golovy", priceRub: 180000, durationMinutes: 45 },
      { serviceSlug: "kompleks-noir-signature", priceRub: 370000, durationMinutes: 90 },
      { serviceSlug: "okantovka-i-ukladka", priceRub: 120000, durationMinutes: 30 },
    ],
  },
  {
    id: "barber-rustam",
    slug: "rustam-azimov",
    chairNumber: "05",
    name: "Рустам Азимов",
    grade: "Топ-барбер",
    experienceYears: 9,
    rating: 4.96,
    reviewsCount: 104,
    photoUrl: "/images/barber-rustam.jpg",
    shortBio:
      "Чёткий Taper Fade, геометрия бороды и выдержанные деловые образы для плотного графика.",
    fullBio:
      "Рустам специализируется на чистых современных формах, которые безупречно смотрятся в кадре и в деловом костюме. Точность линии висков и естественный баланс длины — его почерк.",
    approach:
      "Силуэт должен работать на лицо и плечи, а не жить отдельно. Работаю спокойно, до идеального отражения при любом свете.",
    specializations: ["Taper Fade", "Бизнес-классика", "Архитектура бороды", "Графика контура"],
    daysOff: [4],
    workStartHour: 10,
    workEndHour: 22,
    lunchStartHour: 14,
    lunchEndHour: 15,
    portfolio: [
      {
        id: "p-rustam-1",
        imageUrl: "/images/lookbook-1.jpg",
        title: "Clean Taper & Beard",
        serviceTag: "Skin Fade / Crop",
        caption: "Бесшовная линия у висков и чёткая посадка бороды.",
      },
      {
        id: "p-rustam-2",
        imageUrl: "/images/lookbook-3.jpg",
        title: "Executive Cut",
        serviceTag: "Авторская стрижка",
        caption: "Выдержанный объём под лёгкую матовую пасту.",
      },
      {
        id: "p-rustam-3",
        imageUrl: "/images/hero-atelier.jpg",
        title: "Кресло 05",
        serviceTag: "Атмосфера",
        caption: "Спокойный темп и индивидуальный свет.",
      },
    ],
    servicesPricing: [
      { serviceSlug: "muzhskaya-strizhka", priceRub: 260000, durationMinutes: 60 },
      { serviceSlug: "skin-fade", priceRub: 230000, durationMinutes: 45 },
      { serviceSlug: "arhitektura-borody", priceRub: 190000, durationMinutes: 45 },
      { serviceSlug: "kompleks-noir-signature", priceRub: 410000, durationMinutes: 90 },
      { serviceSlug: "okantovka-i-ukladka", priceRub: 120000, durationMinutes: 30 },
    ],
  },
  {
    id: "barber-davron",
    slug: "davron-rahimov",
    chairNumber: "06",
    name: "Даврон Рахимов",
    grade: "Старший мастер",
    experienceYears: 7,
    rating: 4.95,
    reviewsCount: 91,
    photoUrl: "/images/barber-davron.jpg",
    shortBio:
      "Текстурный French Crop, рваные чёлки и лёгкие небрежные формы без тяжёлого стайлинга.",
    fullBio:
      "Даврон любит живую фактуру и динамичные короткие стрижки. Он точно прорабатывает массу волос филировочными и прямыми ножницами, чтобы укладка занимала меньше двух минут утром.",
    approach:
      "Минимум лака, максимум движения. Подбираю форму под реальный темп жизни, а не под одну фотографию.",
    specializations: ["French Crop", "Skin Fade", "Текстура", "Короткие стрижки"],
    daysOff: [5],
    workStartHour: 10,
    workEndHour: 22,
    lunchStartHour: 15,
    lunchEndHour: 16,
    portfolio: [
      {
        id: "p-davron-1",
        imageUrl: "/images/lookbook-3.jpg",
        title: "Textured Crop",
        serviceTag: "Skin Fade / Crop",
        caption: "Плотный текстурный верх с чистым градиентом по бокам.",
      },
      {
        id: "p-davron-2",
        imageUrl: "/images/lookbook-1.jpg",
        title: "Sharp Neckline",
        serviceTag: "Окантовка и укладка",
        caption: "Выверенная окантовка затылочной зоны.",
      },
      {
        id: "p-davron-3",
        imageUrl: "/images/atelier-space.jpg",
        title: "Лаунж NOIR & BLADE",
        serviceTag: "Атмосфера",
        caption: "Эспрессо и спокойная музыка перед визитом.",
      },
    ],
    servicesPricing: [
      { serviceSlug: "muzhskaya-strizhka", priceRub: 240000, durationMinutes: 60 },
      { serviceSlug: "skin-fade", priceRub: 220000, durationMinutes: 45 },
      { serviceSlug: "arhitektura-borody", priceRub: 180000, durationMinutes: 45 },
      { serviceSlug: "kompleks-noir-signature", priceRub: 380000, durationMinutes: 90 },
    ],
  },
  {
    id: "barber-sanzhar",
    slug: "sanzhar-kasymov",
    chairNumber: "07",
    name: "Санжар Касымов",
    grade: "Мастер ритуалов",
    experienceYears: 8,
    rating: 4.99,
    reviewsCount: 118,
    photoUrl: "/images/barber-sanzhar.jpg",
    shortBio:
      "Королевское бритьё, уход за кожей головы, камуфляж седины и восстанавливающие спа-компрессы.",
    fullBio:
      "Санжар превращает обычный визит в барбершоп в полноценный час отдыха. В его кресле — горячие льняные полотенца с натуральными маслами, глубокий детокс кожи и мягкое классическое бритьё.",
    approach:
      "Хороший сервис начинается с дыхания и температуры полотенца. Уходим от усталости — возвращаем свежий, собранный вид.",
    specializations: ["Королевское бритьё", "Детокс кожи", "Камуфляж седины", "Массаж головы"],
    daysOff: [6],
    workStartHour: 11,
    workEndHour: 22,
    lunchStartHour: 14,
    lunchEndHour: 15,
    portfolio: [
      {
        id: "p-sanzhar-1",
        imageUrl: "/images/lookbook-2.jpg",
        title: "Горячее полотенце",
        serviceTag: "Королевское бритьё",
        caption: "Двойное распаривание с маслами кедра и сандала.",
      },
      {
        id: "p-sanzhar-2",
        imageUrl: "/images/craft-razor.jpg",
        title: "Классический инструмент",
        serviceTag: "Инструмент",
        caption: "Латунная чаша, барсучий ворс и острая сталь.",
      },
      {
        id: "p-sanzhar-3",
        imageUrl: "/images/atelier-space.jpg",
        title: "Ритуальная зона",
        serviceTag: "Атмосфера",
        caption: "Приглушённый свет для полного расслабления.",
      },
    ],
    servicesPricing: [
      { serviceSlug: "korolevskoe-brite", priceRub: 250000, durationMinutes: 60 },
      { serviceSlug: "uhod-za-kozhey-golovy", priceRub: 200000, durationMinutes: 45 },
      { serviceSlug: "kamuflyazh-sediny", priceRub: 150000, durationMinutes: 30 },
      { serviceSlug: "arhitektura-borody", priceRub: 190000, durationMinutes: 45 },
      { serviceSlug: "polnyy-ritual-dzhentlmena", priceRub: 560000, durationMinutes: 120 },
    ],
  },
  {
    id: "barber-aziz",
    slug: "aziz-nazarov",
    chairNumber: "08",
    name: "Азиз Назаров",
    grade: "Старший мастер",
    experienceYears: 6,
    rating: 4.93,
    reviewsCount: 76,
    photoUrl: "/images/barber-aziz.jpg",
    shortBio:
      "Средняя длина, классический Slick Back, работа с волнистыми волосами и мягкий контур.",
    fullBio:
      "Азиз бережно работает со средними и длинными мужскими волосами, подчёркивая естественный объём и направление роста. Помогает подобрать уход и лёгкий финиш для сухого климата Ташкента.",
    approach:
      "Не навязываю форму против природы волос. Самая дорогая стрижка всегда выглядит так, будто её не старались уложить.",
    specializations: ["Slick Back", "Средняя длина", "Волнистые волосы", "Ножницы"],
    daysOff: [3],
    workStartHour: 10,
    workEndHour: 21,
    lunchStartHour: 13,
    lunchEndHour: 14,
    portfolio: [
      {
        id: "p-aziz-1",
        imageUrl: "/images/lookbook-3.jpg",
        title: "Swept-Back Classic",
        serviceTag: "Длинные волосы",
        caption: "Естественная укладка назад без жёсткого блеска.",
      },
      {
        id: "p-aziz-2",
        imageUrl: "/images/lookbook-2.jpg",
        title: "Финишный компресс",
        serviceTag: "Ритуал кожи и волос",
        caption: "Освежающее завершение каждой стрижки.",
      },
      {
        id: "p-aziz-3",
        imageUrl: "/images/hero-atelier.jpg",
        title: "Кресло 08",
        serviceTag: "Атмосфера",
        caption: "Свет и зеркало под правильным углом.",
      },
    ],
    servicesPricing: [
      { serviceSlug: "muzhskaya-strizhka", priceRub: 230000, durationMinutes: 60 },
      { serviceSlug: "strizhka-dlinnyh-volos", priceRub: 280000, durationMinutes: 75 },
      { serviceSlug: "okantovka-i-ukladka", priceRub: 120000, durationMinutes: 30 },
      { serviceSlug: "kompleks-noir-signature", priceRub: 370000, durationMinutes: 90 },
    ],
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    barberSlug: "artem-volkov",
    barberName: "Артём Волков",
    serviceName: "Авторская стрижка",
    clientName: "Денис Ковалёв",
    rating: 5,
    dateLabel: "18 дек 2026",
    comment:
      "Впервые за пять лет вышел из кресла без желания что-то поправить дома. Через три недели форма держится так же чисто, как в первый вечер. Отдельное удовольствие — свет и тишина.",
    adminReply: "Денис, благодарим за доверие. Ждём вас снова у кресла 01.",
  },
  {
    id: "rev-2",
    barberSlug: "ilya-sokolov",
    barberName: "Илья Соколов",
    serviceName: "Королевское бритьё",
    clientName: "Андрей Лебедев",
    rating: 5,
    dateLabel: "14 дек 2026",
    comment:
      "Настоящий мужской ритуал без пафоса. Горячие полотенца, плотная пена, абсолютно гладкая кожа без раздражения. За час полностью перезагрузился после перелёта.",
  },
  {
    id: "rev-3",
    barberSlug: "marat-karimov",
    barberName: "Марат Каримов",
    serviceName: "Skin Fade / Crop",
    clientName: "Руслан Ахметов",
    rating: 5,
    dateLabel: "11 дек 2026",
    comment:
      "Марат делает самый чистый переход в городе. Всё чётко по времени, запись через Telegram заняла буквально двадцать секунд, за час пришло напоминание.",
  },
  {
    id: "rev-4",
    barberSlug: "timur-orlov",
    barberName: "Тимур Орлов",
    serviceName: "Длинные волосы",
    clientName: "Егор Никитин",
    rating: 5,
    dateLabel: "07 дек 2026",
    comment:
      "Долго боялся идти в барбершоп с длиной ниже ушей — обычно все просят убрать под машинку. Тимур бережно снял лишний объём ножницами, волосы наконец лежат сами.",
  },
  {
    id: "rev-5",
    barberSlug: "artem-volkov",
    barberName: "Артём Волков",
    serviceName: "Комплекс Noir Signature",
    clientName: "Максим Фролов",
    rating: 5,
    dateLabel: "02 дек 2026",
    comment:
      "Эстетика пространства уровня бутика в Милане. Артём сразу понял задачу по двум словам, подобрал контур бороды под линию скул. Безупречно.",
  },
  {
    id: "rev-6",
    barberSlug: "ilya-sokolov",
    barberName: "Илья Соколов",
    serviceName: "Архитектура бороды",
    clientName: "Виктор Савин",
    rating: 5,
    dateLabel: "28 ноя 2026",
    comment:
      "Илья исправил асимметрию, которую мне оставили в другом месте, и посоветовал масло без навязчивого запаха. Теперь хожу только сюда.",
  },
  {
    id: "rev-7",
    barberSlug: "marat-karimov",
    barberName: "Марат Каримов",
    serviceName: "Комплекс Noir Signature",
    clientName: "Кирилл Громов",
    rating: 5,
    dateLabel: "23 ноя 2026",
    comment:
      "Очень удобно, что можно сразу увидеть ближайшие свободные окна на странице мастера и не ждать подтверждения по телефону.",
  },
  {
    id: "rev-8",
    barberSlug: "timur-orlov",
    barberName: "Тимур Орлов",
    serviceName: "Ритуал кожи и волос",
    clientName: "Олег Мельников",
    rating: 5,
    dateLabel: "19 ноя 2026",
    comment:
      "Брал детокс кожи головы вместе со стрижкой. После массажа с паровым полотенцем будто три часа поспал.",
  },
  {
    id: "rev-9",
    barberSlug: "rustam-azimov",
    barberName: "Рустам Азимов",
    serviceName: "Skin Fade / Crop",
    clientName: "Фаррух Юлдашев",
    rating: 5,
    dateLabel: "22 дек 2026",
    comment:
      "Рустам попал в форму с первого раза. Идеальный деловой силуэт и чёткий переход на висках, держится третью неделю.",
  },
  {
    id: "rev-10",
    barberSlug: "davron-rahimov",
    barberName: "Даврон Рахимов",
    serviceName: "Авторская стрижка",
    clientName: "Бекзод Камилов",
    rating: 5,
    dateLabel: "20 дек 2026",
    comment:
      "Просил живой crop без эффекта шлема — Даврон сделал ровно то, что было в голове, и показал, как укладывать за минуту.",
  },
  {
    id: "rev-11",
    barberSlug: "sanzhar-kasymov",
    barberName: "Санжар Касымов",
    serviceName: "Королевское бритьё",
    clientName: "Тимур Абдуллаев",
    rating: 5,
    dateLabel: "19 дек 2026",
    comment:
      "Лучший час за всю неделю. Горячий компресс, бережная рука, кожа абсолютно спокойная. Теперь хожу к Санжару перед каждой важной встречей.",
  },
  {
    id: "rev-12",
    barberSlug: "aziz-nazarov",
    barberName: "Азиз Назаров",
    serviceName: "Длинные волосы",
    clientName: "Сардор Мирзаев",
    rating: 5,
    dateLabel: "17 дек 2026",
    comment:
      "Наконец нашёл мастера в Ташкенте, который понимает волнистые волосы средней длины и не тянется сразу к машинке.",
  },
];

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

function deterministicBusy(seedStr: string): boolean {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 37 + seedStr.charCodeAt(i)) % 100;
  }
  return hash < 34;
}

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getBarberBySlug(slug: string): BarberProfile | undefined {
  return BARBERS.find((b) => b.slug === slug);
}

export function getMockPriceForBarber(barber: BarberProfile, service: ServiceItem): {
  priceRub: number;
  durationMinutes: number;
} {
  const override = barber.servicesPricing.find((p) => p.serviceSlug === service.slug);
  return {
    priceRub: override?.priceRub ?? service.priceRub,
    durationMinutes: override?.durationMinutes ?? service.durationMinutes,
  };
}

export function getMockScheduleForBarber(
  barberSlug: string,
  durationMinutes = 60,
  daysCount = 10,
): DayAvailability[] {
  const barber = getBarberBySlug(barberSlug) ?? BARBERS[0];
  const baseDate = new Date();
  baseDate.setHours(0, 0, 0, 0);

  const days: DayAvailability[] = [];

  for (let offset = 0; offset < daysCount; offset += 1) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + offset);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const dayOfWeek = d.getDay();
    const isDayOff = barber.daysOff.includes(dayOfWeek);

    const slots: SlotOption[] = [];
    if (!isDayOff) {
      const startMinutes = barber.workStartHour * 60;
      const endMinutes = barber.workEndHour * 60;
      const lunchStart = barber.lunchStartHour * 60;
      const lunchEnd = barber.lunchEndHour * 60;

      for (let m = startMinutes; m + durationMinutes <= endMinutes; m += 30) {
        const overlapsLunch = m < lunchEnd && m + durationMinutes > lunchStart;
        if (overlapsLunch) continue;

        const hh = String(Math.floor(m / 60)).padStart(2, "0");
        const mm = String(m % 60).padStart(2, "0");
        const time = `${hh}:${mm}`;

        const now = new Date();
        const isPastToday =
          offset === 0 && m <= now.getHours() * 60 + now.getMinutes() + 45;
        const busy = isPastToday || deterministicBusy(`${barber.slug}-${iso}-${time}`);

        slots.push({
          dateISO: iso,
          time,
          available: !busy,
        });
      }
    }

    days.push({
      dateISO: iso,
      weekdayShort: offset === 0 ? "Сег" : offset === 1 ? "Звт" : WEEKDAYS_RU[dayOfWeek],
      dayNumber: String(d.getDate()).padStart(2, "0"),
      monthShort: MONTHS_RU[d.getMonth()],
      isDayOff,
      slots,
    });
  }

  return days;
}

export function getNearestSlotLabel(barberSlug: string): string {
  const days = getMockScheduleForBarber(barberSlug, 60, 7);
  for (const day of days) {
    const first = day.slots.find((s) => s.available);
    if (first) {
      if (day.weekdayShort === "Сег") return `Сегодня · ${first.time}`;
      if (day.weekdayShort === "Звт") return `Завтра · ${first.time}`;
      return `${day.dayNumber} ${day.monthShort} · ${first.time}`;
    }
  }
  return "Уточнить окно";
}
