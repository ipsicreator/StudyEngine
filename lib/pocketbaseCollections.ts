import { pbAdminFetch } from "@/lib/pocketbaseAdmin";

// NOTE: In the current PocketBase setup, `suprema_prism_leads` requires a chained relation
// (student -> profile -> user_id). For Study Engine self-diagnosis funnel we use the dedicated
// collection below that doesn't require relations.
const FALLBACK_LEADS = ["suprema_study_engine_leads", "suprema_prism_leads", "suprima_prism_leads"] as const;
// Prism assessments in this PB also require relations; keep as fallback for future alignment.
const FALLBACK_ASSESSMENTS = ["suprema_prism_assessments", "suprima_prism_assessments"] as const;

function envName(key: string): string | null {
  const v = String(process.env[key] ?? "").trim();
  return v ? v : null;
}

export function leadsCollectionCandidates(): string[] {
  const custom = envName("PB_LEADS_COLLECTION");
  if (custom) return [custom, ...FALLBACK_LEADS];
  return [...FALLBACK_LEADS];
}

export function assessmentsCollectionCandidates(): string[] {
  const custom = envName("PB_ASSESSMENTS_COLLECTION");
  if (custom) return [custom, ...FALLBACK_ASSESSMENTS];
  return [...FALLBACK_ASSESSMENTS];
}

async function exists(collection: string): Promise<boolean> {
  const res = await pbAdminFetch(`/api/collections/${encodeURIComponent(collection)}/records?page=1&perPage=1`, { method: "GET" });
  return res.ok;
}

let cachedLeads: string | null = null;
let cachedAssessments: string | null = null;

export async function resolveLeadsCollection(): Promise<string> {
  if (cachedLeads) return cachedLeads;
  const candidates = leadsCollectionCandidates();
  for (const name of candidates) {
    if (await exists(name)) {
      cachedLeads = name;
      return name;
    }
  }
  throw new Error(`PocketBase leads collection not found. Tried: ${candidates.join(", ")}`);
}

export async function resolveAssessmentsCollection(): Promise<string> {
  if (cachedAssessments) return cachedAssessments;
  const candidates = assessmentsCollectionCandidates();
  for (const name of candidates) {
    if (await exists(name)) {
      cachedAssessments = name;
      return name;
    }
  }
  throw new Error(`PocketBase assessments collection not found. Tried: ${candidates.join(", ")}`);
}
