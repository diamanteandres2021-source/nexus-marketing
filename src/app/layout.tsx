import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NEXUS — Agencia Creativa Digital",
  description: "Impulsamos ideas, conectamos el éxito.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
