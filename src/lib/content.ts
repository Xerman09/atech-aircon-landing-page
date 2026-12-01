import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  CalendarCheck,
  ClipboardList,
  Clock,
  Database,
  FileSpreadsheet,
  FileText,
  Globe,
  Lock,
  MapPin,
  ReceiptText,
  ShieldCheck,
  Store,
  UserCheck,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";

/*
 * Marketing copy. Rules: no hyphens inside sentences, no invented prices, stats, logos or testimonials.
 * Prices are null until ATech publishes them; the UI says so instead of showing a placeholder number.
 */

export interface Feature {
  icon: LucideIcon;
  pillar: string;
  title: string;
  body: string;
}

export const features: Feature[] = [
  {
    icon: Globe,
    pillar: "Front desk",
    title: "Your own booking storefront",
    body: "Publish your logo, brand colors, service rates, AC catalog and coverage areas on a dedicated page customers can book from right away.",
  },
  {
    icon: ClipboardList,
    pillar: "Front desk",
    title: "Lead queue with one click CRM",
    body: "Review web booking requests with recorded RA 10173 consent, then convert qualified leads into permanent customer profiles in one click.",
  },
  {
    icon: MapPin,
    pillar: "Field ops",
    title: "Customer geotagging and map pins",
    body: "Save exact GPS coordinates with your browser or phone location, view all customer pins on OpenStreetMap and launch driving directions.",
  },
  {
    icon: Wrench,
    pillar: "Field ops",
    title: "AC unit registry per customer",
    body: "Track brand, model, unit type, horsepower, inverter status, serial number, room location and warranty date under each customer.",
  },
  {
    icon: CalendarCheck,
    pillar: "Field ops",
    title: "Service history and PMS reminders",
    body: "Record cleanings, repairs and freon used after every visit. Units overdue or due within 30 days surface automatically on your dashboard.",
  },
  {
    icon: ReceiptText,
    pillar: "Billing",
    title: "Combined unit and service invoicing",
    body: "Create job orders or invoices mixing AC unit sales, labor and parts on one peso bill with taxes, discounts and live balance calculation.",
  },
  {
    icon: Wallet,
    pillar: "Collections",
    title: "AR ledger and payment posting",
    body: "Record partial or full cash, GCash and bank transfer payments with reference and OR numbers, protected against duplicate submissions.",
  },
  {
    icon: FileSpreadsheet,
    pillar: "Expenses",
    title: "Expense tracker with receipts",
    body: "Log COGS parts, fuel, field operations and overhead expenses with supplier receipt image uploads stored privately for your team.",
  },
  {
    icon: BarChart3,
    pillar: "Reports",
    title: "AR aging and Net Income P&L",
    body: "Monitor unpaid receivables across aging buckets and inspect sales, expenses and net profit with an accrual or cash basis toggle.",
  },
];

export interface WorkflowStage {
  step: string;
  icon: LucideIcon;
  title: string;
  detail: string;
}

export interface ServiceShowcase {
  id: "cleaning" | "repair" | "install";
  title: string;
  subtitle: string;
  alt: string;
  points: string[];
}

export const serviceShowcases: ServiceShowcase[] = [
  {
    id: "cleaning",
    title: "General and deep cleaning",
    subtitle: "Preventive maintenance",
    alt: "Aircon technician pressure washing split type cooling coils using a protective waterproof wash bag",
    points: [
      "Pressure coil wash, drain line flushing and blower sanitization",
      "Logs service date, parts and next 30 to 90 day PMS reminder",
    ],
  },
  {
    id: "repair",
    title: "Repair and freon diagnostics",
    subtitle: "Troubleshooting",
    alt: "HVAC technician inspecting dual manifold pressure gauges connected to an outdoor condenser unit",
    points: [
      "Checks low cooling, water leaks, ice buildup and electrical faults",
      "Records exact freon type and kilograms used per unit visit",
    ],
  },
  {
    id: "install",
    title: "Unit sales and installation",
    subtitle: "Supply and setup",
    alt: "Clean white split type inverter aircon mounted in a sunlit living room above a timber desk",
    points: [
      "Combines AC unit pricing, copper piping and mounting in one invoice",
      "Saves serial number, horsepower, inverter specs and warranty date",
    ],
  },
];

