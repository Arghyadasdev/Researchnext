export interface AreaOfSupport {
  title: string;
  points: string[];
}

export interface ServiceContent {
  slug: string;
  number: string;
  navLabel: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  titleAccent: string;
  tagline: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  priceRange: string;
  timeline: string;
  bestFor: string;
  ctaLabel: string;
  areasTitle: string;
  areasIntro: string;
  areas: AreaOfSupport[];
  deliverablesTitle: string;
  deliverablesIntro: string;
  deliverables: Array<{ title: string; text: string }>;
  noteTitle: string;
  note: string;
  structure?: { title: string; intro: string; items: string[] };
}

export const SERVICE_PAGES: ServiceContent[] = [
  {
    slug: "journal-research",
    number: "01",
    navLabel: "Journal Research",
    shortLabel: "Journal papers",
    eyebrow: "Journal research paper support",
    title: "Journal Research Paper Support",
    titleAccent: "from question to submission-ready manuscript.",
    tagline: "From research question to a submission-ready manuscript.",
    intro:
      "A strong journal manuscript is built on a relevant research question, a defensible methodology, reliable evidence, and clear academic communication. ResearchNest provides structured research-development and manuscript-support services tailored to the stage and requirements of your work.",
    metaTitle: "Journal Research Paper Support",
    metaDescription:
      "Structured journal manuscript support: research planning, literature review guidance, methodology consultation, data-analysis support, academic editing, formatting, and submission-readiness checks.",
    priceRange: "₹30,000 – ₹75,000",
    timeline: "Typically 4–10 weeks, scoped to your manuscript",
    bestFor: "Original research, review articles, and revised journal manuscripts",
    ctaLabel: "Discuss Your Journal Paper",
    areasTitle: "Support across the manuscript journey",
    areasIntro:
      "Use one area of support or combine several into a coordinated project. Every engagement begins with a clear scope and written proposal.",
    areas: [
      {
        title: "Research topic and question development",
        points: [
          "Narrowing a broad subject into a researchable question.",
          "Defining objectives, scope, and potential contribution.",
          "Identifying feasibility and evidence requirements.",
        ],
      },
      {
        title: "Literature review support",
        points: [
          "Developing search concepts and keyword strategies.",
          "Organising relevant literature and research themes.",
          "Identifying gaps cautiously and documenting sources.",
          "Structuring a literature review or evidence synthesis.",
        ],
      },
      {
        title: "Research design and methodology consultation",
        points: [
          "Qualitative, quantitative, and mixed-methods design guidance.",
          "Sampling, instruments, variables, and data-collection planning.",
          "Method selection and limitations.",
          "Relevant reporting-guideline checks where applicable.",
        ],
      },
      {
        title: "Data and analysis support",
        points: [
          "Reviewing researcher-provided datasets and codebooks.",
          "Statistical or qualitative analysis consultation, where agreed.",
          "Tables, figures, interpretation, and reproducibility checks.",
          "No invented, altered, or fabricated results.",
        ],
      },
      {
        title: "Manuscript development and editing",
        points: [
          "Structure and argument review.",
          "Academic language and clarity editing.",
          "Abstract, title, keywords, and conclusion refinement.",
          "Citation and reference consistency checks.",
        ],
      },
      {
        title: "Journal selection and submission readiness",
        points: [
          "Comparing journal scope and author instructions.",
          "Formatting to the selected journal's requirements.",
          "Cover-letter drafting support based on accurate project details.",
          "Submission checklist and response-to-reviewer guidance.",
        ],
      },
    ],
    deliverablesTitle: "What you may receive",
    deliverablesIntro:
      "Deliverables are agreed in writing before work begins. Depending on your approved scope, they may include:",
    deliverables: [
      { title: "Research plan", text: "A focused question, objectives, scope, and feasibility notes." },
      { title: "Literature-search strategy", text: "Search concepts, keywords, databases, and inclusion logic." },
      { title: "Methodology review", text: "Design feedback, limitations, and reporting-guideline checks." },
      { title: "Analysis report", text: "Based only on researcher-provided, lawfully collected data." },
      { title: "Edited manuscript", text: "Structural and language editing that preserves your voice and findings." },
      { title: "Formatted tables & figures", text: "Clean, consistent presentation aligned to journal requirements." },
      { title: "Reference audit", text: "Citation consistency and reference-list checks." },
      { title: "Journal-fit shortlist", text: "A considered comparison of scope, guidelines, and fit." },
      { title: "Submission checklist", text: "A practical pre-submission review of required items." },
    ],
    noteTitle: "Important note",
    note: "Journal selection and manuscript preparation do not guarantee peer-review acceptance or publication. Editorial decisions are made independently by journals.",
    structure: undefined,
  },
  {
    slug: "book-chapters",
    number: "02",
    navLabel: "Book Chapters",
    shortLabel: "Book chapters",
    eyebrow: "Academic book chapter support",
    title: "Academic Book Chapter Development & Support",
    titleAccent: "with a clear argument and scholarly foundation.",
    tagline: "Build a chapter with a clear argument and scholarly foundation.",
    intro:
      "A successful academic chapter needs a well-defined theme, a logical structure, credible sources, and consistency with the editor's or publisher's requirements. ResearchNest helps authors plan, organise, review, and refine chapter manuscripts.",
    metaTitle: "Academic Book Chapter Development & Support",
    metaDescription:
      "Academic book chapter support: topic refinement, chapter outlines, literature and framework review, developmental editing, citation checks, publisher formatting, and submission-readiness review.",
    priceRange: "₹20,000 – ₹55,000",
    timeline: "Typically 3–8 weeks, depending on length and publisher rules",
    bestFor: "Edited-volume chapters, handbook entries, and monograph chapters",
    ctaLabel: "Plan Your Book Chapter",
    areasTitle: "Areas of support",
    areasIntro:
      "Support is shaped around your chapter type, publisher guidelines, and the stage of your draft.",
    areas: [
      {
        title: "Chapter focus & scope",
        points: [
          "Chapter topic refinement and scope definition.",
          "Chapter outline, headings, and section flow.",
        ],
      },
      {
        title: "Scholarly foundations",
        points: [
          "Literature identification and source organisation.",
          "Conceptual or theoretical framework review.",
          "Research-based discussion and synthesis guidance.",
        ],
      },
      {
        title: "Development & language",
        points: [
          "Academic language, coherence, and developmental editing.",
          "Citation style and reference-list consistency.",
        ],
      },
      {
        title: "Publisher requirements",
        points: [
          "Tables, figures, captions, and permissions checklist.",
          "Formatting to the supplied publisher or editor guidelines.",
        ],
      },
      {
        title: "Final review",
        points: ["Final proof and submission-readiness review."],
      },
    ],
    deliverablesTitle: "What you may receive",
    deliverablesIntro:
      "Depending on the agreed scope, chapter support may include:",
    deliverables: [
      { title: "Refined chapter outline", text: "Headings, section flow, and a clear central argument." },
      { title: "Literature & source map", text: "Organised sources and a coherent conceptual base." },
      { title: "Developed chapter", text: "Developmental and language editing that keeps your contribution central." },
      { title: "Reference & citation check", text: "Consistency across in-text citations and the reference list." },
      { title: "Tables, figures & permissions checklist", text: "Captions, numbering, and reuse permissions tracked." },
      { title: "Publisher-formatted chapter", text: "Aligned to the supplied editor or publisher guidelines." },
      { title: "Submission-readiness summary", text: "Remaining checks and a clean handover." },
    ],
    noteTitle: "Publisher requirements come first",
    note: "Exact chapter structure, length, citation style, and file format depend on the publisher's or editor's instructions. We format to the guidelines you supply and flag anything that needs your confirmation.",
    structure: {
      title: "A typical chapter structure",
      intro:
        "The exact structure depends on the publisher's instructions and chapter type. A common structure may include:",
      items: [
        "Title and author details",
        "Abstract or chapter overview, if requested",
        "Keywords",
        "Introduction and context",
        "Literature or conceptual background",
        "Main thematic sections or research approach",
        "Discussion and implications",
        "Conclusion and future directions",
        "References",
        "Tables, figures, appendices, or disclosures, where required",
      ],
    },
  },
  {
    slug: "conference-papers",
    number: "03",
    navLabel: "Conference Papers",
    shortLabel: "Conference papers",
    eyebrow: "Conference paper preparation & support",
    title: "Conference Paper Preparation & Support",
    titleAccent: "and present your research with clarity.",
    tagline: "Present your research with clarity and confidence.",
    intro:
      "Conference papers often have specific word limits, templates, deadlines, and presentation requirements. ResearchNest helps researchers shape a focused contribution and prepare materials that follow the event's stated guidelines.",
    metaTitle: "Conference Paper Preparation & Support",
    metaDescription:
      "Conference paper support: track alignment, abstract refinement, paper structure, results presentation, conference formatting, poster and slide support, and submission-readiness checks.",
    priceRange: "₹15,000 – ₹40,000",
    timeline: "Typically 1–4 weeks, built around your submission deadline",
    bestFor: "Conference proceedings, extended abstracts, posters, and presentations",
    ctaLabel: "Prepare Your Conference Paper",
    areasTitle: "Areas of support",
    areasIntro:
      "From the call for papers to the presentation room, support follows the event's own rules and deadlines.",
    areas: [
      {
        title: "Align with the call",
        points: [
          "Conference theme and track alignment review.",
          "Abstract development and refinement.",
          "Research question, objectives, and contribution review.",
        ],
      },
      {
        title: "Shape the paper",
        points: [
          "Paper structure and argument development.",
          "Methodology and results presentation support.",
          "Tables, charts, and figure formatting.",
        ],
      },
      {
        title: "Format & polish",
        points: [
          "Conference template and citation-style formatting.",
          "Language and technical editing.",
        ],
      },
      {
        title: "Present & submit",
        points: [
          "Poster, presentation-slide, and speaker-note support.",
          "Submission checklist and revision support.",
        ],
      },
    ],
    deliverablesTitle: "Possible deliverables",
    deliverablesIntro:
      "Only the items included in your agreed scope are delivered. A typical conference engagement may include:",
    deliverables: [
      { title: "Edited conference abstract", text: "Focused, clear, and aligned with the track." },
      { title: "Structured conference manuscript", text: "Edited for clarity, flow, and the event template." },
      { title: "Formatted references, tables & figures", text: "Consistent with the conference citation style." },
      { title: "Poster or slide deck", text: "If included in the agreed scope, built from your content." },
      { title: "Submission-readiness checklist", text: "A clear list of files and checks before you submit." },
    ],
    noteTitle: "Deadlines are part of the scope",
    note: "Conference deadlines, templates, and review formats vary widely. Share the call or author guidelines with your enquiry so the scope and timeline reflect the event's actual requirements.",
    structure: undefined,
  },
];

