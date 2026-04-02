import { AnalysisBody, SectionBlock, TimelineEvent } from "@/lib/types";
import { extractUrl, fetchUrlContext } from "@/lib/url-context";

interface AnalyzeResult {
  body: AnalysisBody;
  sourceUrl: string | null;
}

const SYSTEM_PROMPT = `You are a venture analyst writing rigorous startup failure post-mortems.

Write with a serious business tone and avoid generic motivational advice.

Rules:
- Separate facts from assumptions.
- If data is uncertain, explicitly say it is uncertain.
- Never invent precise funding numbers or dates unless they are explicitly provided.
- Focus on funding, timing, pivots, market competition, unit economics, GTM execution, and org decisions.
- Keep every bullet concise, specific, and non-repetitive.
- Output valid JSON only.`;

const JSON_SCHEMA_INSTRUCTIONS = `Return this exact JSON shape:
{
  "headline": "string",
  "executiveSummary": "string, 3-5 sentences",
  "timeline": [
    {
      "date": "string",
      "event": "string",
      "factOrAssumption": "fact or assumption",
      "confidence": "high or medium or low"
    }
  ],
  "whatWentWrong": {
    "facts": ["string"],
    "assumptions": ["string"],
    "uncertainties": ["string"],
    "analysis": ["string"]
  },
  "whatCouldHaveSavedIt": {
    "facts": ["string"],
    "assumptions": ["string"],
    "uncertainties": ["string"],
    "analysis": ["string"]
  },
  "lessonsForFounders": {
    "facts": ["string"],
    "assumptions": ["string"],
    "uncertainties": ["string"],
    "analysis": ["string"]
  },
  "sourceNotes": ["string"]
}

Quality constraints:
- Include at least 5 timeline entries.
- For each main section include at least 3 facts, 3 assumptions, 2 uncertainties, 3 analysis bullets.
- If something is unknown, write "Uncertain:" and explain what is missing.
- Keep sourceNotes honest: mention if the draft is based on limited context.`;

function guessCompanyName(input: string, sourceUrl: string | null): string {
  if (sourceUrl) {
    try {
      const hostname = new URL(sourceUrl).hostname.replace("www.", "");
      const fromDomain = hostname.split(".")[0];
      if (fromDomain) {
        return fromDomain.charAt(0).toUpperCase() + fromDomain.slice(1);
      }
    } catch {
      return input.slice(0, 60).trim();
    }
  }

  return input.slice(0, 60).trim();
}

function extractJson(content: string): unknown {
  const fenced = content.match(/```json\s*([\s\S]*?)\s*```/i);
  const candidate = fenced?.[1] ?? content;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("No JSON object found in model response.");
  }

  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
}

function toStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) {
    return fallback;
  }

  const cleaned = value
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter(Boolean);

  return cleaned.length > 0 ? cleaned : fallback;
}

function normalizeSection(value: unknown): SectionBlock {
  const obj = (value ?? {}) as Record<string, unknown>;

  return {
    facts: toStringArray(obj.facts, ["Uncertain: No verified facts were returned for this section."]),
    assumptions: toStringArray(obj.assumptions, ["Assumption: Additional operating context is required."]),
    uncertainties: toStringArray(obj.uncertainties, ["Uncertain: Primary source data is incomplete."]),
    analysis: toStringArray(obj.analysis, ["Further analysis requires source-level financial and timeline data."])
  };
}

function normalizeTimeline(value: unknown): TimelineEvent[] {
  if (!Array.isArray(value)) {
    return [
      {
        date: "Unknown",
        event: "Uncertain: Timeline data was not available in the source context.",
        factOrAssumption: "assumption",
        confidence: "low"
      }
    ];
  }

  const entries = value
    .map((event) => {
      const item = (event ?? {}) as Record<string, unknown>;
      const factOrAssumption =
        item.factOrAssumption === "fact" || item.factOrAssumption === "assumption"
          ? item.factOrAssumption
          : "assumption";
      const confidence =
        item.confidence === "high" || item.confidence === "medium" || item.confidence === "low"
          ? item.confidence
          : "low";

      return {
        date: typeof item.date === "string" && item.date.trim() ? item.date.trim() : "Unknown",
        event:
          typeof item.event === "string" && item.event.trim()
            ? item.event.trim()
            : "Uncertain: Event details were not provided.",
        factOrAssumption,
        confidence
      } as TimelineEvent;
    })
    .filter((entry) => entry.event.length > 0);

  return entries.length > 0
    ? entries
    : [
        {
          date: "Unknown",
          event: "Uncertain: Timeline data was not available in the source context.",
          factOrAssumption: "assumption",
          confidence: "low"
        }
      ];
}

