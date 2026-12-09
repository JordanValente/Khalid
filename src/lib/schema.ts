import {
  absolute,
  cityLabel,
  faqs,
  homeDescription,
  numericPrice,
  sameAs,
  services,
  site,
  tarifs,
  zones,
  type FaqItem,
  type Service,
} from "./content";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function websiteNode(origin: string) {
  return {
    "@type": "WebSite",
    "@id": `${origin}/#site`,
    url: `${origin}/`,
    name: site.name,
    description: homeDescription(),
    inLanguage: "fr-FR",
    publisher: { "@id": `${origin}/#entreprise` },
  };
}

export function businessNode(origin: string) {
  const city = cityLabel();
  const links = sameAs();
  const node: Record<string, unknown> = {
    "@type": "HomeAndConstructionBusiness",
    "@id": `${origin}/#entreprise`,
    name: site.name,
    legalName: site.legalName || site.name,
    url: `${origin}/`,
    description: homeDescription(),
    image: absolute(origin, site.heroImage || "/og.svg"),
    priceRange: site.priceRange,
    currenciesAccepted: "EUR",
    knowsLanguage: "fr-FR",
    ...(site.founder.trim() ? { founder: { "@type": "Person", name: site.founder.trim() } } : {}),
    slogan: site.tagline,
    openingHours: site.openingHours,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: DAYS,
      opens: site.opens?.trim() || "08:00",
      closes: site.closes?.trim() || "19:00",
    },
    knowsAbout: [
      "plomberie",
      "électricité du logement",
      "climatisation",
      "dépannage à domicile",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Tarifs indicatifs",
      itemListElement: tarifs.map((item) => {
        const price = numericPrice(item.price);
        return {
          "@type": "Offer",
          name: item.title,
          description: item.detail,
          url: absolute(origin, "/tarifs/"),
          ...(price != null ? { price, priceCurrency: "EUR" } : {}),
        };
      }),
    },
    makesOffer: services.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.name,
        serviceType: service.name,
        url: absolute(origin, `/services/${service.slug}/`),
        description: service.summary,
        provider: { "@id": `${origin}/#entreprise` },
      },
    })),
    areaServed: zones.length
      ? zones.map((zone) => ({ "@type": "City", name: zone.name }))
      : city || "Intervention à domicile, sur rendez-vous",
    dateModified: site.updated,
  };

  if (site.phone.trim()) {
    node.telephone = site.phone.trim();
    node.contactPoint = {
      "@type": "ContactPoint",
      telephone: site.phone.trim(),
      contactType: "service client",
      availableLanguage: ["French"],
      areaServed: "FR",
    };
  }
  if (site.email.trim()) node.email = site.email.trim();
  if (links.length) node.sameAs = links;
  if (site.streetAddress.trim() || city) {
    node.address = {
      "@type": "PostalAddress",
      ...(site.streetAddress.trim() ? { streetAddress: site.streetAddress.trim() } : {}),
      ...(site.postalCode.trim() ? { postalCode: site.postalCode.trim() } : {}),
      ...(city ? { addressLocality: city } : {}),
      ...(site.region.trim() ? { addressRegion: site.region.trim() } : {}),
      addressCountry: "FR",
    };
  }
  const latitude = Number(site.latitude);
  const longitude = Number(site.longitude);
  if (site.latitude.trim() && site.longitude.trim() && Number.isFinite(latitude) && Number.isFinite(longitude)) {
    node.geo = { "@type": "GeoCoordinates", latitude, longitude };
  }
  if (site.siret.trim()) node.taxID = site.siret.trim();
  if (site.qualifications.trim()) {
    node.additionalProperty = {
      "@type": "PropertyValue",
      name: "Habilitations",
      value: site.qualifications.trim(),
    };
  }
  const rating = Number(site.review?.rating);
  if (site.review?.text?.trim() && site.review.author?.trim() && Number.isFinite(rating)) {
    node.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: rating,
      reviewCount: 1,
      bestRating: 5,
    };
    node.review = {
      "@type": "Review",
      author: { "@type": "Person", name: site.review.author.trim() },
      datePublished: site.review.date,
      reviewBody: site.review.text.trim(),
      reviewRating: { "@type": "Rating", ratingValue: rating, bestRating: 5 },
    };
  }
  return node;
}

export function webPageNode(origin: string, path: string, name: string, description: string) {
  const url = absolute(origin, path);
  return {
    "@type": "WebPage",
    "@id": `${url}#page`,
    url,
    name,
    description,
    isPartOf: { "@id": `${origin}/#site` },
    about: { "@id": `${origin}/#entreprise` },
    inLanguage: "fr-FR",
    dateModified: site.updated,
  };
}

export function breadcrumbNode(origin: string, crumbs: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absolute(origin, crumb.path),
    })),
  };
}

export function faqNode(items: FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function serviceNode(origin: string, service: Service) {
  return {
    "@type": "Service",
    "@id": absolute(origin, `/services/${service.slug}/`) + "#service",
    name: service.name,
    serviceType: service.name,
    description: service.summary,
    url: absolute(origin, `/services/${service.slug}/`),
    provider: { "@id": `${origin}/#entreprise` },
    areaServed: businessNode(origin).areaServed,
    offers: tarifs
      .filter((item) => item.service === service.slug)
      .map((item) => {
        const price = numericPrice(item.price);
        return {
          "@type": "Offer",
          name: item.title,
          description: item.detail,
          ...(price != null ? { price, priceCurrency: "EUR" } : {}),
          url: absolute(origin, "/tarifs/"),
        };
      }),
  };
}

export function homeGraphExtras() {
  return [faqNode(faqs.slice(0, 6))];
}
