import type { Metadata } from "next";
import { ServicesCatalog } from "@/components/services/ServicesCatalog";
import { getPublicBarbers, getPublicServices } from "@/lib/public-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Услуги и цены — NOIR & BLADE",
  description: "Авторские стрижки, архитектура бороды, королевское бритьё и комплексные ритуалы.",
};

export default async function ServicesPage() {
  const [services, barbers] = await Promise.all([
    getPublicServices(),
    getPublicBarbers(),
  ]);

  return (
    <div className="min-h-screen bg-[#050505] pb-28 pt-32 text-[#EDE6D6] sm:pt-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <header className="mb-14 max-w-3xl space-y-4">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A46B]">
            ■ ПРЕЙСКУРАНТ · {services.length} РИТУАЛОВ
          </p>
          <h1 className="font-serif text-[clamp(2.8rem,6vw,5.4rem)] font-light leading-[0.95] tracking-[-0.025em]">
            Услуги и <span className="italic text-[#C9A46B]">стоимость</span>.
          </h1>
          <p className="text-sm leading-relaxed text-[#EDE6D6]/72 sm:text-base">
            В каждую услугу включены консультация по форме, мытьё головы, уход и
            финальная укладка. Точная цена может отличаться у арт-директора.
          </p>
        </header>

        <ServicesCatalog services={services} barbers={barbers} />
      </div>
    </div>
  );
}
