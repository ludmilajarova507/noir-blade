import { HeroSection } from "@/components/home/HeroSection";
import { MarqueeTicker } from "@/components/home/MarqueeTicker";
import { ServicesIndexSection } from "@/components/home/ServicesIndexSection";
import { BarbersShowcaseSection } from "@/components/home/BarbersShowcaseSection";
import { CraftManifestoSection } from "@/components/home/CraftManifestoSection";
import { ReviewsSliderSection } from "@/components/home/ReviewsSliderSection";
import { LocationSection } from "@/components/home/LocationSection";
import {
  getPublicBarbers,
  getPublicReviews,
  getPublicServices,
} from "@/lib/public-queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, barbers, reviews] = await Promise.all([
    getPublicServices(),
    getPublicBarbers(),
    getPublicReviews(),
  ]);

  return (
    <>
      <HeroSection services={services} barbers={barbers} />
      <MarqueeTicker />
      <ServicesIndexSection services={services} />
      <BarbersShowcaseSection barbers={barbers} />
      <CraftManifestoSection />
      <ReviewsSliderSection reviews={reviews} />
      <LocationSection />
    </>
  );
}
