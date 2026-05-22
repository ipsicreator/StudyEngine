import type { FullChoice } from "./fullQuestions";

export type ReliabilityQuestion = {
  id: string;
  pairId: string;
  prompt: string;
  choices: Record<FullChoice, string>;
};

export const RELIABILITY_QUESTIONS_6: ReliabilityQuestion[] = [
  {
    id: "R01",
    pairId: "F07",
    prompt: "답을 낸 뒤, 검토/확인 습관은 더 가까운 쪽은?",
    choices: {
      A: "끝나고 반드시 검토한다",
      B: "중간중간 핵심만 체크한다",
      C: "대부분 안 한다(시간이 없거나 귀찮다)",
      D: "틀렸을 때만 다시 본다",
    },
  },
  {
    id: "R02",
    pairId: "F14",
    prompt: "계획이 한 번 흔들렸을 때, 회복 방식은?",
    choices: {
      A: "다음 날부터 다시 원래 루틴으로 복귀한다",
      B: "우선순위를 조정해 현실적으로 재설계한다",
      C: "단기간에 몰아서 따라잡으려 한다",
      D: "루틴 자체를 새로 바꿔본다",
    },
  },
  {
    id: "R03",
    pairId: "F18",
    prompt: "집중이 끊길 때, 가장 효과가 좋은 리셋 방식은?",
    choices: {
      A: "짧은 휴식 후 같은 루틴으로 복귀",
      B: "‘왜 하는지’ 목적을 다시 연결",
      C: "짧은 시간 몰아치기(타이머 승부)",
      D: "과목/방식을 바꿔 분위기 전환",
    },
  },
  {
    id: "R04",
    pairId: "F11",
    prompt: "난이도가 올라가면 아이의 페이스는?",
    choices: {
      A: "속도를 조절하며 끝까지 간다",
      B: "의미를 잡으면 다시 살아난다",
      C: "초반에 밀어붙이다가 중반에 무너진다",
      D: "방법을 바꾸려다 시간 소모가 커진다",
    },
  },
  {
    id: "R05",
    pairId: "F13",
    prompt: "학습 자료(프린트/노트/문제집) 관리 방식은?",
    choices: {
      A: "폴더/순서가 정해져 있다",
      B: "연결되는 것끼리 묶어둔다",
      C: "필요할 때 찾아본다(흩어져 있다)",
      D: "필요하면 새로 만들어 재구성한다",
    },
  },
  {
    id: "R06",
    pairId: "F04",
    prompt: "긴 지문을 읽고 난 뒤, 이해가 맞는지 확인하는 방법은?",
    choices: {
      A: "문장 옆에 체크/핵심 메모를 남긴다",
      B: "요지를 말로 설명해본다",
      C: "바로 문제를 풀어 결과로 확인한다",
      D: "그림/도식으로 재구성해본다",
    },
  },
];

export type ReliabilitySummary = {
  answeredPairs: number;
  matchCount: number;
  score: number; // 0-100
  level: "high" | "medium" | "low";
};

export function calcReliability(mainAnswers: Record<string, FullChoice>, relAnswers: Record<string, FullChoice>): ReliabilitySummary {
  let answeredPairs = 0;
  let matchCount = 0;

  for (const q of RELIABILITY_QUESTIONS_6) {
    const mainPicked = mainAnswers[q.pairId];
    const relPicked = relAnswers[q.id];
    if (!mainPicked || !relPicked) continue;
    answeredPairs += 1;
    if (mainPicked === relPicked) matchCount += 1;
  }

  const score = answeredPairs === 0 ? 0 : Math.round((matchCount / answeredPairs) * 100);
  const level: ReliabilitySummary["level"] = score >= 84 ? "high" : score >= 60 ? "medium" : "low";
  return { answeredPairs, matchCount, score, level };
}

