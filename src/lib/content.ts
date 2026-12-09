import siteJson from "../data/site.json";
import servicesJson from "../data/services.json";
import tarifsJson from "../data/tarifs.json";
import faqJson from "../data/faq.json";
import galleryJson from "../data/gallery.json";
import zonesJson from "../data/zones.json";

export const fallbackOrigin = "https://epc-confort.netlify.app";

export interface Theme {
  paper: string;
  ink: string;
  muted: string;
  pine: string;
  pine2: string;
  copper: string;
  copperDeep: string;
  cream: string;
}

export interface Review {
  author: string;
  date: string;
  rating: string;
  service: string;
  text: string;
}

export interface SiteData {
  name: string;
  legalName: string;
  founder: string;
  legalForm: string;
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
  opens: string;
  closes: string;
  priceRange: string;
  siret: string;
  qualifications: string;
  sameAs: { href?: string }[];
  description: string;
  updated: string;
  heroImage: string;
  heroAlt: string;
  theme: Theme;
  review: Review;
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

export interface PriceGrid {
  id: string;
  title: string;
  intro: string;
  items: Tarif[];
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

const fallbackTheme: Theme = {
  paper: "#f3eee6",
  ink: "#16241f",
  muted: "#5c675f",
  pine: "#10241e",
  pine2: "#17352c",
  copper: "#e3a36a",
  copperDeep: "#8a3d18",
  cream: "#f7f1e7",
};

export const site = siteJson as SiteData;
export const services = servicesJson.items as Service[];
export const priceGrids = (tarifsJson.grids as PriceGrid[]).filter((grid) => grid.id?.trim() && grid.title?.trim());
export const tarifs = priceGrids.flatMap((grid) => grid.items ?? []);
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
    ? `Plomberie, climatisation et électricité à ${city} | ${site.name}`
    : `Plomberie, climatisation et électricité | ${site.name}`;
}

export function homeDescription() {
  if (site.description.trim()) return site.description.trim();
  const where = cityLabel() ? ` à ${cityLabel()}` : "";
  return `Dépannage et installation${where} en plomberie, chauffage, climatisation et électricité. Prix annoncé avant travaux.`;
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
  const grid = priceGrids.find((item) => item.id === slug);
  if (grid?.items?.length) return grid.items;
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
  return (siteUrl ?? new URL(fallbackOrigin)).origin;
}

export function absolute(origin: string, path: string) {
  return new URL(path, `${origin}/`).href;
}

function hex(value: string | undefined, fallback: string) {
  const raw = (value || "").trim();
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw) ? raw : fallback;
}

export function themeVars() {
  const theme = { ...fallbackTheme, ...(site.theme || {}) };
  const paper = hex(theme.paper, fallbackTheme.paper);
  const ink = hex(theme.ink, fallbackTheme.ink);
  const muted = hex(theme.muted, fallbackTheme.muted);
  const pine = hex(theme.pine, fallbackTheme.pine);
  const pine2 = hex(theme.pine2, fallbackTheme.pine2);
  const copper = hex(theme.copper, fallbackTheme.copper);
  const copperDeep = hex(theme.copperDeep, fallbackTheme.copperDeep);
  const cream = hex(theme.cream, fallbackTheme.cream);
  return { paper, ink, muted, pine, pine2, copper, copperDeep, cream };
}

export function reviewDateLabel() {
  const raw = site.review?.date?.trim();
  if (!raw) return "";
  const date = new Date(`${raw}T12:00:00`);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(date);
}
