import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/site/ServiceDetail";
import { getService } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const service = getService("journal-research")!;

export const metadata: Metadata = pageMetadata({
  title: service.metaTitle,
  description: service.metaDescription,
  path: "/journal-research",
});

export default function JournalResearchPage() {
  const data = getService("journal-research");
  if (!data) notFound();
  return <ServiceDetail service={data} />;
}
