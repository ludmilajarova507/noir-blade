export type ServiceCategorySlug = "haircuts" | "beard" | "rituals" | "combos";

export interface ServiceCategory {
  slug: ServiceCategorySlug | "all";
  label: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  index: string;
  name: string;
  category: ServiceCategorySlug;
  categoryLabel: string;
  description: string;
  durationMinutes: number;
  priceRub: number;
  imageUrl: string;
  included: string[];
  featured: boolean;
}

export interface PortfolioItem {
  id: string;
  imageUrl: string;
  title: string;
  serviceTag: string;
  caption: string;
}

export interface BarberServicePricing {
  serviceSlug: string;
  priceRub: number;
  durationMinutes: number;
}

export interface BarberProfile {
  id: string;
  slug: string;
  chairNumber: string;
  name: string;
  grade: string;
  experienceYears: number;
  rating: number;
  reviewsCount: number;
  photoUrl: string;
  shortBio: string;
  fullBio: string;
  approach: string;
  specializations: string[];
  daysOff: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
  workStartHour: number;
  workEndHour: number;
  lunchStartHour: number;
  lunchEndHour: number;
  portfolio: PortfolioItem[];
  servicesPricing: BarberServicePricing[];
}

export interface ReviewItem {
  id: string;
  barberSlug: string;
  barberName: string;
  serviceName: string;
  clientName: string;
  rating: number;
  dateLabel: string;
  comment: string;
  adminReply?: string;
}

export interface SlotOption {
  dateISO: string;
  time: string;
  available: boolean;
}

export interface DayAvailability {
  dateISO: string;
  weekdayShort: string;
  dayNumber: string;
  monthShort: string;
  isDayOff: boolean;
  slots: SlotOption[];
}

export interface ShopInfo {
  brand: string;
  tagline: string;
  address: string;
  metro: string;
  city: string;
  hours: string;
  phone: string;
  phoneHref: string;
  email: string;
  telegramUsername: string;
  telegramUrl: string;
  coordinates: string;
  lat: number;
  lng: number;
  yandexMapsUrl: string;
  twoGisUrl: string;
}