export const supportedUnitTypes: string[] = [
  "Wall split inverter",
  "Window type",
  "Floor mounted",
  "Ceiling cassette",
  "Multi split residential",
  "Light commercial",
];

export const popularServiceCities: string[] = [
  "Makati",
  "Pasig",
  "Quezon City",
  "Cebu City",
  "Davao City",
];

export const workflowStages: WorkflowStage[] = [
  {
    step: "01",
    icon: Store,
    title: "Public booking",
    detail: "Customer selects a service and submits consent on your storefront.",
  },
  {
    step: "02",
    icon: MapPin,
    title: "CRM and map pin",
    detail: "Team converts the lead and saves GPS coordinates for field dispatch.",
  },
  {
    step: "03",
    icon: Wrench,
    title: "Unit and PMS log",
    detail: "Technician logs the visit and sets the next preventive maintenance date.",
  },
  {
    step: "04",
    icon: ReceiptText,
    title: "Invoice issued",
    detail: "Unit sales, labor and parts combine into one trackable peso bill.",
  },
  {
    step: "05",
    icon: Wallet,
    title: "AR collected",
    detail: "Cash, GCash or bank transfer payments update the balance immediately.",
  },
  {
    step: "06",
    icon: BarChart3,
    title: "Clear net profit",
    detail: "P&L and AR aging reports pull straight from your live records.",
  },
];

export interface RoleHighlight {
  icon: LucideIcon;
  role: string;
  headline: string;
  points: string[];
}

export const roleHighlights: RoleHighlight[] = [
  {
    icon: BarChart3,
    role: "For shop owners",
    headline: "See daily jobs, cash flow and receivables in one view",
    points: [
      "Command center KPIs for today's jobs, open inquiries and overdue PMS",
      "Accounts receivable aging across Current, 1 to 30, 31 to 60 and 60+ day buckets",
      "Profit and Loss comparing accrual billed revenue against cash collections",
    ],
  },
  {
    icon: Wrench,
    role: "For field technicians",
    headline: "Arrive with unit history and pin directions ready",
    points: [
      "Tap Navigate to open customer coordinates directly in Google Maps",
      "Check unit specs, room placement and prior freon or parts notes on any phone",
      "Log completed maintenance and post field payments without duplicate entries",
    ],
  },
  {
    icon: Users,
    role: "For local customers",
    headline: "Discover active shops nearby and book with confidence",
    points: [
      "Search listed aircon providers by city and barangay across the Philippines",
      "Inspect transparent cleaning rates, coverage areas and AC units offered",
      "Send a booking request in seconds without needing to create an account",
    ],
  },
];

export interface PlatformGuarantee {
  icon: LucideIcon;
  title: string;
  body: string;
}

export const platformGuarantees: PlatformGuarantee[] = [
  {
    icon: Database,
    title: "Isolated tenant records",
    body: "Every table scopes rows to your business ID at the database level so records never cross between shops.",
  },
  {
    icon: UserCheck,
    title: "RA 10173 explicit consent",
    body: "Public inquiry forms require an active checkbox and record consent wording, version and timestamps.",
  },
  {
    icon: Lock,
    title: "Tamper evident audit chain",
    body: "Logins, invoice edits, payment postings and deletions write to a hash chained audit log.",
  },
  {
    icon: Clock,
    title: "Philippine business defaults",
    body: "Built for Asia/Manila timezones and Philippine peso formatting, with user selectable timezone settings.",
  },
];

