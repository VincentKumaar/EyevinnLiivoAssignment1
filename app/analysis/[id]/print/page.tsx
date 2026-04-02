import Link from "next/link";
import { notFound } from "next/navigation";

import { AnalysisReport } from "@/components/analysis-report";
import { getAnalysisById } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PrintAnalysisPage({
  params
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const { id } = await params;
  const analysis = await getAnalysisById(id);

  if (!analysis) {
    notFound();
  }

  return (
    <main className="analysis-shell">
      <header className="panel analysis-header screen-only">
        <h1>{analysis.body.headline}</h1>
        <p className="muted" style={{ marginTop: "0.55rem" }}>
          This route is print-optimized. Use browser Print and choose Save as PDF.
        </p>
        <p style={{ marginTop: "0.8rem" }}>
          <Link href={`/analysis/${analysis.id}`}>Back to analysis page</Link>
        </p>
      </header>
      <AnalysisReport body={analysis.body} />
    </main>
  );
}
