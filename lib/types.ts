export type ConfidenceLevel = "high" | "medium" | "low";
export type FactLabel = "fact" | "assumption";

export interface TimelineEvent {
  date: string;
  event: string;
  factOrAssumption: FactLabel;
  confidence: ConfidenceLevel;
}

export interface SectionBlock {
  facts: string[];
  assumptions: string[];
  uncertainties: string[];
  analysis: string[];
}

export interface AnalysisBody {
  headline: string;
  executiveSummary: string;
  timeline: TimelineEvent[];
  whatWentWrong: SectionBlock;
  whatCouldHaveSavedIt: SectionBlock;
  lessonsForFounders: SectionBlock;
  sourceNotes: string[];
}

export interface AnalysisRecord {
  id: string;
  input: string;
  createdAt: string;
  sourceUrl: string | null;
  body: AnalysisBody;
}

export interface StoreShape {
  analyses: AnalysisRecord[];
}
