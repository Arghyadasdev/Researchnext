import { z } from "zod";
import {
  ADMIN_ROLES,
  BUDGET_OPTIONS,
  ENQUIRY_STAGES,
  ENQUIRY_STATUSES,
  MILESTONE_STATUSES,
  PAPER_STAGES,
  PAPER_STATUSES,
  PAPER_TYPES,
  PROJECT_STATUSES,
  SERVICE_KEYS,
} from "./format";

const dateString = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), "Enter a valid date");

const optionalText = (max: number) => z.string().trim().max(max).optional().default("");

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120, "Name is too long"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")).pipe(z.string().max(200)),
  institution: optionalText(160),
  discipline: z.string().trim().min(2, "Please mention your research discipline").max(120),
  service: z.enum(SERVICE_KEYS, { error: "Please select the type of support you need" }),
  topic: z.string().trim().min(3, "Please add your research topic or working title").max(220),
  stage: z.enum(ENQUIRY_STAGES, { error: "Please select your current research stage" }),
  targetOutlet: optionalText(200),
  deadline: dateString.optional().default(""),
  budget: z.string().trim().max(60).optional().default("Not sure yet"),
  description: z
    .string()
    .trim()
    .min(30, "Tell us a little more about your project (at least 30 characters)")
    .max(5000, "Please keep the description under 5,000 characters"),
  consent: z.literal("on", { error: "Please confirm you agree to the privacy notice" }),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const projectSchema = z.object({
  title: z.string().trim().min(3, "Project title is required").max(200),
  clientName: z.string().trim().min(2, "Client name is required").max(120),
  clientEmail: z.string().trim().toLowerCase().pipe(z.email("Enter a valid client email address")),
  institution: optionalText(160),
  discipline: optionalText(120),
  service: z.enum(SERVICE_KEYS, { error: "Select a service" }),
  status: z.enum(PROJECT_STATUSES, { error: "Select a status" }),
  budget: z.string().trim().max(60).optional().default(""),
  startDate: dateString.optional().default(""),
  dueDate: dateString.optional().default(""),
  summary: optionalText(4000),
});

export const paperSchema = z.object({
  title: z.string().trim().min(3, "Manuscript title is required").max(240),
  paperType: z.enum(PAPER_TYPES, { error: "Select a manuscript type" }),
  targetOutlet: optionalText(220),
  stage: z.enum(PAPER_STAGES, { error: "Select a stage" }),
  status: z.enum(PAPER_STATUSES, { error: "Select a status" }),
  wordCount: z.coerce.number().int().min(0, "Word count cannot be negative").max(2_000_000).optional().default(0),
  dueDate: dateString.optional().default(""),
  notes: optionalText(6000),
  abstract: optionalText(8000),
  keywords: optionalText(400),
  reviewerComments: optionalText(12000),
});

export const paperStageSchema = z.object({
  paperId: z.coerce.number().int().positive(),
  stage: z.enum(PAPER_STAGES, { error: "Select a stage" }),
  status: z.enum(PAPER_STATUSES, { error: "Select a status" }),
  wordCount: z.coerce.number().int().min(0).max(2_000_000).optional().default(0),
  dueDate: dateString.optional().default(""),
  notify: z.string().optional(),
});

export const milestoneSchema = z.object({
  projectId: z.coerce.number().int().positive(),
  title: z.string().trim().min(2, "Milestone title is required").max(160),
  description: optionalText(1000),
  dueDate: dateString.optional().default(""),
  status: z.enum(MILESTONE_STATUSES, { error: "Select a status" }).optional().default("pending"),
  clientVisible: z.string().optional(),
});

export const messageSchema = z.object({
  projectId: z.coerce.number().int().positive(),
  body: z.string().trim().min(3, "Write a short update first").max(3000, "Keep updates under 3,000 characters"),
  emailClient: z.string().optional(),
});

export const noteSchema = z.object({
  body: z.string().trim().min(1, "Note cannot be empty").max(3000),
  enquiryId: z.coerce.number().int().positive().optional(),
  projectId: z.coerce.number().int().positive().optional(),
  paperId: z.coerce.number().int().positive().optional(),
});

export const versionMetaSchema = z.object({
  label: z.string().trim().min(2, "Give this version a label").max(120),
  notes: optionalText(1500),
  clientVisible: z.string().optional(),
  notify: z.string().optional(),
});

export const BUDGET_CHOICES = BUDGET_OPTIONS;

// ── Proposals & invoices ────────────────────────────────────────────────────

export const proposalSchema = z.object({
  projectId: z.coerce.number().int().positive(),
  title: z.string().trim().min(3, "Give the proposal a title").max(200),
  scope: z.string().trim().min(10, "Describe the scope of work (at least 10 characters)").max(6000),
  deliverables: optionalText(4000),
  amount: z.coerce.number().int("Use whole rupees").min(0, "Amount cannot be negative").max(500_000_000),
  taxNote: optionalText(240),
  validUntil: dateString.optional().default(""),
  notes: optionalText(3000),
});

export const invoiceSchema = z.object({
  projectId: z.coerce.number().int().positive(),
  title: z.string().trim().min(3, "Give the invoice a title").max(200),
  description: optionalText(3000),
  amount: z.coerce.number().int("Use whole rupees").min(1, "Enter an amount greater than zero").max(500_000_000),
  taxNote: optionalText(240),
  dueDate: dateString.optional().default(""),
});

export const markPaidSchema = z.object({
  invoiceId: z.coerce.number().int().positive(),
  paymentMethod: z.enum(["bank_transfer", "upi", "cash", "cheque", "razorpay", "other"], {
    error: "Choose how the payment was received",
  }),
  paymentReference: z.string().trim().min(2, "Add a payment reference (UTR, receipt no., or note)").max(160),
});

// ── Team & account security ─────────────────────────────────────────────────

export const passwordSchema = z
  .string()
  .min(10, "Use a password with at least 10 characters")
  .max(200, "Password is too long")
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/\d/, "Include at least one number");

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2, "Enter the team member's name").max(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")).pipe(z.string().max(200)),
  role: z.enum(ADMIN_ROLES, { error: "Choose a role" }),
  password: passwordSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "The new passwords do not match",
    path: ["confirmPassword"],
  });

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the information you entered.";
}

export function isEnquiryStatus(value: string): boolean {
  return (ENQUIRY_STATUSES as readonly string[]).includes(value);
}

export function isProjectStatus(value: string): boolean {
  return (PROJECT_STATUSES as readonly string[]).includes(value);
}
