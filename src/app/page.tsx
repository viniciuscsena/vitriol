import { t } from "@/presentation/shared/i18n/pt-BR";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="font-semibold text-3xl">{t.app.name}</h1>
      <p className="text-neutral-500">{t.home.placeholder}</p>
    </main>
  );
}