export function getService(slug: string): ServiceContent | undefined {
  return SERVICE_PAGES.find((service) => service.slug === slug);
}

export const ADDITIONAL_SERVICES = [
  {
    title: "Research topic consultation",
    text: "Scope, objectives, feasibility, and research questions.",
    tag: "Planning",
  },
  {
    title: "Literature review guidance",
    text: "Search strategy, source organisation, synthesis structure.",
    tag: "Evidence",
  },
  {
    title: "Methodology consultation",
    text: "Research design, sampling, instruments, and limitations.",
    tag: "Design",
  },
  {
    title: "Data analysis support",
    text: "Analysis of legitimate, researcher-provided data.",
    tag: "Analysis",
  },
  {
    title: "Academic editing",
    text: "Grammar, clarity, flow, and scholarly tone.",
    tag: "Writing",
  },
  {
    title: "Manuscript formatting",
    text: "Journal, conference, or publisher template compliance.",
    tag: "Production",
  },
  {
    title: "Reference management",
    text: "Citation consistency and bibliography checks.",
    tag: "Production",
  },
  {
    title: "Journal-fit assessment",
    text: "Scope comparison and author-guideline review.",
    tag: "Submission",
  },
  {
    title: "Revision support",
    text: "Help interpreting reviewer comments and planning revisions.",
    tag: "Revision",
  },
  {
    title: "Research presentation",
    text: "Academic posters, slides, and presentation structure.",
    tag: "Presentation",
  },
];

