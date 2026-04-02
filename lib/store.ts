import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { createShareId } from "@/lib/id";
import { AnalysisBody, AnalysisRecord, StoreShape } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "analyses.json");

const EMPTY_STORE: StoreShape = { analyses: [] };

async function ensureStoreFile(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });

  try {
    await readFile(DATA_FILE, "utf-8");
  } catch {
    await writeFile(DATA_FILE, JSON.stringify(EMPTY_STORE, null, 2), "utf-8");
  }
}

async function readStore(): Promise<StoreShape> {
  await ensureStoreFile();
  const raw = await readFile(DATA_FILE, "utf-8");

  try {
    const parsed = JSON.parse(raw) as StoreShape;

    if (!parsed || !Array.isArray(parsed.analyses)) {
      return EMPTY_STORE;
    }

    return parsed;
  } catch {
    return EMPTY_STORE;
  }
}

async function writeStore(store: StoreShape): Promise<void> {
  await ensureStoreFile();
  await writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf-8");
}

export async function listAnalyses(limit = 20): Promise<AnalysisRecord[]> {
  const store = await readStore();

  return [...store.analyses]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function getAnalysisById(id: string): Promise<AnalysisRecord | null> {
  const store = await readStore();
  return store.analyses.find((analysis) => analysis.id === id) ?? null;
}

export async function saveAnalysis(input: {
  input: string;
  body: AnalysisBody;
  sourceUrl: string | null;
}): Promise<AnalysisRecord> {
  const store = await readStore();

  const analysis: AnalysisRecord = {
    id: createShareId(),
    input: input.input,
    createdAt: new Date().toISOString(),
    sourceUrl: input.sourceUrl,
    body: input.body
  };

  store.analyses.push(analysis);
  await writeStore(store);

  return analysis;
}
