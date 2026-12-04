export type DummyCustomer = {
  id: string;
  name: string;
  age: number;
  job: string;
  family: string;
  status: string;
  grade: string;
  assignedMp: string;
  monthlyPremium: string;
  lastContact: string;
  summary: string;
  needs: string[];
  riskPoints: string[];
};

export type AiInsight = {
  title: string;
  detail: string;
  scoreLabel: string;
  score: string;
};

export type RecommendedProduct = {
  name: string;
  reason: string;
  fit: string;
  premium: string;
};

export type ScriptBlock = {
  title: string;
  content: string;
};

export type Objection = {
  objection: string;
  reply: string;
};

export type Caution = {
  title: string;
  detail: string;
};

export const DUMMY_CUSTOMERS: DummyCustomer[] = [
  {
    id: "dummy-1",
    name: "김지훈",
    age: 42,
    job: "한빛테크 대표이사",
    family: "배우자 + 자녀 2명",
    status: "VIP",
    grade: "다이아몬드",
    assignedMp: "이수진",
    monthlyPremium: "485,000원",
    lastContact: "2026.08.05",
    summary:
      "기업 CEO로 보장 리모델링과 퇴직연금에 관심이 높습니다. 가족 보장 강화와 절세 니즈가 함께 있습니다.",
    needs: ["종신보험 리모델링", "가족보장 강화", "퇴직연금"],
    riskPoints: ["기존 특약 중복 가능성", "배우자 의견 확인 필요"],
  },
  {
    id: "dummy-2",
    name: "박서연",
    age: 36,
    job: "네이처푸드 마케팅팀장",
    family: "맞벌이 · 자녀 2명",
    status: "계약예정",
    grade: "골드",
    assignedMp: "정우성",
    monthlyPremium: "—",
    lastContact: "2026.08.06",
    summary:
      "실손 전환과 암보험 추가를 검토 중입니다. 다음 주 배우자 동석 미팅이 예정되어 있습니다.",
    needs: ["실손보험 전환", "암보험", "자녀 교육비"],
    riskPoints: ["타사 해지 일정 조율", "납입 여력 재확인"],
  },
  {
    id: "dummy-3",
    name: "최민재",
    age: 31,
    job: "스타트업랩 CTO",
    family: "미혼",
    status: "리쿠르팅 가능",
    grade: "실버",
    assignedMp: "한예린",
    monthlyPremium: "—",
    lastContact: "2026.08.01",
    summary:
      "재무설계와 MP 커리어에 관심을 보였습니다. 업계 네트워크가 넓어 소개·리쿠르팅 가능성이 높습니다.",
    needs: ["기본 재무설계", "MP 커리어", "장기저축"],
    riskPoints: ["업무 병행 가능 여부", "초기 활동 부담"],
  },
];

export const DUMMY_AI_ANALYSIS: Record<string, AiInsight[]> = {
  "dummy-1": [
    {
      title: "보장 공백",
      detail: "배우자·자녀 보장 대비 CEO 본인 고액보장 비중이 높아, 유족보장 재설계가 유효합니다.",
      scoreLabel: "우선순위",
      score: "높음",
    },
    {
      title: "상담 타이밍",
      detail: "최근 방문상담에서 긍정적 반응이 확인되어, 제안서 기반 클로징에 적합합니다.",
      scoreLabel: "전환 가능성",
      score: "82%",
    },
    {
      title: "추천 전략",
      detail: "종신 리모델링 + 퇴직연금 패키지로 보장과 절세 니즈를 동시에 해결하세요.",
      scoreLabel: "적합도",
      score: "A+",
    },
  ],
  "dummy-2": [
    {
      title: "계약 임박",
      detail: "실손 전환 비교가 완료된 상태로, 배우자 동석 미팅에서 최종 의사결정이 예상됩니다.",
      scoreLabel: "우선순위",
      score: "최상",
    },
    {
      title: "상품 포커스",
      detail: "실손 전환의 체감 혜택과 암보험 진단비의 현실적 필요성을 함께 제시하세요.",
      scoreLabel: "전환 가능성",
      score: "76%",
    },
    {
      title: "리스크",
      detail: "기존 상품 해지 일정과 보장 공백 기간을 명확히 안내해야 신뢰가 유지됩니다.",
      scoreLabel: "주의도",
      score: "중간",
    },
  ],
  "dummy-3": [
    {
      title: "이중 기회",
      detail: "고객이자 잠재 MP입니다. 재무설계 상담과 커리어 소개를 단계적으로 병행하세요.",
      scoreLabel: "우선순위",
      score: "중간",
    },
    {
      title: "성향 분석",
      detail: "데이터·논리 기반 설명을 선호합니다. 수입 구조와 활동 프로세스를 수치로 제시하세요.",
      scoreLabel: "반응도",
      score: "양호",
    },
    {
      title: "다음 액션",
      detail: "설명회 초청 전, 1:1로 파트타임 가능성과 초기 3개월 로드맵을 공유하세요.",
      scoreLabel: "적합도",
      score: "B+",
    },
  ],
};

