import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/site/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How ResearchNest collects, uses, stores, and protects personal information shared through research enquiries, project communications, and file uploads.",
  path: "/privacy-policy",
});

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    heading: "Who we are",
    paragraphs: [
      "ResearchNest (\u201cResearchNest\u201d, \u201cwe\u201d, \u201cus\u201d) provides academic research guidance, editorial support, and publication-readiness services through researchnest.co.in. This Privacy Policy explains how we collect, use, share, and protect personal information when you visit our website, submit an enquiry, or work with us on a project.",
      "For privacy requests or questions, contact us at contact@researchnest.co.in.",
    ],
  },
  {
    id: "information-we-collect",
    heading: "Information we collect",
    bullets: [
      "Enquiry details you choose to share, including your name, email address, institution or organisation, research discipline, service required, topic or working title, current research stage, target journal, conference or publisher, expected deadline, approximate budget, project description, and any optional file you upload.",
      "Project and communication records, such as proposals, agreed scopes, milestones, shared documents, messages, file versions, and email correspondence.",
      "Technical and security information, such as your IP address and basic request details used for spam protection, rate limiting, and server security.",
      "A strictly necessary session cookie for authorised team members signing in to the ResearchNest admin workspace. We do not use advertising cookies or third-party tracking cookies by default.",
    ],
  },
  {
    id: "how-we-use-information",
    heading: "How we use information",
    bullets: [
      "To review and respond to your enquiry, assess scope and feasibility, and suggest an appropriate next step.",
      "To prepare proposals, manage projects, deliver agreed services, share files, and send project updates.",
      "To send transaction-related emails such as enquiry acknowledgements and milestone notifications.",
      "To maintain the security and integrity of our website, prevent spam or abuse, and keep necessary business records.",
      "To meet legal, accounting, or regulatory obligations.",
    ],
  },
  {
    id: "lawful-basis",
    heading: "When we process information",
    paragraphs: [
      "We process enquiry information on the basis of your consent and to take steps you request before entering into a contract. Once you engage us, we process project information to perform our agreement with you. We may also process limited information for our legitimate interests in operating, securing, and improving our services, or where required by law.",
    ],
  },
  {
    id: "emails",
    heading: "Email communications",
    paragraphs: [
      "When you submit an enquiry, we send you an acknowledgement and send an internal notification to our team. If you become a client, we may send project updates, milestone alerts, and file notifications connected with your engagement. These are service messages, not marketing. We may use reputable email delivery providers to send them.",
    ],
  },
  {
    id: "files-and-confidentiality",
    heading: "File uploads and confidentiality",
    paragraphs: [
      "Uploaded files are stored privately outside the public website and are accessible only to authorised team members. Deliverables intended for a client may be shared through a private project tracker link. You should not upload passwords, unnecessary personal identifiers, or confidential participant data unless a secure transfer method has been agreed with us in advance.",
      "We treat project materials as confidential and use them only for the agreed engagement, subject to any separate written confidentiality terms.",
    ],
  },
  {
    id: "sharing",
    heading: "How we share information",
    paragraphs: [
      "We do not sell personal information. We share it only with service providers who help us operate our website and deliver services (for example, hosting, email delivery, file storage, and IT support), under appropriate confidentiality and security obligations. We may also disclose information where required by law, to protect our legal rights, or as part of a business reorganisation.",
    ],
  },
  {
    id: "retention",
    heading: "How long we keep information",
    paragraphs: [
      "Enquiry records are kept only as long as needed to respond to your request and maintain reasonable business records. Project records are kept for the duration of the engagement and afterwards as required for legal, tax, or professional-record purposes. You may ask us to delete information that we are not required to retain.",
    ],
  },
  {
    id: "security",
    heading: "How we protect information",
    paragraphs: [
      "We use reasonable technical and organisational measures, including encrypted HTTPS connections, restricted access to the admin workspace, hashed passwords, private file storage, and validation of uploaded files. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    id: "your-rights",
    heading: "Your choices and rights",
    bullets: [
      "Request access to the personal information we hold about you.",
      "Ask us to correct inaccurate or incomplete information.",
      "Request deletion of information, subject to legal or contractual retention needs.",
      "Withdraw consent for future communications, without affecting work already carried out.",
      "Raise a concern with us first so we can try to resolve it; you may also contact the applicable data protection authority in your jurisdiction.",
    ],
    paragraphs: [
      "To exercise any of these choices, email contact@researchnest.co.in with enough detail for us to identify your enquiry or project.",
    ],
  },
  {
    id: "changes",
    heading: "Changes to this policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. The revised version will be posted on this page with a new \u201cLast updated\u201d date.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      eyebrow="Privacy Policy"
      title={
        <>
          Your information, handled with <em>care and clarity.</em>
        </>
      }
      lead="This Privacy Policy explains what we collect when you enquire or work with ResearchNest, how we use it, and the choices available to you."
      updated="26 December 2026"
      sections={sections}
    />
  );
}
