import type { APIRoute } from "astro";
import { originOf } from "../lib/content";

export const GET: APIRoute = ({ site }) => {
  const origin = originOf(site);
  const body = `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

# ${origin}/llms.txt
Sitemap: ${origin}/sitemap-index.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