export const DUMMY_PRODUCTS: Record<string, RecommendedProduct[]> = {
  "dummy-1": [
    {
      name: "종신보험 리모델링",
      reason: "기존 보장 중복을 정리하고 유족보장 효율을 높입니다.",
      fit: "최우선",
      premium: "월 28만~",
    },
    {
      name: "퇴직연금/연금저축",
      reason: "CEO 절세와 노후 준비 니즈에 동시에 부합합니다.",
      fit: "추천",
      premium: "월 50만~",
    },
    {
      name: "가족 종합보장",
      reason: "배우자·자녀 보장을 한 번에 점검할 수 있습니다.",
      fit: "보조",
      premium: "월 18만~",
    },
  ],
  "dummy-2": [
    {
      name: "실손의료비보험",
      reason: "타사 대비 갱신·자기부담 구조가 유리합니다.",
      fit: "최우선",
      premium: "월 4만~",
    },
    {
      name: "암보험",
      reason: "진단비 중심으로 맞벌이 가정의 치료비 리스크를 보완합니다.",
      fit: "추천",
      premium: "월 6만~",
    },
    {
      name: "자녀교육보험",
      reason: "장기 교육비 준비와 강제저축 니즈에 적합합니다.",
      fit: "보조",
      premium: "월 10만~",
    },
  ],
  "dummy-3": [
    {
      name: "기본 보장설계 패키지",
      reason: "젊은 전문직의 입원·수술·진단비를 균형 있게 구성합니다.",
      fit: "최우선",
      premium: "월 7만~",
    },
    {
      name: "적립형 저축보험",
      reason: "목돈 마련과 강제저축 습관 형성에 도움이 됩니다.",
      fit: "추천",
      premium: "월 20만~",
    },
    {
      name: "MP 온보딩 플랜",
      reason: "상담용 상품이 아니라 커리어 진입용 로드맵으로 활용합니다.",
      fit: "리쿠르팅",
      premium: "상담 연계",
    },
  ],
};

export const DUMMY_SCRIPTS: Record<string, ScriptBlock[]> = {
  "dummy-1": [
    {
      title: "오프닝",
      content:
        "대표님, 지난번에 말씀하신 종신 리모델링과 퇴직연금 관점에서 오늘은 ‘보장 효율’과 ‘절세’ 두 축으로 정리해 드렸습니다.",
    },
    {
      title: "핵심 멘트",
      content:
        "지금 구조는 보장은 충분하지만, 가족 단위로 보면 우선순위가 조금 흩어져 있습니다. 같은 보험료로 유족보장과 노후를 더 선명하게 만들 수 있습니다.",
    },
    {
      title: "클로징",
      content:
        "배우자분 의견만 확인되면, 이번 주 안에 특약 조정안과 예상 보험료를 확정해서 바로 진행할 수 있습니다.",
    },
  ],
  "dummy-2": [
    {
      title: "오프닝",
      content:
        "서연님, 지난번 비교표를 기준으로 오늘은 실손 전환 시 달라지는 점과 암보험 추가 시 가계 부담을 함께 보여드리겠습니다.",
    },
    {
      title: "핵심 멘트",
      content:
        "맞벌이·자녀 둘이시면 큰 치료비보다 ‘갑자기 나가는 현금’이 더 부담입니다. 그래서 실손 + 진단비를 세트로 보는 게 현실적입니다.",
    },
    {
      title: "클로징",
      content:
        "배우자분과 함께 보시면 바로 결정하실 수 있게, 해지 일정과 신규 보장 시작일을 한 장으로 정리해 두었습니다.",
    },
  ],
  "dummy-3": [
    {
      title: "오프닝",
      content:
        "민재님, 오늘은 두 가지를 나눠 말씀드릴게요. 하나는 개인 재무설계, 다른 하나는 관심 주신 MP 활동의 현실적인 그림입니다.",
    },
    {
      title: "핵심 멘트",
      content:
        "엔지니어분들은 구조를 먼저 보고 결정하십니다. 그래서 수입 구조, 주간 활동량, 첫 3개월 목표를 숫자로 보여드리겠습니다.",
    },
    {
      title: "클로징",
      content:
        "부담 없이 설명회만 먼저 들어보셔도 좋습니다. 들어보시고 ‘해볼 만하다’ 싶으시면 그때  Mentoring 일정을 잡겠습니다.",
    },
  ],
};