export interface ProcessStep {
  number: string;
  title: string;
  short: string;
  description: string;
  receive: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Tell Us About Your Research",
    short: "Share your research context and goals.",
    description:
      "Share your topic, discipline, research stage, target journal, conference, or publisher (if known), deadline, and available files. If you only have an idea, that is a perfectly good place to start.",
    receive: "A clear brief of what you have and what you need.",
  },
  {
    number: "02",
    title: "Scope and Feasibility Review",
    short: "We assess fit, evidence, and timeline.",
    description:
      "We assess the requested work, available evidence and data, technical requirements, and whether the proposed timeline is realistic. If something is outside what we can responsibly support, we will tell you.",
    receive: "An honest view of what is feasible.",
  },
  {
    number: "03",
    title: "Proposal and Milestones",
    short: "A written plan before any work begins.",
    description:
      "You receive a written proposal describing the scope, deliverables, exclusions, schedule, fees, and review rounds. Work begins only after you review and confirm it.",
    receive: "Scope, deliverables, timeline, fees, and review rounds in writing.",
  },
  {
    number: "04",
    title: "Research Support and Development",
    short: "Agreed work, developed step by step.",
    description:
      "Work proceeds through agreed milestones. You remain involved in research decisions, supply or verify the underlying evidence, and review outputs along the way.",
    receive: "Milestone outputs and opportunities to review and steer.",
  },
  {
    number: "05",
    title: "Quality and Compliance Review",
    short: "Structure, language, references, formatting.",
    description:
      "We check the agreed items, such as structure, language, references, formatting, reporting requirements, and submission documents.",
    receive: "A quality-checked package and a clear record of checks.",
  },
  {
    number: "06",
    title: "Handover and Next-Step Guidance",
    short: "Final files and a clear way forward.",
    description:
      "You receive the agreed files and a handover summary. If requested, further revision or submission support can be scoped separately.",
    receive: "Final files, handover summary, and next-step recommendations.",
  },
];

