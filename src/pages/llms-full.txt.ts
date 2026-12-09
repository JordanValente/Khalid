import type { APIRoute } from "astro";
import { llmsFullText } from "../lib/plain";
import { originOf } from "../lib/content";

export const GET: APIRoute = ({ site }) =>
  new Response(llmsFullText(originOf(site)), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
