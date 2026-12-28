export type BarberBookingItem = {
  id: string;
  token: string;
  startsAt: string;
  endsAt: string;
  priceRub: number;
  durationMinutes: number;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  source: "WEB" | "MINI_APP" | "ADMIN";
  comment: string | null;
  service: { id: string; name: string; slug: string };
  client: {
    id: string;
    name: string;
    phone: string;
    telegramUsername: string | null;
    myNote: string;
  };
};

export type BarberClientCard = {
  client: {
    id: string;
    name: string;
    phone: string;
    telegramUsername: string | null;
  };
  myNote: string;
  updatedAt: string | null;
  visits: Array<{
    id: string;
    startsAt: string;
    serviceName: string;
    barberName: string;
    isMine: boolean;
    priceRub: number;
    status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
    comment: string | null;
  }>;
};

export type BarberPortfolioItem = {
  id?: string;
  imageUrl: string;
  title: string;
  serviceTag: string;
  caption: string;
};

export type BarberProfileData = {
  id: string;
  slug: string;
  name: string;
  grade: string;
  chairNumber: string;
  photoUrl: string;
  shortBio: string;
  fullBio: string;
  approach: string;
  specializations: string[];
  portfolioItems: BarberPortfolioItem[];
};