export interface PackageInfo {
  name: string;
  price: string;
  priceNote: string;
  forWhom: string;
  features: string[];
  featured?: boolean;
}

export const PACKAGES: PackageInfo[] = [
  {
    name: "Foundation",
    price: "Starting at ₹15,000",
    priceNote: "Defined, limited-scope support",
    forWhom: "For a clearly bounded research-support requirement.",
    features: [
      "Initial consultation and scope assessment",
      "Research question or abstract feedback",
      "Outline or structure recommendations",
      "A defined editing or formatting deliverable",
      "One agreed review round",
    ],
  },
  {
    name: "Development",
    price: "₹30,000 – ₹60,000",
    priceNote: "Manuscript or chapter development",
    forWhom: "For a more involved manuscript or chapter project.",
    featured: true,
    features: [
      "Research planning and literature strategy",
      "Methodology or structure consultation",
      "Manuscript review and developmental editing",
      "Reference and formatting checks",
      "Agreed milestone reviews",
    ],
  },
  {
    name: "Advanced",
    price: "₹60,000 – ₹1,00,000+",
    priceNote: "Complex or specialist projects",
    forWhom: "For complex projects requiring substantial specialist input.",
    features: [
      "Extended research-design consultation",
      "Complex literature or evidence-synthesis support",
      "Researcher-provided data analysis support",
      "Detailed manuscript development and editing",
      "Publication-guideline and submission-readiness review",
      "Multiple milestones and agreed revision rounds",
    ],
  },
];

export const PRICING_TABLE = [
  { service: "Initial research consultation and project assessment", price: "₹15,000 onwards" },
  { service: "Conference paper support", price: "₹15,000 – ₹40,000" },
  { service: "Academic book chapter support", price: "₹20,000 – ₹55,000" },
  { service: "Journal manuscript development and support", price: "₹30,000 – ₹75,000" },
  { service: "Advanced empirical or specialised research support", price: "₹50,000 – ₹1,00,000+" },
  { service: "Complex systematic review or advanced analysis support", price: "₹60,000 – ₹1,00,000+" },
  { service: "Editing, formatting, or reference audit only", price: "Custom quote" },
];

export const PRICING_FACTORS = [
  "Research discipline and the specialist expertise required",
  "Original research, review, conceptual, or empirical format",
  "Manuscript length and current completion stage",
  "Literature-search and evidence-synthesis requirements",
  "Data availability, analysis complexity, and software needs",
  "Journal, conference, or publisher guidelines",
  "Number of figures, tables, references, and supplementary files",
  "Timeline, urgency, and number of revision rounds",
];

export const PRICING_TRANSPARENCY = [
  "The final scope, deliverables, timeline, and payment milestones are confirmed in writing.",
  "Journal publication charges, conference registration, book processing charges, open-access fees, paid databases, translation, and other third-party expenses are not included unless expressly stated.",
  "Taxes, if applicable, will be shown in the quotation or invoice.",
  "No package guarantees acceptance, indexing, citations, or publication.",
  "Any change in scope may require a revised quotation.",
];

export const PRICING_FACTORS_NOTE =
  "The ranges above are indicative planning estimates, not fixed quotations. Every project receives a written scope and quote after an initial assessment. Our indicative professional-service pricing starts at ₹15,000 and may extend to ₹1,00,000 or more for advanced, technically demanding projects.";

export const VALUES = [
  { title: "Integrity before shortcuts", text: "We do the work the right way, even when no one is checking." },
  { title: "Evidence before claims", text: "Recommendations rest on sources, data, and reasoned judgment." },
  { title: "Clarity before complexity", text: "Plain scope, plain timelines, and plain communication." },
  { title: "Collaboration before misrepresentation", text: "Your contribution stays visible, accurate, and yours." },
  { title: "Quality through a documented process", text: "Checks are planned, recorded, and transparent." },
];

