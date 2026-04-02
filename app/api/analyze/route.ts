import { NextRequest, NextResponse } from "next/server";

import { generatePostMortem } from "@/lib/analyzer";
import { saveAnalysis } from "@/lib/store";

interface AnalyzePayload {
  input?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const payload = (await request.json()) as AnalyzePayload;
    const input = payload.input?.trim();

    if (!input) {
      return NextResponse.json({ error: "Input is required." }, { status: 400 });
    }

    if (input.length > 2000) {
      return NextResponse.json({ error: "Input is too long." }, { status: 400 });
    }

    const result = await generatePostMortem(input);
    const analysis = await saveAnalysis({
      input,
      body: result.body,
      sourceUrl: result.sourceUrl
    });

    return NextResponse.json({
      id: analysis.id,
      path: `/analysis/${analysis.id}`
    });
  } catch {
    return NextResponse.json(
      {
        error: "Could not generate analysis right now. Try again."
      },
      { status: 500 }
    );
  }
}
