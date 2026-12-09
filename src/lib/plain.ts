import {
  absolute,
  cityLabel,
  faqs,
  formatPrice,
  gallery,
  homeDescription,
  homeTitle,
  paragraphs,
  services,
  site,
  tarifs,
  tarifsNote,
  zones,
  zonesIntro,
} from "./content";

export function llmsText(origin: string) {
  const where = cityLabel() ? ` à ${cityLabel()}` : " à domicile";
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.tagline}. Dépannage et installation${where}. Prix annoncé avant travaux.`,
    "",
    homeDescription(),
    "",
    "## Identité",
    "",
    `- Nom : ${site.name}`,
    site.founder.trim() ? `- Intervenant : ${site.founder.trim()}` : "",
    cityLabel() ? `- Ville : ${cityLabel()}` : "- Ville : à renseigner par le propriétaire",
    site.phone.trim() ? `- Téléphone : ${site.phone.trim()}` : "",
    site.email.trim() ? `- E-mail : ${site.email.trim()}` : "",
    `- Horaires : ${site.openingHoursLabel}`,
    site.qualifications.trim() ? `- Habilitations : ${site.qualifications.trim()}` : "",
    "",
    "## Services",
    "",
    ...services.flatMap((service) => [
      `- [${service.name}](${absolute(origin, `/services/${service.slug}/`)}) : ${service.summary}`,
    ]),
    "",
    "## Tarifs indicatifs",
    "",
    tarifsNote,
    "",
    ...tarifs.map(
      (item) =>
        `- ${item.title} (${item.service}) : ${formatPrice(item)}${item.unit ? ` — ${item.unit}` : ""}. ${item.detail}`,
    ),
    "",
    "## Secteur",
    "",
    zonesIntro,
    "",
    ...(zones.length
      ? zones.map((zone) => `- [${zone.name}](${absolute(origin, `/zone/${zone.slug}/`)}) : ${zone.summary}`)
      : ["- Aucune commune publiée pour l’instant. La demande se fait en indiquant la commune."]),
    "",
    "## Questions fréquentes",
    "",
    ...faqs.flatMap((item) => [`### ${item.question}`, "", item.answer, ""]),
    "## Pages",
    "",
    `- [Accueil](${absolute(origin, "/")})`,
    `- [Services](${absolute(origin, "/services/")})`,
    `- [Tarifs](${absolute(origin, "/tarifs/")})`,
    `- [Secteur](${absolute(origin, "/zone/")})`,
    `- [Questions fréquentes](${absolute(origin, "/faq/")})`,
    `- [Contact](${absolute(origin, "/contact/")})`,
    "",
  ];
  return lines.filter((line) => line !== undefined).join("\n").replace(/\n{3,}/g, "\n\n");
}

export function llmsFullText(origin: string) {
  const blocks = [
    llmsText(origin),
    "## Détail des services",
    "",
    ...services.flatMap((service) => [
      `### ${service.name}`,
      "",
      service.lead,
      "",
      ...paragraphs(service.body).flatMap((paragraph) => [paragraph, ""]),
      service.delay,
      "",
      ...service.interventions.map((item) => `- ${item.title} : ${item.text}`),
      "",
      ...service.faq.flatMap((item) => [`#### ${item.question}`, "", item.answer, ""]),
    ]),
    "## Images publiées",
    "",
    ...gallery.map((item) => `- ${item.caption} : ${item.alt} (${absolute(origin, item.src)})`),
    "",
  ];
  return blocks.join("\n").replace(/\n{3,}/g, "\n\n");
}
