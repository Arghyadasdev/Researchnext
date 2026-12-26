import type { Metadata, Viewport } from "next";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import { SITE_URL, CONTACT_EMAIL } from "@/lib/format";
import { SITE_DESCRIPTION } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ResearchNest | Journal Papers, Book Chapters & Conference Research Support",
    template: "%s | ResearchNest",
  },
  description: SITE_DESCRIPTION,
  applicationName: "ResearchNest",
  authors: [{ name: "ResearchNest", url: SITE_URL }],
  creator: "ResearchNest",
  keywords: [
    "academic research support",
    "journal manuscript editing",
    "research methodology consultation",
    "literature review guidance",
    "academic book chapter editing",
    "conference paper preparation",
    "research paper formatting",
    "academic data analysis support",
    "manuscript submission support",
    "scholarly publication guidance",
  ],
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "ResearchNest",
    title: "ResearchNest | From Research Idea to Publication-Ready Work",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "ResearchNest | From Research Idea to Publication-Ready Work",
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  other: {
    "contact:email": CONTACT_EMAIL,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b2238",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