export const INTEGRITY_PRINCIPLES = [
  {
    title: "Originality",
    text: "Sources must be properly acknowledged. We do not knowingly reproduce another person's work as original.",
  },
  {
    title: "Accurate evidence",
    text: "Data, results, images, and references must not be fabricated, falsified, or misleadingly altered.",
  },
  {
    title: "Transparent authorship",
    text: "Authorship must reflect actual scholarly contributions and the relevant journal or publisher policy.",
  },
  {
    title: "Researcher accountability",
    text: "The researcher verifies the work, approves the final manuscript, and complies with institutional and publication requirements.",
  },
  {
    title: "Ethical approvals",
    text: "Projects involving human participants, animals, sensitive data, or regulated research must have the necessary approvals and permissions.",
  },
  {
    title: "Confidentiality",
    text: "Project materials are handled according to an agreed confidentiality and data-handling process.",
  },
  {
    title: "No publication guarantees",
    text: "Editorial and peer-review decisions remain with independent journals, conference committees, and publishers.",
  },
];

export const WHAT_WE_DO_NOT_OFFER =
  "ResearchNest does not offer fabricated research, plagiarism, purchased authorship, impersonation, undisclosed ghostwriting, or guaranteed publication.";

export interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

export const FAQS: FaqItem[] = [
  {
    question: "What services does ResearchNest provide?",
    answer:
      "We provide research consultation, topic and methodology guidance, literature-review support, data-analysis support where agreed, academic editing, book chapter support, conference paper preparation, manuscript formatting, reference checks, and publication-readiness assistance.",
    category: "Services",
  },
  {
    question: "Can I approach you if I only have a research idea?",
    answer:
      "Yes. You can begin with a consultation to discuss the topic, research question, feasibility, methodology options, and possible next steps.",
    category: "Services",
  },
  {
    question: "Do you support already-written manuscripts?",
    answer:
      "Yes. We can assess an existing manuscript and scope editing, structural feedback, reference checks, formatting, or revision support.",
    category: "Services",
  },
  {
    question: "How much does a research project cost?",
    answer:
      "Indicative projects start at ₹15,000 and may exceed ₹1,00,000 for advanced work. The final quote depends on the scope, discipline, complexity, length, data, timeline, and deliverables.",
    category: "Pricing & timelines",
  },
  {
    question: "How long does a project take?",
    answer:
      "Timelines vary. A formatting or editing assignment may take less time than a project involving literature synthesis, research design, or complex data analysis. We confirm a realistic timeline after reviewing the requirements.",
    category: "Pricing & timelines",
  },
  {
    question: "Can you guarantee journal acceptance or publication?",
    answer:
      "No. Journals and conference committees independently assess submissions. We can support quality and submission readiness, but cannot control editorial or peer-review decisions.",
    category: "Integrity",
  },
  {
    question: "Do you help with journal selection?",
    answer:
      "We can help compare a manuscript's subject and scope with journal aims, author instructions, and publicly available journal information. The researcher should independently verify the journal's legitimacy, fees, indexing claims, and current policies before submission.",
    category: "Services",
  },
  {
    question: "Do you provide plagiarism-free work?",
    answer:
      "We support originality, correct attribution, and appropriate citation practices. No similarity score can establish research quality or guarantee that a manuscript will pass every institution's or publisher's screening process. Any similarity report must be interpreted in context.",
    category: "Integrity",
  },
  {
    question: "Can you analyse my data?",
    answer:
      "Data-analysis support may be available depending on the discipline, data quality, research design, and software requirements. The data must be genuine and lawfully collected or obtained, and the researcher must verify the analysis and interpretation.",
    category: "Integrity",
  },
  {
    question: "Are publication fees included?",
    answer:
      "No, not unless a written proposal explicitly says otherwise. Journal, open-access, conference, book-processing, and other third-party charges are normally separate.",
    category: "Pricing & timelines",
  },
  {
    question: "Will my research information remain confidential?",
    answer:
      "Project information should be handled under an agreed confidentiality and data-handling process. Do not send passwords, unnecessary personal identifiers, or sensitive participant information through an unsecured channel.",
    category: "Confidentiality",
  },
  {
    question: "How do I get started?",
    answer:
      "Use the enquiry form or email to share your topic, discipline, project type, current stage, target publication, and expected timeline. We will respond with the next steps.",
    category: "Getting started",
  },
];

export const HOME_FAQ_INDEXES = [0, 1, 3, 5, 11];

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/process", label: "Process" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

export const SERVICE_NAV_LINKS = [
  { href: "/journal-research", label: "Journal Research", note: "For journal manuscripts" },
  { href: "/book-chapters", label: "Book Chapters", note: "For edited volumes & handbooks" },
  { href: "/conference-papers", label: "Conference Papers", note: "For proceedings & presentations" },
  { href: "/research-support", label: "Research Support", note: "Focused add-on services" },
];
