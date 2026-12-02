import { readFile } from "node:fs/promises";
import path from "node:path";
import { SAMPLE_COOKIE, verifySampleToken } from "@/lib/sample-report-token";

export const runtime = "nodejs";

const FILE = path.join(process.cwd(), "private", "sample", "tenify-sample-report.pdf");

function cookieValue(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return undefined;
}

/** Serves the sample PDF only after the request form has been submitted (signed cookie, 24 hours). */
export async function GET(request: Request) {
  const token = cookieValue(request.headers.get("cookie"), SAMPLE_COOKIE);
  if (!verifySampleToken(token)) {
    return new Response(null, {
      status: 302,
      headers: { Location: "/#sample-report", "X-Robots-Tag": "noindex, nofollow" },
    });
  }
  const pdf = await readFile(FILE);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Tenify sample property condition report.pdf"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
