import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/lib/providers";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION = "A verified, no-swipe matchmaker designed around the second date.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Lovera",
  description: DESCRIPTION,
  // What a shared link shows in chat apps and social feeds. The image is app/opengraph-image.tsx.
  openGraph: {
    type: "website",
    siteName: "Lovera",
    title: "Lovera · A matchmaker, not a feed",
    description: DESCRIPTION,
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lovera · A matchmaker, not a feed",
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fdf7f4" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
