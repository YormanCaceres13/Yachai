import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YACHAI | Sabiduría en tus manos",
  description:
    "Artesanías únicas creadas por manos con toda una vida de saberes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
