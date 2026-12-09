import type { APIRoute } from "astro";
import { llmsText } from "../lib/plain";
import { originOf } from "../lib/content";

export const GET: APIRoute = ({ site }) =>
  new Response(llmsText(originOf(site)), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
