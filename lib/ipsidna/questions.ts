export type EngineType = "SEDAN" | "SUV" | "SPORTS" | "OFFROAD";

export type ChoiceKey = "A" | "B" | "C" | "D";

export interface PrismQuestion {
  id: string;
  prompt: string;
  choices: Record<ChoiceKey, string>;
}

export const ENGINE_LABEL: Record<EngineType, string> = {
  SEDAN: "세단형( 기본기·누적형)",
  SUV: "SUV형( 이해·연결형)",
  SPORTS: "스포츠카형( 실전·승부형)",
  OFFROAD: "오프로드형( 탐구·변환형)",
};

export const ENGINE_TAGLINE: Record<EngineType, string> = {
  SEDAN: "기본기·누적형 — 루틴과 반복으로 점수를 쌓는 엔진",
  SUV: "이해·연결형 — 맥락과 구조로 실력을 키우는 엔진",
  SPORTS: "실전·승부형 — 속도·집중으로 시험장에서 이기는 엔진",
  OFFROAD: "탐구·변환형 — 전환과 재구성으로 길을 만드는 엔진",
};

export const PRISM_QUESTIONS: PrismQuestion[] = [
  {
    id: "Q01",
    prompt: "공부를 시작할 때 아이가 먼저 하는 행동은?",
    choices: {
      A: "목차·개념을 훑고 순서를 정리한다",
      B: "전체 흐름·우선순위를 잡고 계획을 세운다",
      C: "일단 문제부터 풀며 감각을 올린다",
      D: "다른 방식/도구를 찾아 먼저 실험해본다",
    },
  },
  {
    id: "Q02",
    prompt: "지문이 길어질수록 흔히 나타나는 반응은?",
    choices: {
      A: "조건/키워드에 표시하며 읽는다",
      B: "맥락을 요약해 ‘이야기’로 이해한다",
      C: "대충 감으로 진행하다가 뒤에서 흔들린다",
      D: "도식/그림으로 바꾸면 이해가 빨라진다",
    },
  },
  {
    id: "Q03",
    prompt: "오답을 만났을 때 첫 반응은?",
    choices: {
      A: "어디서 틀렸는지 체크리스트로 찾는다",
      B: "왜 그런지 이유를 말로 풀어본다",
      C: "빨리 다시 풀어 ‘감’을 회복한다",
      D: "다른 풀이/다른 접근으로 재구성한다",
    },
  },
  {
    id: "Q04",
    prompt: "수행평가/과제가 많아지면?",
    choices: {
      A: "루틴으로 쪼개서 처리한다",
      B: "우선순위를 재설계해 버티는 구조를 만든다",
      C: "마감 직전에 몰아친다",
      D: "흥미 있는 과제로 방향을 틀며 완성한다",
    },
  },
  {
    id: "Q05",
    prompt: "설명·서술이 필요한 문제에서 편한 방식은?",
    choices: {
      A: "근거를 문장으로 정리해 말한다",
      B: "연결된 흐름으로 이야기하듯 설명한다",
      C: "핵심만 압축해 짧게 말한다",
      D: "그림/식/표로 먼저 표현한다",
    },
  },
  {
    id: "Q06",
    prompt: "복습할 때 아이의 기본 습관은?",
    choices: {
      A: "정해진 루틴(시간/페이지)으로 한다",
      B: "약한 부분을 골라 연결해서 한다",
      C: "필요할 때만 한다(혹은 건너뛴다)",
      D: "다른 자료/영상/실험으로 확장한다",
    },
  },
  {
    id: "Q07",
    prompt: "낯선 유형 문제가 나오면?",
    choices: {
      A: "기본 원리를 적용해 표준 풀이로 간다",
      B: "비슷한 문제와 연결해 전략을 잡는다",
      C: "일단 시도하면서 패턴을 찾는다",
      D: "규칙을 바꿔보며 새로운 길을 만든다",
    },
  },
  {
    id: "Q08",
    prompt: "실수가 반복될 때 더 가까운 원인은?",
    choices: {
      A: "검산/체크의 루틴이 약하다",
      B: "맥락/조건 연결이 끊긴다",
      C: "속도·집중이 흔들린다",
      D: "방법을 바꾸는 과정에서 기준이 흐려진다",
    },
  },
  {
    id: "Q09",
    prompt: "새 공식/개념을 배우면?",
    choices: {
      A: "노트에 정리하고 예제를 따라간다",
      B: "왜 그런지 배경을 연결해 이해한다",
      C: "바로 문제에 적용하며 몸에 익힌다",
      D: "다른 상황으로 변형해 확장한다",
    },
  },
  {
    id: "Q10",
    prompt: "학원/수업 스타일 선호는?",
    choices: {
      A: "체계적인 커리큘럼/루틴",
      B: "대화·연결 중심의 수업",
      C: "문제·속도 훈련 중심",
      D: "프로젝트/탐구형 수업",
    },
  },
  {
    id: "Q11",
    prompt: "성적이 떨어지면 아이는?",
    choices: {
      A: "계획과 루틴을 다시 세팅한다",
      B: "원인을 말로 정리하고 연결해본다",
      C: "더 강하게 밀어붙인다(속도/양)",
      D: "방법을 갈아엎고 새 판을 짠다",
    },
  },
  {
    id: "Q12",
    prompt: "독서/자료 읽기에서 더 강한 쪽은?",
    choices: {
      A: "요약·정리",
      B: "주제 연결·확장",
      C: "핵심만 빠르게 훑기",
      D: "의문을 만들고 찾아보기",
    },
  },
  {
    id: "Q13",
    prompt: "발표/말하기 상황에서 보이는 특징은?",
    choices: {
      A: "준비한 내용대로 안정적으로 말한다",
      B: "질문에 맞춰 연결해가며 말한다",
      C: "짧고 강하게 핵심만 말한다",
      D: "예시/실험/비유를 만들어 설명한다",
    },
  },
  {
    id: "Q14",
    prompt: "시간 제한이 걸리면?",
    choices: {
      A: "정확도를 지키며 속도를 올린다",
      B: "상황을 보며 전략적으로 조절한다",
      C: "속도를 확 끌어올려 승부한다",
      D: "새로운 루트로 우회해 해결한다",
    },
  },
  {
    id: "Q15",
    prompt: "답안 작성(서술/설명) 방식은?",
    choices: {
      A: "근거→과정→결론 순서로 정리한다",
      B: "맥락을 연결해 흐름으로 쓴다",
      C: "결론부터 쓰고 필요한 것만 덧붙인다",
      D: "표/그림/식으로 구조를 바꾸어 쓴다",
    },
  },
  {
    id: "Q16",
    prompt: "탐구/실험 과제에서 보이는 모습은?",
    choices: {
      A: "자료를 모아 정리하고 보고서로 완성한다",
      B: "의미를 연결해 스토리로 만든다",
      C: "결과 중심으로 빠르게 완성한다",
      D: "가설을 바꾸며 새 시도를 반복한다",
    },
  },
  {
    id: "Q17",
    prompt: "과목 간 연결(수학↔과학 등)을 할 때는?",
    choices: {
      A: "과목별로 분리해 정확히 정리한다",
      B: "연결 지점을 찾아 맥락으로 묶는다",
      C: "필요한 부분만 뽑아 바로 적용한다",
      D: "새로운 아이디어로 확장해본다",
    },
  },
  {
    id: "Q18",
    prompt: "피드백을 받으면?",
    choices: {
      A: "지적된 부분을 반영해 수정한다",
      B: "의도/맥락을 설명하며 조정한다",
      C: "다음에서 바로 만회하려 한다",
      D: "형식을 바꿔 더 좋은 버전으로 만든다",
    },
  },
  {
    id: "Q19",
    prompt: "선행(앞서가기)을 시키면?",
    choices: {
      A: "차근차근 따라가며 안정적으로 한다",
      B: "이해가 되면 빠르게 확장한다",
      C: "속도는 나지만 구멍이 남기 쉽다",
      D: "흥미 없으면 방향을 바꾸려 한다",
    },
  },
  {
    id: "Q20",
    prompt: "문제 풀이 중 메모/표시 습관은?",
    choices: {
      A: "정해진 방식으로 표시한다",
      B: "요약·연결 메모를 남긴다",
      C: "거의 하지 않는다",
      D: "그림/기호로 자유롭게 표시한다",
    },
  },
  {
    id: "Q21",
    prompt: "중요한 시험 전날 아이는?",
    choices: {
      A: "컨디션과 루틴을 지킨다",
      B: "범위를 다시 연결하며 정리한다",
      C: "양을 밀어붙이고 끝낸다",
      D: "마음을 바꾸고 다른 전략을 꺼낸다",
    },
  },
  {
    id: "Q22",
    prompt: "국어/사회 같은 과목에서 더 강한 방식은?",
    choices: {
      A: "정리·암기 루틴",
      B: "연결·이해 중심",
      C: "문제풀이/시간 관리",
      D: "탐구·확장 학습",
    },
  },
  {
    id: "Q23",
    prompt: "어려운 문제를 만나면?",
    choices: {
      A: "단계별로 체크하며 풀어간다",
      B: "조건과 의미를 다시 연결해본다",
      C: "일단 밀어붙이고 감으로 돌파한다",
      D: "새 규칙/새 관점으로 다시 만든다",
    },
  },
  {
    id: "Q24",
    prompt: "학습 동기(스위치)는 무엇에 더 가깝나요?",
    choices: {
      A: "성취 체크와 루틴 유지",
      B: "의미/목적이 명확할 때",
      C: "경쟁/승부가 걸렸을 때",
      D: "호기심/탐색이 살아날 때",
    },
  },
];

export type PrismAnswers = Record<string, ChoiceKey>;

export interface PrismScore {
  SEDAN: number;
  SUV: number;
  SPORTS: number;
  OFFROAD: number;
}

export const emptyScore = (): PrismScore => ({ SEDAN: 0, SUV: 0, SPORTS: 0, OFFROAD: 0 });

export function scoreAnswers(answers: PrismAnswers): PrismScore {
  const score = emptyScore();
  for (const q of PRISM_QUESTIONS) {
    const picked = answers[q.id];
    if (!picked) continue;
    if (picked === "A") score.SEDAN += 1;
    if (picked === "B") score.SUV += 1;
    if (picked === "C") score.SPORTS += 1;
    if (picked === "D") score.OFFROAD += 1;
  }
  return score;
}

export function resolveEngineType(score: PrismScore): EngineType {
  const entries: Array<[EngineType, number]> = [
    ["SEDAN", score.SEDAN],
    ["SUV", score.SUV],
    ["SPORTS", score.SPORTS],
    ["OFFROAD", score.OFFROAD],
  ];
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}
