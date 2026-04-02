import { AnalysisBody, SectionBlock } from "@/lib/types";

interface AnalysisReportProps {
  body: AnalysisBody;
}

function SectionCards({ section }: { section: SectionBlock }): React.JSX.Element {
  return (
    <div className="section-grid">
      <div className="subcard">
        <h3>Facts</h3>
        <ul>
          {section.facts.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="subcard">
        <h3>Assumptions</h3>
        <ul>
          {section.assumptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="subcard">
        <h3>Uncertainties</h3>
        <ul>
          {section.uncertainties.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="subcard">
        <h3>Analysis</h3>
        <ul>
          {section.analysis.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AnalysisReport({ body }: AnalysisReportProps): React.JSX.Element {
  return (
    <article className="panel article">
      <p className="article-summary">{body.executiveSummary}</p>

      <section className="section">
        <h2>Timeline</h2>
        <table className="timeline">
          <thead>
            <tr>
              <th style={{ width: "20%" }}>Date</th>
              <th style={{ width: "58%" }}>Event</th>
              <th style={{ width: "22%" }}>Signal</th>
            </tr>
          </thead>
          <tbody>
            {body.timeline.map((event, index) => (
              <tr key={`${event.date}-${index}`}>
                <td>{event.date}</td>
                <td>{event.event}</td>
                <td>
                  <span className={`tag ${event.factOrAssumption === "fact" ? "tag-fact" : "tag-assumption"}`}>
                    {event.factOrAssumption}
                  </span>
                  <span className="muted" style={{ marginLeft: "0.35rem", fontSize: "0.83rem" }}>
                    {event.confidence}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section">
        <h2>What Went Wrong</h2>
        <SectionCards section={body.whatWentWrong} />
      </section>

      <section className="section">
        <h2>What Could Have Saved It</h2>
        <SectionCards section={body.whatCouldHaveSavedIt} />
      </section>

      <section className="section">
        <h2>Lessons for Founders</h2>
        <SectionCards section={body.lessonsForFounders} />
      </section>

      <section>
        <h2>Source Notes</h2>
        <ul className="source-list">
          {body.sourceNotes.map((source) => (
            <li key={source}>{source}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}