export const benefits: { title: string; body: string }[] = [
  { title: "Stop losing leads in chat threads", body: "Web inquiries arrive in one queue with the customer's address, unit concern and preferred date." },
  { title: "Know what every unit needs next", body: "Service history and PMS due dates live with the unit, not in a technician's notebook." },
  { title: "See who still owes you", body: "Aging buckets show unpaid balances by Current, 1 to 30, 31 to 60 and over 60 days." },
  { title: "Read your real profit", body: "Sales, expenses and net income reports with a cash basis or accrual basis view." },
];

export const steps: { title: string; body: string }[] = [
  { title: "Register your business", body: "Claim your page address, add your contact details and coverage areas." },
  { title: "Set up your catalog and rates", body: "List the units you sell and your cleaning, repair and installation rates." },
  { title: "Run jobs from one place", body: "Take bookings, log services, issue invoices and record payments as work happens." },
];

export const trustPoints: { icon: LucideIcon; label: string }[] = [
  { icon: ShieldCheck, label: "Consent flows built for the Data Privacy Act (RA 10173)" },
  { icon: MapPin, label: "Directory search by city and barangay" },
  { icon: FileText, label: "Peso invoicing with GCash and bank transfer records" },
];

export interface Plan {
  id: "free" | "starter" | "pro" | "enterprise";
  name: string;
  audience: string;
  /** Monthly price in PHP. null until published. */
  price: number | null;
  highlighted?: boolean;
  features: string[];
}

export const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    audience: "For solo technicians getting started",
    price: null,
    features: ["Public booking page", "Inquiry queue", "Customer records with map pins", "AC unit registry"],
  },
  {
    id: "starter",
    name: "Starter",
    audience: "For small shops with a few technicians",
    price: null,
    features: ["Everything in Free", "Service history and PMS reminders", "Job orders and invoices", "Payment posting and AR ledger"],
  },
  {
    id: "pro",
    name: "Pro",
    audience: "For growing businesses that sell and service",
    price: null,
    highlighted: true,
    features: ["Everything in Starter", "Expense tracking with receipt uploads", "AR aging report", "Sales, expense and net income reports", "Custom branding on your booking page"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    audience: "For multi branch operations",
    price: null,
    features: ["Everything in Pro", "Priority support", "Assisted data migration", "Custom onboarding for your team"],
  },
];

export const pricingNotice =
  "Final monthly prices and usage limits will be published here before public launch. Every price will include all fees, with no setup charges added later.";

export const faqs: { q: string; a: string }[] = [
  {
    q: "Who is ATech Aircon for?",
    a: "Aircon sales, installation and cleaning businesses in the Philippines, from solo technicians to shops with several crews.",
  },
  {
    q: "Do my customers need an account to book?",
    a: "No. Customers fill in a short booking form on your page. They must tick a consent box before sending their details, as required by the Data Privacy Act.",
  },
  {
    q: "Can I use my own branding?",
    a: "Yes. You can set your logo, brand colors, contact details, coverage areas, AC catalog and service rates on your booking page.",
  },
  {
    q: "Does it work on a phone?",
    a: "Yes. Every screen is designed for phones first, including the map and the payment posting form technicians use in the field.",
  },
  {
    q: "Which payment methods can I record?",
    a: "Cash, GCash, bank transfer and others, each with a reference number and official receipt or acknowledgement receipt number. ATech does not process the payment itself.",
  },
  {
    q: "Can I record partial payments?",
    a: "Yes. Post any amount against an invoice and the remaining balance updates immediately. Retried submissions are blocked from creating duplicate payments.",
  },
  {
    q: "Is my business data kept separate from other businesses?",
    a: "Yes. Every record is tied to your business account, and the database itself rejects links between records of different businesses.",
  },
  {
    q: "How do customers find me?",
    a: "Through your booking page link and the ATech provider directory, which lists active businesses by city and barangay.",
  },
  {
    q: "How much does it cost?",
    a: "Final prices are not published yet. The pricing page lists what each plan includes, and prices will appear there before public launch.",
  },
];

export const tagline = "Every unit, every visit and every peso owed, kept in one place your whole team can trust.";
