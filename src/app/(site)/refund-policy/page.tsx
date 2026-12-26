import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Refund & Cancellation Policy",
  description:
    "How cancellations, milestone payments, refunds, third-party costs, and quality concerns are handled for ResearchNest projects.",
  path: "/refund-policy",
});

const sections: LegalSection[] = [
  {
    id: "overview",
    heading: "Overview",
    paragraphs: [
      "We want every engagement to be clear and fair. This Refund & Cancellation Policy explains how cancellations and refunds are handled. If your written proposal contains different terms, the proposal will prevail for that project.",
    ],
  },
  {
    id: "before-work-begins",
    heading: "Before work begins",
    paragraphs: [
      "Submitting an enquiry is free and does not create a payment obligation. Fees become payable only under a written proposal or invoice you accept. If you cancel after paying an advance but before work has started, we will refund the unused amount after deducting any non-recoverable third-party costs and any assessment work already completed.",
    ],
  },
  {
    id: "cancellation-by-you",
    heading: "If you cancel a project",
    bullets: [
      "Notify us in writing at contact@researchnest.co.in, quoting your project code.",
      "You remain responsible for fees for milestones and deliverables completed or approved, and for work in progress up to the cancellation date.",
      "Any unused advance for work not yet performed will be refunded after reconciliation.",
      "Third-party costs already committed or paid on your behalf are non-refundable unless a provider refunds them to us.",
    ],
  },
  {
    id: "cancellation-by-us",
    heading: "If ResearchNest cannot continue",
    paragraphs: [
      "If we are unable to continue a project for reasons within our reasonable control and cannot complete the agreed scope, we will refund the unused portion of fees for deliverables not provided, after accounting for completed work and non-cancellable third-party costs. Where appropriate, we may agree a fair wind-down plan with you instead.",
    ],
  },
  {
    id: "milestone-payments",
    heading: "Milestone payments",
    paragraphs: [
      "Where fees are linked to milestones, each payment corresponds to the work described for that milestone. Fees for completed and approved milestones are not refundable. If you are dissatisfied with a deliverable, please raise it promptly under the quality-review process below.",
    ],
  },
  {
    id: "non-refundable-items",
    heading: "Non-refundable items",
    bullets: [
      "Third-party charges such as journal submission or publication fees, open-access fees, conference registration, book-processing charges, paid databases, translation, or courier costs.",
      "Work already completed and delivered, or milestones already approved.",
      "Urgent specialist resourcing or subscriptions committed specifically for your approved scope.",
      "Applicable taxes and payment-processing charges already incurred.",
    ],
  },
  {
    id: "quality-concerns",
    heading: "Quality concerns",
    paragraphs: [
      "If a deliverable does not materially match the agreed scope, let us know within 7 days of receiving it. We will review the concern in good faith and, where the scope was not met, re-perform or correct the affected work within the agreed scope at no additional professional fee. Refunds are not automatic where the work conforms to the approved scope and these terms.",
    ],
  },
  {
    id: "how-to-request",
    heading: "How to request a refund",
    paragraphs: [
      "Email contact@researchnest.co.in with your project code, the reason for the request, and any supporting details. We aim to acknowledge requests within 2 working days and to complete our review within 10 working days. Approved refunds are returned using the original payment method, subject to bank or payment-provider timelines.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      eyebrow="Refund & Cancellation Policy"
      title={
        <>
          Fair, clear, and <em>milestone-based.</em>
        </>
      }
      lead="How cancellations, refunds, and quality concerns are handled when you work with ResearchNest."
      updated="26 December 2026"
      sections={sections}
    />
  );
}
