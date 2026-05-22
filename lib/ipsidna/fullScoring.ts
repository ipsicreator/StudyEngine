import type { FullChoice, FullDimension } from "./fullQuestions";
import { FULL_QUESTIONS_24 } from "./fullQuestions";

export type FullAnswers = Record<string, FullChoice>;

export type DimensionScore = Record<FullDimension, number>; // 0..100 (higher = higher risk)

export type FullProfile = {
  dimensionScore: DimensionScore;
  topBottlenecks: Array<{ dimension: FullDimension; score: number }>;
  summary: string;
  next2Weeks: string[];
  consultNeed: "low" | "medium" | "high";
};

const DIMENSIONS: FullDimension[] = [
  "reading",
  "representation",
  "inference",
  "verification",
  "organization",
  "stamina",
  "exploration",
];

const defaultScore: DimensionScore = {
  reading: 0,
  representation: 0,
  inference: 0,
  verification: 0,
  organization: 0,
  stamina: 0,
  exploration: 0,
};

function choiceRiskDefault(choice: FullChoice): number {
  // Heuristic: A is often stable, C is often risk, B/D are in-between.
  if (choice === "A") return 0;
  if (choice === "B") return 1;
  if (choice === "C") return 2;
  return 1;
}

// Specific questions where mapping differs (domain-tuned)
const OVERRIDES: Record<string, Record<FullChoice, number>> = {
  F07: { A: 0, B: 1, C: 3, D: 2 }, // 검토 생략
  F09: { A: 0, B: 1, C: 3, D: 2 }, // 오답정리 없음
  F11: { A: 0, B: 2, C: 3, D: 2 }, // 페이스 붕괴
  F15: { A: 0, B: 1, C: 3, D: 2 }, // 반복 실수 원인
  F17: { A: 0, B: 1, C: 3, D: 2 }, // 막판 몰아치기
  F21: { A: 0, B: 1, C: 2, D: 1 }, // 탐구 시작
  F24: { A: 0, B: 1, C: 3, D: 2 }, // 마지막 검토 누락
};

function getRisk(questionId: string, choice: FullChoice): number {
  const override = OVERRIDES[questionId];
  if (override) return override[choice];
  return choiceRiskDefault(choice);
}

function normalizeTo100(raw: number, max: number): number {
  if (max <= 0) return 0;
  const v = Math.round((raw / max) * 100);
  return Math.max(0, Math.min(100, v));
}

function consultNeedFromTop(top: Array<{ dimension: FullDimension; score: number }>): FullProfile["consultNeed"] {
  const highest = top[0]?.score ?? 0;
  if (highest >= 70) return "high";
  if (highest >= 45) return "medium";
  return "low";
}

const LABELS: Record<FullDimension, string> = {
  reading: "조건 읽기",
  representation: "그림·식 전환",
  inference: "개념 연결/응용",
  verification: "실수 방지(검산)",
  organization: "정리/기록 루틴",
  stamina: "집중 지속/페이스",
  exploration: "탐구/확장",
};

export function buildFullProfile(answers: FullAnswers): FullProfile {
  const sum: Record<FullDimension, number> = { ...defaultScore };
  const count: Record<FullDimension, number> = { ...defaultScore };

  for (const q of FULL_QUESTIONS_24) {
    const picked = answers[q.id];
    if (!picked) continue;
    const risk = getRisk(q.id, picked);
    sum[q.dimension] += risk;
    count[q.dimension] += 1;
  }

  const dimensionScore: DimensionScore = { ...defaultScore };
  for (const d of DIMENSIONS) {
    // Each item max risk is 3
    const max = (count[d] || 0) * 3;
    dimensionScore[d] = normalizeTo100(sum[d], max);
  }

  const topBottlenecks = [...DIMENSIONS]
    .map((d) => ({ dimension: d, score: dimensionScore[d] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const consultNeed = consultNeedFromTop(topBottlenecks);

  const summary = `지금 흔들리는 축: ${topBottlenecks.map((t) => `${LABELS[t.dimension]}(${t.score})`).join(", ")}.`;

  const next2Weeks: string[] = [];
  for (const t of topBottlenecks.slice(0, 2)) {
    if (t.dimension === "verification") next2Weeks.push("검토 체크리스트 4줄 고정: 단위·부호·대입·결론(매 문제 마지막 10초).");
    if (t.dimension === "reading") next2Weeks.push("조건 읽기 루틴 고정: ‘단, ~’ 표기 → 핵심 3단어 밑줄 → 한 줄로 다시 쓰기.");
    if (t.dimension === "representation") next2Weeks.push("표상 전환 훈련 10분: 같은 문제를 ‘그림→식→말’ 3가지로 바꿔보기.");
    if (t.dimension === "organization") next2Weeks.push("정리 시스템 1장: 오답/개념을 ‘원인-해결-재발방지’ 3칸 템플릿으로만 기록.");
    if (t.dimension === "stamina") next2Weeks.push("페이스 훈련: 25분 집중+5분 휴식(하루 2세트)로 고정, 막판 몰아치기 금지.");
    if (t.dimension === "inference") next2Weeks.push("추론 훈련: 예시 1개로 끝내지 말고 ‘조건 바꾸기 1회’로 일반화 연습.");
    if (t.dimension === "exploration") next2Weeks.push("탐구 루틴: 질문 1개 → 가설 1개 → 검증 방법 1개 → 5문장 요약(주 2회).");
  }

  if (next2Weeks.length === 0) next2Weeks.push("현 상황(시험/수행/선행)에서 가장 흔들리는 지점 1개를 정해 루틴을 고정하세요.");

  return { dimensionScore, topBottlenecks, summary, next2Weeks, consultNeed };
}