function normalizeAnalysisBody(value: unknown, fallbackHeadline: string): AnalysisBody {
  const obj = (value ?? {}) as Record<string, unknown>;

  const headline =
    typeof obj.headline === "string" && obj.headline.trim()
      ? obj.headline.trim()
      : `${fallbackHeadline}: Post-Mortem Draft`;

  const executiveSummary =
    typeof obj.executiveSummary === "string" && obj.executiveSummary.trim()
      ? obj.executiveSummary.trim()
      : "This draft is based on limited context and should be validated against primary reporting before publication.";

  return {
    headline,
    executiveSummary,
    timeline: normalizeTimeline(obj.timeline),
    whatWentWrong: normalizeSection(obj.whatWentWrong),
    whatCouldHaveSavedIt: normalizeSection(obj.whatCouldHaveSavedIt),
    lessonsForFounders: normalizeSection(obj.lessonsForFounders),
    sourceNotes: toStringArray(obj.sourceNotes, ["Uncertain: No source notes provided by model output."])
  };
}

function fallbackAnalysis(input: string, sourceUrl: string | null): AnalysisBody {
  const companyName = guessCompanyName(input, sourceUrl);

  return {
    headline: `${companyName}: Initial Post-Mortem Draft`,
    executiveSummary:
      "This first draft was generated without live model output, so it should be treated as an editorial scaffold. The structure isolates likely failure vectors in funding strategy, market timing, and execution discipline. Convert assumptions into verified facts before publishing.",
    timeline: [
      {
        date: "Founding",
        event: "Assumption: Company formed around a problem with a plausible market gap but unproven monetization path.",
        factOrAssumption: "assumption",
        confidence: "low"
      },
      {
        date: "Early Growth",
        event: "Assumption: Early adoption signaled demand, but retention and cohort quality were mixed.",
        factOrAssumption: "assumption",
        confidence: "low"
      },
      {
        date: "Scale Phase",
        event: "Assumption: Burn increased ahead of durable unit economics and repeatable acquisition channels.",
        factOrAssumption: "assumption",
        confidence: "medium"
      },
      {
        date: "Strategic Pivot",
        event: "Assumption: Product or segment pivot occurred after core go-to-market friction persisted.",
        factOrAssumption: "assumption",
        confidence: "low"
      },
      {
        date: "Decline / Shutdown",
        event: "Assumption: Liquidity runway tightened before measurable turnaround milestones were reached.",
        factOrAssumption: "assumption",
        confidence: "medium"
      }
    ],
    whatWentWrong: {
      facts: [
        "Fact gap: Primary-source financing and board-level timeline data are not yet attached.",
        "Fact gap: Cohort retention and gross margin trends are not present in provided context.",
        "Fact gap: Competitive response evidence is currently missing."
      ],
      assumptions: [
        "Assumption: Capital was deployed into growth before repeatable conversion economics were proven.",
        "Assumption: Leadership accepted a strategic pivot too late to preserve runway.",
        "Assumption: Product differentiation weakened as incumbents tightened distribution."
      ],
      uncertainties: [
        "Uncertain: Whether the core issue was demand weakness or execution breakdown within an otherwise valid market.",
        "Uncertain: Whether fundraising failed due to macro cycle pressure or company-specific metrics."
      ],
      analysis: [
        "Failure likely compounded across funding cadence, GTM efficiency, and speed of corrective decisions.",
        "A late-stage pivot under constrained runway tends to increase complexity while reducing investor confidence.",
        "Without strong retention and margin trends, additional capital often delays rather than fixes structural issues."
      ]
    },
    whatCouldHaveSavedIt: {
      facts: [
        "Fact gap: No verified evidence yet on cost reset attempts or board-approved contingency plans.",
        "Fact gap: There is no source-confirmed sequence of pivot experiments and outcomes.",
        "Fact gap: No confirmed data on enterprise vs self-serve channel performance split."
      ],
      assumptions: [
        "Assumption: Earlier burn reduction could have extended runway enough for a narrower strategic reset.",
        "Assumption: A sharper segment focus may have improved retention and sales efficiency.",
        "Assumption: Alternative financing earlier in the cycle might have avoided forced timing decisions."
      ],
      uncertainties: [
        "Uncertain: Whether an acquisition path was viable before performance deterioration became visible.",
        "Uncertain: Whether leadership had sufficient internal alignment to execute a deep restructuring."
      ],
      analysis: [
        "A survival path usually requires decisive sequencing: protect runway, narrow scope, prove one engine, then scale.",
        "Capital strategy should track milestone realism, not top-line ambition, during volatile market windows.",
        "Pivots are most effective when supported by measurable customer pull, not by investor narrative pressure."
      ]
    },
    lessonsForFounders: {
      facts: [
        "Fact: Post-mortem quality improves materially when timeline milestones are tied to objective metrics.",
        "Fact: Investor appetite is highly timing-sensitive and can change faster than product cycles.",
        "Fact: Distribution advantages by incumbents can compress startup experimentation windows."
      ],
      assumptions: [
        "Assumption: Founders often overestimate the time available to validate a new GTM motion.",
        "Assumption: Teams under pressure delay hard resets to preserve morale and narrative continuity.",
        "Assumption: Early signs of retention fragility are frequently underweighted during fundraising."
      ],
      uncertainties: [
        "Uncertain: Which single intervention would have created the highest probability turnaround in this case.",
        "Uncertain: How much of the outcome was structural market timing versus management execution."
      ],
      analysis: [
        "Runway is a strategy asset: preserve optionality long enough to test one high-conviction thesis at a time.",
        "Treat pivots as capital allocation decisions with explicit kill criteria and reporting cadence.",
        "Keep a standing downside plan with trigger-based actions before external financing conditions deteriorate."
      ]
    },
    sourceNotes: [
      sourceUrl
        ? `Limited source context from provided URL: ${sourceUrl}`
        : "No URL source was provided; draft uses structural startup failure patterns only.",
      "This draft includes assumptions and should be verified against filings, interviews, and funding records before publication."
    ]
  };
}

