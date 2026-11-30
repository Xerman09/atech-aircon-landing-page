import type { LucideIcon } from "lucide-react";
import {
  CalendarCheck,
  ClipboardList,
  FileText,
  Globe,
  MapPin,
  ReceiptText,
  ShieldCheck,
  Wallet,
  Wrench,
} from "lucide-react";

/*
 * Marketing copy. Rules: no hyphens inside sentences, no invented prices, stats, logos or testimonials.
 * Prices are null until ATech publishes them; the UI says so instead of showing a placeholder number.
 */

export interface Feature {
  icon: LucideIcon;
  title: string;
  body: string;
}

export const features: Feature[] = [
  {
    icon: Globe,
    title: "Your own booking page",
    body: "Customers find your services, coverage areas and rates, then send a booking request that lands straight in your inquiry queue.",
  },
  {
    icon: ClipboardList,
    title: "Customer records with map pins",
    body: "Turn an inquiry into a customer in one click. Save the exact location so technicians can open directions on their phone.",
  },
  {
    icon: Wrench,
    title: "Every AC unit, every visit",
    body: "Track brand, type, horsepower, inverter status and serial number per unit, with the full cleaning and repair history behind it.",
  },
  {
    icon: CalendarCheck,
    title: "PMS reminders that surface themselves",
    body: "Set the next preventive maintenance date after each service. Units due for PMS show up on your dashboard before customers call.",
  },
  {
    icon: ReceiptText,
    title: "Job orders and invoices",
    body: "Combine unit sales, labor and parts on one bill in pesos. Balances carry into accounts receivable automatically.",
  },
  {
    icon: Wallet,
    title: "Payments and collections",
    body: "Post cash, GCash and bank transfer payments with reference and OR numbers. Partial payments update the balance right away.",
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
