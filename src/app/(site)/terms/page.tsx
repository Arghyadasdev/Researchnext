import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "Terms governing the use of the ResearchNest website and research guidance, editorial, analytical, and publication-preparation services.",
  path: "/terms",
});

const sections: LegalSection[] = [
  {
    id: "these-terms",
    heading: "These terms",
    paragraphs: [
      "These Terms of Service govern your use of researchnest.co.in and any research guidance, editorial, analytical, or publication-preparation services provided by ResearchNest. By using our website, submitting an enquiry, or confirming a written proposal, you agree to these terms.",
      "If you engage us on behalf of an institution or another person, you confirm that you are authorised to do so.",
    ],
  },
  {
    id: "our-services",
    heading: "Our services",
    paragraphs: [
      "ResearchNest provides professional research support within an agreed scope. We are not a university, journal, publisher, or conference organiser, and we do not make editorial or peer-review decisions.",
      "Information on this website, including service descriptions and indicative price ranges, is for general guidance and does not constitute a binding offer. The specific services we provide are those set out in a written proposal accepted by you.",
    ],
  },
  {
    id: "no-guarantee",
    heading: "No guarantee of acceptance or publication",
    paragraphs: [
      "Journal acceptance, peer-review outcomes, conference selection, publication, indexing, citations, and similar decisions are made independently by journals, conference committees, publishers, and indexing services. ResearchNest does not guarantee any of these outcomes, regardless of the support provided.",
    ],
  },
  {
    id: "proposals-and-scope",
    heading: "Proposals, scope, and changes",
    bullets: [
      "Every engagement begins with a written proposal describing the scope, deliverables, exclusions, schedule, fees, and review rounds.",
      "Work begins only after you confirm the proposal and, where applicable, pay any agreed advance.",
      "Any change to the scope, timeline, or deliverables should be agreed in writing and may require a revised quotation.",
      "Services not expressly included in the proposal are excluded. Third-party costs such as journal, open-access, conference, publisher, database, or translation fees are not included unless the proposal expressly states otherwise.",
    ],
  },
  {
    id: "your-responsibilities",
    heading: "Your responsibilities",
    bullets: [
      "Provide accurate, complete, and timely information, materials, data, and instructions needed for the work.",
      "Ensure that all data, sources, images, and documents you share are genuine, lawfully obtained, and free from restrictions that would prevent the agreed use.",
      "Obtain any required ethics approvals, permissions, consents, or institutional clearances for your research.",
      "Review and verify all outputs, including references, analyses, tables, figures, and formatting, before submission or publication.",
      "Remain responsible for final approval and for complying with institutional, funder, journal, conference, and publisher requirements.",
    ],
  },
  {
    id: "research-integrity",
    heading: "Research integrity and acceptable use",
    paragraphs: [
      "We support responsible scholarly work. We do not provide fabricated research or data, falsified results, plagiarism, purchased authorship, impersonation, undisclosed ghostwriting, or guaranteed publication. All work must be based on genuine sources, accurate records, and transparent contributions.",
      "We may decline or stop work if a request would require research misconduct or would breach applicable laws, regulations, or publication ethics. In such cases, fees for work already performed remain payable.",
    ],
  },
  {
    id: "fees",
    heading: "Fees and payment",
    paragraphs: [
      "Fees, payment milestones, and any applicable taxes are set out in your written proposal or invoice. Unless expressly stated, fees are exclusive of taxes and third-party costs. Work may be paused if agreed payments are not received on time.",
    ],
  },
  {
    id: "timelines-and-revisions",
    heading: "Timelines, revisions, and communication",
    paragraphs: [
      "We use reasonable professional efforts to meet agreed timelines, which depend on timely responses, materials, and approvals from you. Review rounds and revision support are limited to those stated in the proposal; additional rounds or changed requirements may be quoted separately.",
    ],
  },
  {
    id: "intellectual-property",
    heading: "Intellectual property and confidentiality",
    paragraphs: [
      "You retain ownership of your original research, data, ideas, and materials. On full payment of the agreed fees, you may use the agreed deliverables for your research and publication purposes. ResearchNest does not claim authorship of your scholarly work.",
      "Each party will keep the other\u2019s confidential information private and use it only for the engagement, except where disclosure is required by law.",
    ],
  },
  {
    id: "liability",
    heading: "Limitation of liability",
    paragraphs: [
      "To the fullest extent permitted by law, ResearchNest is not liable for indirect, incidental, special, or consequential losses, loss of opportunity, or losses arising from publication decisions or from third-party guidelines, tools, or services. Our total aggregate liability arising from a project is limited to the professional fees paid to us for that project.",
      "Nothing in these terms excludes or limits liability that cannot lawfully be excluded or limited.",
    ],
  },
  {
    id: "termination",
    heading: "Suspension and termination",
    paragraphs: [
      "Either party may end an engagement in writing. Fees for work completed and non-cancellable commitments up to the termination date remain payable. We may suspend or terminate services for non-payment, unlawful instructions, or requests that conflict with our research-integrity commitments.",
    ],
  },
  {
    id: "governing-law",
    heading: "Governing law and changes",
    paragraphs: [
      "These terms are governed by the laws of India, and the courts of India have jurisdiction, unless a written proposal provides otherwise. We may update these terms on this website; the version in effect when you confirm a proposal applies to that engagement.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms of Service"
      title={
        <>
          Clear expectations, <em>from the start.</em>
        </>
      }
      lead="These terms explain how ResearchNest works with you, what you can expect from us, and what remains the researcher's responsibility."
      updated="26 December 2026"
      sections={sections}
    />
  );
}
