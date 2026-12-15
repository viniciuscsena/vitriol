import type { Metadata } from "next";
import type { ReactNode } from "react";
import { t } from "@/presentation/shared/i18n/pt-BR";
import "./globals.css";

export const metadata: Metadata = {
  title: t.app.name,
  description: t.app.description,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