export const DUMMY_OBJECTIONS: Record<string, Objection[]> = {
  "dummy-1": [
    {
      objection: "지금 보험료가 이미 부담스러운데요.",
      reply:
        "전체 증액이 아니라 중복 특약을 정리해 같은 예산에서 효율을 높이는 방향입니다. 순증 부담은 최소화하겠습니다.",
    },
    {
      objection: "배우자랑 상의해야 해서요.",
      reply:
        "맞습니다. 그래서 배우자분이 보시기에 쉬운 1장 요약본을 준비했습니다. 핵심만 함께 보시면 됩니다.",
    },
  ],
  "dummy-2": [
    {
      objection: "기존 거 해지하면 보장이 비지 않나요?",
      reply:
        "해지일과 신규 보장 개시일을 겹치게 설계해서 공백이 생기지 않도록 일정을 맞춰드리겠습니다.",
    },
    {
      objection: "암보험은 나중에 해도 되지 않나요?",
      reply:
        "가능합니다. 다만 나이·건강 고지 조건이 유리한 지금이 가입 비용 측면에서 더 낫습니다.",
    },
  ],
  "dummy-3": [
    {
      objection: "본업이 바빠서 MP는 어려울 것 같아요.",
      reply:
        "처음부터 풀타임이 아니라, 주 4~6시간 기준으로 시작하는 파트타임 모델을 기준으로 설명드리겠습니다.",
    },
    {
      objection: "보험 권유가 부담스러워요.",
      reply:
        "강매가 아니라 상담 설계와 소개 중심입니다. 먼저 본인 재무설계만 진행하셔도 충분합니다.",
    },
  ],
};

export const DUMMY_CAUTIONS: Record<string, Caution[]> = {
  "dummy-1": [
    {
      title: "고지의무",
      detail: "최근 건강검진·병력 고지 누락이 없도록 사전 체크리스트를 확인하세요.",
    },
    {
      title: "의사결정권자",
      detail: "최종 결정은 배우자 동의가 필요합니다. 단독 클로징을 서두르지 마세요.",
    },
    {
      title: "기존계약",
      detail: "해지/감액 전 해약환급금과 보장 공백을 반드시 비교 설명하세요.",
    },
  ],
  "dummy-2": [
    {
      title: "해지 타이밍",
      detail: "타사 실손 해지 전에 신규 청약 일정을 확정해 공백을 방지하세요.",
    },
    {
      title: "가계 예산",
      detail: "맞벌이 소득 변동을 고려해 월 납입 상한을 먼저 합의하세요.",
    },
    {
      title: "자녀 특약",
      detail: "자녀 특약은 필요 보장만 선별해 보험료 저항을 낮추세요.",
    },
  ],
  "dummy-3": [
    {
      title: "기대치 관리",
      detail: "MP 수입을 과장하지 말고, 초기 3개월은 학습·활동량 중심으로 안내하세요.",
    },
    {
      title: "관계 우선",
      detail: "리쿠르팅보다 신뢰 구축이 먼저입니다. 첫 미팅은 재무상담에 집중하세요.",
    },
    {
      title: "후속 일정",
      detail: "설명회 초청 시 일정·장소를 바로 제안해 흐름이 끊기지 않게 하세요.",
    },
  ],
};
