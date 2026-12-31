import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fait — gestionnaire de tâches",
  description:
    "Un carnet minimal pour noter ce qu’il reste à faire et barrer ce qui est fait.",
};

export const viewport: Viewport = {
  themeColor: "#eef3e8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