async function callOpenAI(prompt: string): Promise<unknown | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT
        },
        {
          role: "user",
          content: prompt
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed: ${response.status}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };

  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    return null;
  }

  return extractJson(content);
}

export async function generatePostMortem(input: string): Promise<AnalyzeResult> {
  const sourceUrl = extractUrl(input);
  const urlContext = sourceUrl ? await fetchUrlContext(sourceUrl) : null;

  const companyName = guessCompanyName(input, sourceUrl);

  const prompt = [
    `Target input: ${input}`,
    sourceUrl ? `Source URL: ${sourceUrl}` : "Source URL: not provided",
    urlContext?.title ? `URL title: ${urlContext.title}` : "URL title: unavailable",
    urlContext?.description ? `URL description: ${urlContext.description}` : "URL description: unavailable",
    urlContext?.snippet ? `URL extracted text: ${urlContext.snippet}` : "URL extracted text: unavailable",
    JSON_SCHEMA_INSTRUCTIONS,
    "Ensure output is publishable-quality first draft, not generic filler."
  ].join("\n\n");

  try {
    const modelJson = await callOpenAI(prompt);
    if (modelJson) {
      return {
        body: normalizeAnalysisBody(modelJson, companyName),
        sourceUrl
      };
    }
  } catch {
    // If model call fails, degrade gracefully to a deterministic draft.
  }

  return {
    body: fallbackAnalysis(input, sourceUrl),
    sourceUrl
  };
}
