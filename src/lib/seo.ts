import type { Metadata } from "next";
import { SITE_URL } from "@/lib/format";

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}

export function pageMetadata({ title, description, path, noIndex }: PageMetaInput): Metadata {
  const canonical = path === "/" ? "/" : path;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonical,
      siteName: "ResearchNest",
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export const SITE_DESCRIPTION =
  "ResearchNest offers academic research guidance, journal manuscript support, book chapter development, conference paper preparation, editing, analysis support, and publication-readiness services.";

export const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "ResearchNest",
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  email: "contact@researchnest.co.in",
  areaServed: "IN",
  slogan: "From Research Idea to Publication-Ready Work.",
  knowsAbout: [
    "Academic research support",
    "Journal manuscript editing",
    "Research methodology consultation",
    "Literature review guidance",
    "Book chapter development",
    "Conference paper preparation",
    "Research paper formatting",
    "Academic data analysis support",
  ],
};
