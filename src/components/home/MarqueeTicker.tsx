const MARQUEE_ITEMS = [
  "Авторская стрижка ножницами",
  "Королевское бритьё",
  "Архитектура бороды",
  "Ритуал горячего полотенца",
  "Бесшовный Skin Fade",
  "Детокс кожи головы",
  "Японская дамасская сталь",
  "Эспрессо и тишина",
];

export function MarqueeTicker() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-label="Основные направления ателье"
      className="relative overflow-hidden border-y border-white/10 bg-[#070605] py-5"
    >
      <div className="flex w-max animate-[marquee_38s_linear_infinite] items-center gap-10">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10 whitespace-nowrap">
            <span className="font-serif text-2xl italic font-light tracking-[-0.01em] text-[#EDE6D6]/85 sm:text-3xl">
              {label}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#C9A46B]/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
