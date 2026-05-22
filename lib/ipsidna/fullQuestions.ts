export type FullChoice = "A" | "B" | "C" | "D";

export type FullDimension =
  | "reading" // 조건 읽기/문장 해석
  | "representation" // 표상 전환(그림·식·표)
  | "inference" // 추론·일반화
  | "verification" // 검토·검산
  | "organization" // 정리·기록·시스템
  | "stamina" // 지속성·페이스
  | "exploration"; // 탐구·질문·확장

export interface FullQuestion {
  id: string;
  dimension: FullDimension;
  prompt: string;
  choices: Record<FullChoice, string>;
}

export const FULL_QUESTIONS_24: FullQuestion[] = [
  // reading (1-4)
  {
    id: "F01",
    dimension: "reading",
    prompt: "문제 조건이 길 때 아이가 가장 먼저 하는 일은?",
    choices: {
      A: "조건을 표시하고 핵심만 뽑는다",
      B: "문장을 요약해 의미를 연결한다",
      C: "일단 풀면서 필요한 조건을 뒤늦게 찾는다",
      D: "그림/표로 바꿔보며 다시 읽는다",
    },
  },
  {
    id: "F02",
    dimension: "reading",
    prompt: "‘단, …일 때’ 같은 조건 문장에서 자주 생기는 실수는?",
    choices: {
      A: "거의 없다(표시·체크를 한다)",
      B: "조건끼리의 관계를 놓치기 쉽다",
      C: "조건을 대충 읽고 속도로 밀어붙인다",
      D: "표현을 바꾸는 과정에서 조건이 변형된다",
    },
  },
  {
    id: "F03",
    dimension: "reading",
    prompt: "서술형(설명형) 답안을 쓸 때 더 가까운 방식은?",
    choices: {
      A: "근거→과정→결론 순서로 쓴다",
      B: "맥락을 연결해 흐름으로 쓴다",
      C: "결론 먼저, 필요한 것만 덧붙인다",
      D: "그림/표/식으로 구조를 바꿔 쓴다",
    },
  },
  {
    id: "F04",
    dimension: "reading",
    prompt: "긴 지문을 읽고 난 뒤, 이해가 맞는지 확인하는 방법은?",
    choices: {
      A: "문장 옆에 체크/핵심 메모를 남긴다",
      B: "요지를 말로 설명해본다",
      C: "바로 문제를 풀어 결과로 확인한다",
      D: "그림/도식으로 재구성해본다",
    },
  },

  // representation (5-8)
  {
    id: "F05",
    dimension: "representation",
    prompt: "수학에서 ‘그림을 그려보자’가 효과적일 때 아이의 반응은?",
    choices: {
      A: "정해진 방식으로 간단히 그린다",
      B: "그림을 통해 의미를 연결한다",
      C: "그림 없이도 빨리 풀고 싶어 한다",
      D: "여러 형태의 도식/표현을 시도한다",
    },
  },
  {
    id: "F06",
    dimension: "representation",
    prompt: "문제를 ‘식’으로 옮길 때 흔히 겪는 어려움은?",
    choices: {
      A: "규칙대로 옮기면 크게 어렵지 않다",
      B: "의미는 아는데 기호화가 느리다",
      C: "빨리 쓰다 식이 틀리거나 빠진다",
      D: "표현을 바꾸다 기준이 흔들린다",
    },
  },
  {
    id: "F07",
    dimension: "verification",
    prompt: "검토/검산은 보통 어떻게 하나요?",
    choices: {
      A: "끝나고 반드시 검토한다",
      B: "중간중간 핵심만 체크한다",
      C: "대부분 안 한다(시간이 없거나 귀찮다)",
      D: "틀렸을 때만 다시 본다",
    },
  },
  {
    id: "F08",
    dimension: "representation",
    prompt: "표/그래프 문제에서 점수를 잘 내기 위해 필요한 것은?",
    choices: {
      A: "정해진 읽는 순서와 체크 루틴",
      B: "비교/추세를 연결해서 보는 능력",
      C: "빠르게 핵심만 뽑는 속도",
      D: "다르게 표현해보는 전환 능력",
    },
  },

  // inference (9-12)
  {
    id: "F09",
    dimension: "organization",
    prompt: "오답노트를 만들 때 실제로 하는 방식은?",
    choices: {
      A: "틀린 이유/유형/해결 루틴을 짧게 적는다",
      B: "비슷한 문제를 연결해 맥락으로 정리한다",
      C: "잘 하지 않는다(다시 풀면 된다고 생각한다)",
      D: "문제/풀이를 재구성해 ‘나만의 버전’으로 만든다",
    },
  },
  {
    id: "F10",
    dimension: "inference",
    prompt: "한 문제에서 얻은 규칙을 다른 문제에 적용할 때는?",
    choices: {
      A: "조건이 맞을 때만 정확히 적용한다",
      B: "맥락이 비슷하면 확장해 적용한다",
      C: "감으로 적용하다가 헷갈릴 때가 있다",
      D: "아예 더 일반화/변형해본다",
    },
  },
  {
    id: "F11",
    dimension: "stamina",
    prompt: "난이도가 올라가면 아이의 페이스는?",
    choices: {
      A: "속도를 조절하며 끝까지 간다",
      B: "의미를 잡으면 다시 살아난다",
      C: "초반에 밀어붙이다가 중반에 무너진다",
      D: "방법을 바꾸려다 시간 소모가 커진다",
    },
  },
  {
    id: "F12",
    dimension: "inference",
    prompt: "‘왜?’를 묻는 질문(원리/이유) 앞에서 아이는?",
    choices: {
      A: "정의·근거를 근거로 답한다",
      B: "예시를 연결해 설명한다",
      C: "정답만 말하고 설명은 짧다",
      D: "다른 사례로 확장해본다",
    },
  },

  // organization (13-16)
  {
    id: "F13",
    dimension: "organization",
    prompt: "학습 자료(프린트/노트/문제집) 관리 방식은?",
    choices: {
      A: "폴더/순서가 정해져 있다",
      B: "연결되는 것끼리 묶어둔다",
      C: "필요할 때 찾아본다(흩어져 있다)",
      D: "필요하면 새로 만들어 재구성한다",
    },
  },
  {
    id: "F14",
    dimension: "organization",
    prompt: "계획표/루틴이 흔들릴 때 회복하는 방식은?",
    choices: {
      A: "다음 날부터 다시 원래 루틴으로 복귀한다",
      B: "우선순위를 조정해 현실적으로 재설계한다",
      C: "단기간에 몰아서 따라잡으려 한다",
      D: "루틴 자체를 새로 바꿔본다",
    },
  },
  {
    id: "F15",
    dimension: "verification",
    prompt: "실수가 반복될 때 아이에게 가장 부족한 것은?",
    choices: {
      A: "체크리스트/검산 습관",
      B: "조건 연결(‘이 조건이면 이것도…’)",
      C: "속도 조절(급해져서 놓친다)",
      D: "표현 전환 과정의 기준(바꾸다 어긋남)",
    },
  },
  {
    id: "F16",
    dimension: "organization",
    prompt: "시험 대비를 시작할 때 가장 먼저 하는 일은?",
    choices: {
      A: "범위/단원별 계획을 세운다",
      B: "출제 포인트를 연결해 큰 흐름을 잡는다",
      C: "문제부터 많이 풀며 감을 올린다",
      D: "새 자료/새 방식으로 판을 바꿔본다",
    },
  },

  // stamina (17-20)
  {
    id: "F17",
    dimension: "stamina",
    prompt: "마감/시험 직전에는 주로 어떤 패턴이 나오나요?",
    choices: {
      A: "페이스를 지키며 마무리한다",
      B: "중요한 것만 골라 집중한다",
      C: "막판에 몰아치며 체력이 떨어진다",
      D: "갑자기 전략을 바꾸며 흔들린다",
    },
  },
  {
    id: "F18",
    dimension: "stamina",
    prompt: "집중이 끊길 때 가장 효과적인 리셋 방법은?",
    choices: {
      A: "짧은 휴식 후 같은 루틴으로 복귀",
      B: "‘왜 하는지’ 목적을 다시 연결",
      C: "짧은 시간 몰아치기(타이머 승부)",
      D: "과목/방식을 바꿔 분위기 전환",
    },
  },
  {
    id: "F19",
    dimension: "verification",
    prompt: "풀이가 맞았는지 확인할 때 더 자주 쓰는 방식은?",
    choices: {
      A: "검산/역산/체크리스트",
      B: "설명을 말로 다시 해보기",
      C: "시간이 없으면 넘어가기",
      D: "다른 풀이로 교차검증",
    },
  },
  {
    id: "F20",
    dimension: "stamina",
    prompt: "학습을 ‘지속’하게 만드는 핵심은?",
    choices: {
      A: "루틴과 성취 체크",
      B: "의미/맥락(목적)이 분명할 때",
      C: "승부/성과가 보일 때",
      D: "호기심/탐색이 살아날 때",
    },
  },

  // exploration (21-24)
  {
    id: "F21",
    dimension: "exploration",
    prompt: "탐구 활동을 시작할 때 아이가 가장 먼저 하는 일은?",
    choices: {
      A: "자료를 찾고 정리한다",
      B: "주제를 연결해 질문을 만든다",
      C: "빠르게 결과물부터 만든다",
      D: "가설을 세우고 실험/검증을 설계한다",
    },
  },
  {
    id: "F22",
    dimension: "exploration",
    prompt: "새로운 분야를 접하면 학습 방식은?",
    choices: {
      A: "기본서/정석을 따른다",
      B: "전체 지도를 그리며 연결한다",
      C: "핵심만 뽑아 빠르게 진입한다",
      D: "직접 만들어보며 시행착오로 배운다",
    },
  },
  {
    id: "F23",
    dimension: "exploration",
    prompt: "질문을 만들고 확장하는 힘은 어떤가요?",
    choices: {
      A: "정해진 틀 안에서 질문한다",
      B: "주제와 관련 개념을 연결해 질문한다",
      C: "질문은 적지만 답은 빠르다",
      D: "질문이 많고 새로운 관점이 자주 나온다",
    },
  },
  {
    id: "F24",
    dimension: "verification",
    prompt: "마지막 검토 단계에서 자주 빠지는 것은?",
    choices: {
      A: "거의 없다(마무리 체크가 있다)",
      B: "조건/단위를 놓친다",
      C: "시간 압박으로 검토를 생략한다",
      D: "표현을 바꾸다 스스로 헷갈린다",
    },
  },
];

