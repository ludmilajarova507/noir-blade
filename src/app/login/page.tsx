import { ModulePlaceholder } from "@/components/ui/ModulePlaceholder";

export default function LoginPage() {
  return (
    <ModulePlaceholder
      badge="■ АВТОРИЗАЦИЯ"
      title="Вход для команды"
      description="Единый вход по логину и паролю (JWT в httpOnly cookie, RBAC для ролей ADMIN и BARBER) будет подключён на Шаге 3 вместе с Neon PostgreSQL и Prisma ORM."
      stepLabel="Шаг 3"
    />
  );
}
