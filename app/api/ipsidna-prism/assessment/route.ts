import { NextResponse } from "next/server";
import { hasPocketBaseAdmin } from "@/lib/pocketbaseAdmin";
import { resolveLeadsCollection } from "@/lib/pocketbaseCollections";
import { pbGet, pbUpdate } from "@/lib/pocketbaseRecords";

type ChoiceKey = "A" | "B" | "C" | "D";

function scoreAnswers(answers: Record<string, ChoiceKey>) {
  const score = { SEDAN: 0, SUV: 0, SPORTS: 0, OFFROAD: 0 };
  for (const picked of Object.values(answers)) {
    if (picked === "A") score.SEDAN += 1;
    else if (picked === "B") score.SUV += 1;
    else if (picked === "C") score.SPORTS += 1;
    else if (picked === "D") score.OFFROAD += 1;
  }
  return score;
}

function resolveType(score: Record<string, number>): "SEDAN" | "SUV" | "SPORTS" | "OFFROAD" {
  const entries = Object.entries(score).sort((a, b) => b[1] - a[1]);
  const t = entries[0]?.[0] ?? "SEDAN";
  return (t as any) ?? "SEDAN";
}

export async function POST(req: Request) {
  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: false, error: "pocketbase_not_configured" }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as any;
  const lead_id = String(body?.lead_id ?? "").trim();
  const answers = (body?.answers ?? null) as Record<string, ChoiceKey> | null;

  if (!lead_id || !answers || typeof answers !== "object") {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  const score = scoreAnswers(answers);
  const engine_type = resolveType(score);

  const leadsCollection = await resolveLeadsCollection();

  // Persist assessment inside the lead record, because the current PB assessments schema requires relations.
  const lead = await pbGet<any>(leadsCollection, lead_id).catch(() => null);
  if (!lead) return NextResponse.json({ ok: false, error: "lead_not_found" }, { status: 404 });

  const prevQuestion = String(lead.question ?? "");
  const stamp = new Date().toISOString();
  const embedded = {
    kind: "short",
    engine_type,
    score,
    answers,
    saved_at: stamp,
  };

  const block = [``, `---`, `[assessment_json]`, JSON.stringify(embedded), `[/assessment_json]`].join("\n");
  const nextQuestion = (prevQuestion + block).trim();

  await pbUpdate<any>(leadsCollection, lead_id, { question: nextQuestion } as Record<string, unknown>);

  // Use lead id as rid for later retrieval
  return NextResponse.json({ ok: true, id: lead_id, engine_type, score });
}
