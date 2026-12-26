import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/site/ServiceDetail";
import { getService } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const service = getService("conference-papers")!;

export const metadata: Metadata = pageMetadata({
  title: service.metaTitle,
  description: service.metaDescription,
  path: "/conference-papers",
});

export default function ConferencePapersPage() {
  const data = getService("conference-papers");
  if (!data) notFound();
  return <ServiceDetail service={data} />;
}
