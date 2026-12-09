import siteJson from "../data/site.json";
import servicesJson from "../data/services.json";
import tarifsJson from "../data/tarifs.json";
import faqJson from "../data/faq.json";
import galleryJson from "../data/gallery.json";
import zonesJson from "../data/zones.json";

export interface SiteData {
  name: string;
  legalName: string;
  founder: string;
  tagline: string;
  phone: string;
  email: string;
  streetAddress: string;
  postalCode: string;
  city: string;
  region: string;
  latitude: string;
  longitude: string;
  openingHours: string;
  openingHoursLabel: string;
  priceRange: string;
  siret: string;
  qualifications: string;
  sameAs: { href?: string }[];
  description: string;
  updated: string;
}

export interface Intervention {
  title: string;
  text: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Service {
  slug: string;
  name: string;
  kicker: string;
  summary: string;
  lead: string;
  body: string;
  delay: string;
  image: string;
  alt: string;
  interventions: Intervention[];
  faq: FaqItem[];
}

export interface Tarif {
  title: string;
  service: string;
  price: string;
  prefix: string;
  unit: string;
  detail: string;
}

export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
}

export interface Zone {
  slug: string;
  name: string;
  summary: string;
  body: string;
}

export const site = siteJson as SiteData;
export const services = servicesJson.items as Service[];
export const tarifs = tarifsJson.items as Tarif[];
export const tarifsNote = tarifsJson.note;
export const faqs = faqJson.items as FaqItem[];
export const gallery = galleryJson.items as GalleryItem[];
export const zonesIntro = zonesJson.intro;
export const zones = (zonesJson.items as Zone[]).filter((zone) => zone.slug?.trim() && zone.name?.trim());

export function cityLabel() {
  return site.city.trim();
}

export function homeTitle() {
  const city = cityLabel();
  return city
    ? `Plomberie, électricité et climatisation à ${city} | ${site.name}`
    : `Plomberie, électricité et climatisation à domicile | ${site.name}`;
}

export function homeDescription() {
  if (site.description.trim()) return site.description.trim();
  const where = cityLabel() ? ` à ${cityLabel()}` : " à domicile";
  return `Dépannage et installation${where} en plomberie, électricité et climatisation. Diagnostic clair, prix annoncé avant travaux, chantier laissé propre.`;
}

export function pageTitle(label: string) {
  return `${label} | ${site.name}`;
}

export function paragraphs(text: string) {
  return text
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function numericPrice(price: string) {
  const raw = price.trim().replace(",", ".");
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function formatPrice(item: Pick<Tarif, "price" | "prefix">) {
  const value = numericPrice(item.price);
  if (value == null) return "Sur devis";
  const formatted = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
  return item.prefix.trim() ? `${item.prefix.trim()} ${formatted}` : formatted;
}

export function tarifsFor(slug: string) {
  return tarifs.filter((item) => item.service === slug);
}

export function serviceBySlug(slug: string) {
  return services.find((service) => service.slug === slug);
}

export function sameAs() {
  return site.sameAs
    .map((item) => (typeof item === "string" ? item : item?.href || ""))
    .map((href) => href.trim())
    .filter(Boolean);
}

export function phoneHref() {
  const digits = site.phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

export function mailHref() {
  return site.email.trim() ? `mailto:${site.email.trim()}` : "";
}

export function originOf(siteUrl: URL | undefined) {
  return (siteUrl ?? new URL("https://khalid.netlify.app")).origin;
}

export function absolute(origin: string, path: string) {
  return new URL(path, `${origin}/`).href;
}
