import { NextResponse } from "next/server";
import { hasPocketBaseAdmin } from "@/lib/pocketbaseAdmin";
import { resolveLeadsCollection } from "@/lib/pocketbaseCollections";
import { pbCreate, pbGet, pbUpdate } from "@/lib/pocketbaseRecords";
import { appendPbBlock } from "@/lib/studyEnginePbBlocks";

type Payload = {
  lead_id?: unknown;
  engine_type?: unknown;
  answers?: unknown;
  profile?: unknown;
  reliability?: unknown;
};

function asText(v: unknown): string {
  return String(v ?? "").trim();
}

export async function POST(req: Request) {
  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: false, error: "pocketbase_not_configured" }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as Payload | null;
  const lead_id = asText(body?.lead_id);
  const engine_type = asText(body?.engine_type);
  const answers = body?.answers ?? null;
  const profile = body?.profile ?? null;
  const reliability = body?.reliability ?? null;

  if (!engine_type || !answers || !profile) {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  const leadsCollection = await resolveLeadsCollection();

  const stamp = new Date().toISOString();
  const embedded = {
    kind: "full",
    engine_type,
    profile,
    answers,
    reliability,
    saved_at: stamp,
  };

  let id = lead_id;
  let rec: any | null = null;

  if (id) {
    rec = await pbGet<any>(leadsCollection, id).catch(() => null);
  }

  if (!rec) {
    const created = await pbCreate<any>(leadsCollection, {
      parent_name: "",
      phone: "",
      question: `[study-engine][full]\ncreated_at: ${stamp}`,
      preferred_date: "",
      status: "new",
      created_at: stamp,
    });
    id = String(created?.id ?? "").trim();
    if (!id) return NextResponse.json({ ok: false, error: "create_failed" }, { status: 500 });
    rec = created;
  }

  const prevQuestion = String(rec?.question ?? "");
  const nextQuestion = appendPbBlock(prevQuestion, "full_assessment_json", embedded);
  await pbUpdate<any>(leadsCollection, id, { question: nextQuestion } as Record<string, unknown>);

  return NextResponse.json({ ok: true, id });
}

