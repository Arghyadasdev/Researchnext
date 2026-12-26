import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/site/ServiceDetail";
import { getService } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const service = getService("book-chapters")!;

export const metadata: Metadata = pageMetadata({
  title: service.metaTitle,
  description: service.metaDescription,
  path: "/book-chapters",
});

export default function BookChaptersPage() {
  const data = getService("book-chapters");
  if (!data) notFound();
  return <ServiceDetail service={data} />;
}
