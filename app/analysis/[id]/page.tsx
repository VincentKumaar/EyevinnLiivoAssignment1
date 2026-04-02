import Link from "next/link";
import { notFound } from "next/navigation";

import { AnalysisReport } from "@/components/analysis-report";
import { ShareControls } from "@/components/share-controls";
import { getAnalysisById } from "@/lib/store";

export const dynamic = "force-dynamic";

function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeStyle: "short"
  }).format(new Date(isoDate));
}

export default async function AnalysisPage({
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
      <header className="panel analysis-header">
        <p className="kicker">Post-Mortem Analysis</p>
        <h1>{analysis.body.headline}</h1>
        <p className="muted" style={{ marginTop: "0.5rem" }}>
          Generated on {formatDate(analysis.createdAt)}
          {analysis.sourceUrl ? ` from ${analysis.sourceUrl}` : ""}
        </p>
        <ShareControls printPath={`/analysis/${analysis.id}/print`} />
        <div className="print-only" style={{ marginTop: "0.5rem" }}>
          <p className="muted">Permalink: /analysis/{analysis.id}</p>
        </div>
        <p style={{ marginTop: "0.75rem" }}>
          <Link href="/">Back to workspace</Link>
        </p>
      </header>
      <AnalysisReport body={analysis.body} />
    </main>
  );
}
