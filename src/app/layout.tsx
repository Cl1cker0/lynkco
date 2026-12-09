import type { Metadata, Viewport } from "next";
import { Albert_Sans } from "next/font/google";
import "./globals.css";
import { siteBase } from "@/lib/og";

const albert = Albert_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-albert",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteBase),
};

export const viewport: Viewport = {
  themeColor: "#131313",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-BO" className={albert.variable} suppressHydrationWarning>
      <body>
        <script
          // Marca la página lista para JS antes del primer pintado: sin JS, todo se ve.
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js-ready')" }}
        />
        {children}
      </body>
    </html>
  );
}
