import { AnalysisForm } from "@/components/analysis-form";
import { SavedAnalyses } from "@/components/saved-analyses";
import { listAnalyses } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage(): Promise<React.JSX.Element> {
  const analyses = await listAnalyses(30);

  return (
    <main className="shell">
      <header className="panel hero">
        <p className="kicker">Post-Mortem Desk</p>
        <h1>Startup Failure Analysis, Drafted in Under a Minute</h1>
        <p className="muted" style={{ marginTop: "0.7rem", maxWidth: "78ch" }}>
          Generate a structured first draft with a clear timeline, failure diagnosis, potential recovery path, and practical founder lessons. Edit it into publication-ready form.
        </p>
      </header>
      <section className="home-grid">
        <AnalysisForm />
        <SavedAnalyses analyses={analyses} />
      </section>
    </main>
  );
}
