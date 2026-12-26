import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "NOIR & BLADE — Премиальный барбершоп-ателье на Малой Бронной",
  description:
    "Авторские мужские стрижки, архитектура бороды, королевское бритьё и онлайн-запись без ожидания на сайте и в Telegram Mini App.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="dark">
      <body className="min-h-screen bg-[#050505] text-[#EDE6D6] antialiased selection:bg-[#C9A46B] selection:text-[#050505]">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
