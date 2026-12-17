import { renderCvPdf } from "@/components/cv/cv-pdf";
import { CV_FILENAME, getCv } from "@/lib/cv";

export const dynamic = "force-dynamic";

export async function GET() {
  const pdf = await renderCvPdf(await getCv());
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${CV_FILENAME}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
