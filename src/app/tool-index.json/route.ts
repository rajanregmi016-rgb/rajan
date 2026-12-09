import { buildToolIndex } from "@/lib/toolIndex";

export const dynamic = "force-static";

export function GET() {
  return Response.json(buildToolIndex(), {
    headers: { "X-Robots-Tag": "noindex", "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
