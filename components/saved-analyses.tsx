import Link from "next/link";

import { AnalysisRecord } from "@/lib/types";

interface SavedAnalysesProps {
  analyses: AnalysisRecord[];
}

function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(isoDate));
}

export function SavedAnalyses({ analyses }: SavedAnalysesProps): React.JSX.Element {
  return (
    <aside className="card panel">
      <h2>Saved Analyses</h2>
      <p className="muted">Each generated report is auto-saved and available via shareable URL.</p>
      <div className="saved-list">
        {analyses.length === 0 ? <p className="muted">No analyses yet.</p> : null}
        {analyses.map((analysis) => (
          <article className="saved-item" key={analysis.id}>
            <Link className="saved-item-title" href={`/analysis/${analysis.id}`}>
              {analysis.body.headline}
            </Link>
            <p className="muted" style={{ fontSize: "0.86rem" }}>
              {formatDate(analysis.createdAt)}
            </p>
          </article>
        ))}
      </div>
    </aside>
  );
}
