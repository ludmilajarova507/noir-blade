import { HeroSection } from "@/components/home/HeroSection";
import { MarqueeTicker } from "@/components/home/MarqueeTicker";
import { ServicesIndexSection } from "@/components/home/ServicesIndexSection";
import { BarbersShowcaseSection } from "@/components/home/BarbersShowcaseSection";
import { CraftManifestoSection } from "@/components/home/CraftManifestoSection";
import { ReviewsSliderSection } from "@/components/home/ReviewsSliderSection";
import { LocationSection } from "@/components/home/LocationSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <MarqueeTicker />
      <ServicesIndexSection />
      <BarbersShowcaseSection />
      <CraftManifestoSection />
      <ReviewsSliderSection />
      <LocationSection />
    </>
  );
}
