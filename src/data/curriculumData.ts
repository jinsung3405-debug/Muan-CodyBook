import { RosterStudent, StudioGarmentItem } from "../types";

export const ACHIEVEMENT_STANDARDS = [
  {
    code: "[9기가01-02]",
    title: "청소년기 성장·건강과 의생활 실천",
    description:
      "[9기가01-02] 의생활, 식생활이 청소년기 성장과 건강에 미치는 영향을 탐색하고 성장과 건강을 위해 바람직한 의생활과 식생활의 실천 방안을 탐색하여 이를 실천한다.",
  },
  {
    code: "[9기가01-04]",
    title: "의복 디자인 요소 적용 및 TPO 의생활",
    description:
      "[9기가01-04] 의복 디자인의 요소를 적용한 개성 있는 옷차림을 통해 자신을 긍정적으로 표현하고 때와 장소 시간을 고려한 옷차림을 탐색하여 타인을 배려하는 의생활을 실천할 수 있다.",
  },
];

export const ASSESSMENT_OVERVIEW = {
  taskTitle: "나만의 코디북 만들기",
  weightPercent: 40,
  totalMaxScore: 100,
  baseScore: 30,
  blankScore: 10,
  evaluationTypes: ["프로젝트", "포트폴리오", "교사 관찰 및 기록", "동료평가"],
  regulationNotes: [
    "학업성적관리규정에 의한 미응시자인 경우 규정에 따라 처리",
    "감염병 관련 등교중지 등으로 인한 결시생의 경우 규정에 따라 처리",
  ],
};

export const ACHIEVEMENT_LEVELS = [
  {
    level: "A",
    desc: "의복디자인 요소 및 옷차림을 통한 자아표현 방법에 대한 이해를 바탕으로 의복디자인 요소를 고려한 옷차림을 통해 자신을 표현하여 자신에 대한 긍정적 태도를 갖는다.",
  },
  {
    level: "B",
    desc: "의복디자인 요소 및 옷차림을 통한 자아표현 방법에 대한 이해를 바탕으로 자기이미지에 맞는 옷차림을 탐색하여 자신에 대한 긍정적 태도를 갖는다.",
  },
  {
    level: "C",
    desc: "의복디자인 요소·옷차림을 통한 자아표현의 중요성에 대한 이해를 바탕으로 자기이미지에 맞는 옷차림을 탐색하여 자신에 대한 긍정적인 태도를 갖는다.",
  },
  {
    level: "D",
    desc: "의복 디자인 요소, 옷차림을 통한 자아표현의 중요성에 대한 이해를 바탕으로 의복 디자인 요소를 설명하여 자신에 대한 긍정적 태도의 필요성을 느낀다.",
  },
  {
    level: "E",
    desc: "의복 디자인 요소에 대해 이해하여 설명하고 자신에 대한 긍정적 태도의 필요성을 느낀다.",
  },
];

export const RUBRIC_CRITERIA = [
  {
    id: "tpo",
    name: "TPO 적용 (40)",
    maxScore: 40,
    conditionText: "3가지 조건(TPO 고려, 의복 디자인 요소[선·색·무늬·재질], 체형 보완)",
    levels: [
      { score: 40, label: "40점", desc: "3가지 조건(TPO고려, 의복 디자인요소(선,색,무늬,재질), 체형 보완) 모두 우수하게 표현함." },
      { score: 30, label: "30점", desc: "3가지 조건 중 2가지만 적절히 반영하고 1가지 미흡함." },
      { score: 20, label: "20점", desc: "3가지 조건 중 1가지만 적절히 반영하고 2가지 미흡함." },
      { score: 10, label: "10점", desc: "3가지 조건 모두 반영되지 않거나 미완성됨." },
    ],
  },
  {
    id: "logic",
    name: "선정 이유 및 논리성 (30)",
    maxScore: 30,
    conditionText: "자신의 체형과 배운 개념(의복 디자인 요소) 연결 서술",
    levels: [
      { score: 30, label: "30점", desc: "해당 옷차림을 선택한 이유를 자신의 체형과 배운 개념(의복 디자인 요소)을 연결하여 구체적이고 논리적으로 서술함." },
      { score: 20, label: "20점", desc: "선택 이유를 서술하였으나, 자신의 특성이나 배운 개념과의 연결고리가 다소 부족하고 단순한 취향 위주로 서술함." },
      { score: 10, label: "10점", desc: "선택 이유에 대한 서술이 거의 없거나, 논리적 근거 없는 단답형으로 작성함." },
    ],
  },
  {
    id: "visual",
    name: "시각화 및 완성도 (30)",
    maxScore: 30,
    conditionText: "그림, 사진 등을 활용한 옷차림 시각화의 명확성과 완성도",
    levels: [
      { score: 30, label: "30점", desc: "기획한 옷차림을 그림, 사진 등을 활용해 알아보기 쉽고 깔끔하게 시각화함." },
      { score: 20, label: "20점", desc: "기획한 옷차림을 시각화하였으나 다소 알아보기 어렵거나 정성이 부족함." },
      { score: 10, label: "10점", desc: "시각 자료가 없거나 형태를 알아보기 힘들 정도로 성의가 없음." },
    ],
  },
];

export const TPO_SCENARIOS = [
  {
    tag: "가을 현장체험학습",
    wheelColor: "#2563EB",
    time: "10월 평일 오전 9시 ~ 오후 4시 (일교차 큰 맑은 날)",
    place: "야외 수목원 및 지역 역사 박물관",
    purpose: "장시간 도보 이동과 야외 활동에 편하면서도 단정한 단체 견학 복장",
  },
  {
    tag: "학교 축제 무대·관람",
    wheelColor: "#0284C7",
    time: "11월 금요일 오후 1시 ~ 4시 (실내 강당)",
    place: "우리 학교 체육관 및 교내 부스 거리",
    purpose: "친구들과 함께하는 활기찬 축제 분위기를 살리고 개성을 긍정적으로 표현",
  },
  {
    tag: "주말 미술관·가족 외식",
    wheelColor: "#059669",
    time: "주말 낮 12시 ~ 오후 5시 (실내 냉난방 환경)",
    place: "시립 미술관 전시실 및 가족 식사 장소",
    purpose: "전시 관람 예절과 어른들과의 자리에서 타인을 배려하는 깔끔한 옷차림",
  },
  {
    tag: "도서관 모둠 탐구",
    wheelColor: "#4F46E5",
    time: "방과 후 오후 4시 ~ 6시",
    place: "학교 도서관 및 지역 청소년 문화센터",
    purpose: "장시간 앉아 집중하기 좋고 정숙한 학습 공간에 어울리는 편안한 복장",
  },
  {
    tag: "교내 체육대회 응원",
    wheelColor: "#D97706",
    time: "5월 오전 9시 ~ 오후 3시 (햇볕이 강한 야외 운동장)",
    place: "학교 운동장",
    purpose: "반 친구들과 활발하게 움직이고 땀 흡수와 자외선 차단이 잘되는 활동복",
  },
  {
    tag: "지역아동센터 봉사활동",
    wheelColor: "#0D9488",
    time: "토요일 오전 10시 ~ 오후 1시",
    place: "동네 지역아동센터 실내 교실",
    purpose: "초등학생 동생들과 함께 활동하기 안전하고 단정하며 신뢰감을 주는 복장",
  },
  {
    tag: "여름 캠프·계곡 체험",
    wheelColor: "#0369A1",
    time: "7월 방학 중 오전 10시 ~ 오후 4시 (무더운 야외)",
    place: "청소년 수련원 야외 체험장",
    purpose: "더위와 습기에 강하고 땀이 빨리 마르며 자외선을 막아주는 시원한 복장",
  },
  {
    tag: "겨울 진로 박람회 견학",
    wheelColor: "#334155",
    time: "12월 평일 오전 9시 ~ 오후 1시 (실내외 이동)",
    place: "대형 컨벤션 센터 진로 체험관",
    purpose: "추위를 막아주면서 실내 체험 부스에서는 활동하기 가벼운 단정한 복장",
  },
];

export const BODY_TRAITS = [
  "키가 아담한 편이라 다리가 길어 보이고 싶음",
  "키가 큰 편이라 상·하의 비율을 균형 있게 맞추고 싶음",
  "상체가 마른 편이라 적당한 볼륨감과 포인트를 주고 싶음",
  "어깨·상체가 넓은 편이라 시선을 부드럽게 분산하고 싶음",
  "하체가 튼튼한 편이라 편안한 와이드·A라인 실루엣이 좋음",
  "성장기라 관절과 배를 조이지 않는 여유로운 핏이 중요함",
  "땀이 많은 편이라 통기성·흡습성이 좋은 소재가 필요함",
  "추위를 잘 타서 얇게 여러 겹 겹쳐 입기(레이어드)가 필요함",
];

export const DESIGN_ELEMENT_GROUPS: Array<{
  key: "line" | "color" | "pattern" | "texture";
  label: string;
  subtitle: string;
  placeholder: string;
  options: Array<{ value: string; hint: string }>;
}> = [
  {
    key: "line",
    label: "선 (Line)",
    subtitle: "실루엣·시선 이동 착시",
    placeholder: "선 요소의 특징과 적용 부위를 적으세요 (미작성 시 감점)",
    options: [
      { value: "세로선", hint: "키가 커 보이고 날씬한 느낌" },
      { value: "가로선", hint: "안정감 있고 넓어 보이는 느낌" },
      { value: "사선", hint: "경쾌하고 활동적인 느낌" },
      { value: "곡선", hint: "부드럽고 친근한 인상" },
    ],
  },
  {
    key: "color",
    label: "색 (Color)",
    subtitle: "명도·배색·팽창/수축 효과",
    placeholder: "색 요소의 특징과 선택한 이유를 적으세요 (미작성 시 감점)",
    options: [
      { value: "유사색 배색", hint: "차분하고 통일감 있는 조화" },
      { value: "보색 대비", hint: "시선을 끄는 개성 있는 포인트" },
      { value: "톤온톤 배색", hint: "같은 색의 밝기 차이로 세련됨" },
      { value: "무채색 + 포인트색", hint: "깔끔한 기본에 한 곳 강조" },
      { value: "밝은 난색(따뜻함)", hint: "활기차고 포근한 인상" },
      { value: "차분한 한색(시원함)", hint: "단정하고 시원한 인상" },
    ],
  },
  {
    key: "pattern",
    label: "무늬 (Pattern)",
    subtitle: "기하학 무늬·자연 무늬의 시선 효과",
    placeholder: "무늬(자연·기하학 등)의 특징과 체형 보완 효과를 적으세요 (미작성 시 감점)",
    options: [
      { value: "무지(단색)", hint: "단정하고 매치 쉬움" },
      { value: "세로 스트라이프", hint: "기하학 · 위아래로 슬림함" },
      { value: "체크 무늬", hint: "기하학 · 경쾌하고 단정한 느낌" },
      { value: "잔잔한 도트·소형 무늬", hint: "기하학 · 부드러운 포인트" },
      { value: "자연 무늬(꽃·식물)", hint: "자연물 · 온화하고 친근한 인상" },
      { value: "그래픽·레터링", hint: "개성·활동적 에너지" },
    ],
  },
  {
    key: "texture",
    label: "재질 (Texture)",
    subtitle: "피부 건강·통기성·보온성",
    placeholder: "재질의 기능적 특징과 TPO 연결 이유를 적으세요 (미작성 시 감점)",
    options: [
      { value: "면(코튼)", hint: "피부 자극 적고 땀 흡수 우수" },
      { value: "니트·울 혼방", hint: "포근한 보온성·부드러움" },
      { value: "데님(청)", hint: "튼튼한 내구성·활동성" },
      { value: "기능성·메시", hint: "가볍고 땀 배출·빠른 건조" },
      { value: "플리스·방풍 점퍼", hint: "일교차·바람 차단" },
      { value: "린넨·시어서커", hint: "통풍 잘되고 시원함" },
    ],
  },
];

export interface FormativeQuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const FORMATIVE_QUIZ_BANKS: FormativeQuizQuestion[][] = [
  // Slot 0: 선 (Line)
  [
    {
      id: "fq-1-a",
      topic: "선(Line)",
      question: "키가 작아 고민인 학생이 다리가 길어 보이도록 연출할 때 가장 알맞은 선 요소는?",
      options: [
        "시선이 좌우로 퍼지는 굵은 가로선",
        "시선이 위아래로 이어지는 세로선",
        "체형을 크게 강조하는 둥근 곡선",
        "시선을 한쪽에 고정하는 비대칭 절개선",
      ],
      correctIndex: 1,
      explanation: "세로선은 시선을 위아래로 이동시켜 키가 커 보이고 날씬해 보이는 착시 효과를 줍니다.",
    },
    {
      id: "fq-1-b",
      topic: "선(Line)",
      question: "마른 상체를 조금 더 넓고 안정감 있게 보이도록 보완할 때 활용하면 좋은 선 요소는?",
      options: [
        "시선을 좌우로 넓혀 보이는 가로선",
        "시선을 아래로만 모으는 가느다란 세로선",
        "움직임이 전혀 느껴지지 않는 직선 칼주름",
        "바지 밑단만 좁아지는 테이퍼드 선",
      ],
      correctIndex: 0,
      explanation: "가로선은 시선을 좌우로 분산시켜 마른 체형에 넓어 보이고 안정감 있는 느낌을 줍니다.",
    },
    {
      id: "fq-1-c",
      topic: "선(Line)",
      question: "부드럽고 친근한 인상을 주거나 각진 어깨선을 자연스럽게 완화하고 싶을 때 알맞은 선은?",
      options: [
        "날카롭게 각진 직각 어깨선",
        "굵고 두꺼운 수평 절개선",
        "라글런 소매·라운드넥 같은 곡선",
        "강하게 대조되는 지그재그 선",
      ],
      correctIndex: 2,
      explanation: "곡선은 딱딱하지 않고 부드럽고 우아하며 친근한 인상을 줍니다.",
    },
  ],
  // Slot 1: 색 (Color)
  [
    {
      id: "fq-2-a",
      topic: "색(Color)",
      question: "상체가 넓어 보이는 체형을 차분하게 축소해 보이고 싶을 때 활용하는 배색 원리는?",
      options: [
        "상의에 밝고 채도 높은 팽창색을 배치한다.",
        "상의에 어두운 명도의 수축색을 배치한다.",
        "상·하의 모두 원색 보색 대비로 시선을 분산한다.",
        "화려한 형광색 소품을 어깨 주변에 배치한다.",
      ],
      correctIndex: 1,
      explanation: "어두운 색(저명도)은 실제보다 작고 날씬해 보이는 수축 효과가 있습니다.",
    },
    {
      id: "fq-2-b",
      topic: "색(Color)",
      question: "마른 체형을 실제보다 조금 더 볼륨감 있고 화사하게 보이고 싶을 때 알맞은 색의 활용은?",
      options: [
        "검정·진남색 같은 어두운 한색 위주로만 입는다.",
        "아이보리·파스텔 같은 밝은 명도의 팽창색을 활용한다.",
        "채도가 매우 낮은 짙은 회색으로 통일한다.",
        "눈에 띄지 않는 어두운 무채색만 선택한다.",
      ],
      correctIndex: 1,
      explanation: "밝은 색(고명도)과 난색 계열은 실제보다 커 보이고 볼륨감이 느껴지는 팽창 효과가 있습니다.",
    },
    {
      id: "fq-2-c",
      topic: "색(Color)",
      question: "단정하고 통일감 있는 코디를 원할 때 색상환에서 서로 이웃한 색을 어울리게 입는 배색 방법은?",
      options: [
        "강렬한 대비를 주는 보색 배색",
        "무지개색을 모두 섞은 다색 배색",
        "차분하고 조화로운 유사색 배색",
        "형광색만 겹쳐 입는 고채도 배색",
      ],
      correctIndex: 2,
      explanation: "유사색 배색은 비슷한 색상끼리 배치해 부드럽고 통일감 있으며 세련된 인상을 줍니다.",
    },
  ],
  // Slot 2: 무늬 (Pattern) — 자연 무늬 & 기하학 무늬 중심
  [
    {
      id: "fq-3-a",
      topic: "무늬(Pattern)",
      question: "의복의 '자연 무늬'와 '기하학 무늬'의 특징에 대한 설명으로 옳은 것은?",
      options: [
        "자연 무늬는 규칙적이고 차가운 느낌을, 기하학 무늬는 불규칙하고 부드러운 느낌을 준다.",
        "자연 무늬는 꽃·나뭇잎 등으로 부드럽고 자유로운 느낌을, 기하학 무늬는 줄무늬·체크 등으로 규칙적이고 깔끔한 느낌을 준다.",
        "자연 무늬와 기하학 무늬는 크기가 클수록 체형이 항상 더 작아 보인다.",
        "기하학 무늬의 대표적인 예로는 동물 무늬와 구름·꽃무늬가 있다.",
      ],
      correctIndex: 1,
      explanation: "자연 무늬(꽃·식물·동물 등)는 부드럽고 친근한 인상을, 기하학 무늬(줄무늬·체크·도트 등)는 규칙적이고 깔끔하거나 경쾌한 인상을 줍니다.",
    },
    {
      id: "fq-3-b",
      topic: "무늬(Pattern)",
      question: "단정하고 정돈된 인상이 필요한 현장체험학습에 '기하학 무늬'를 활용하려 할 때 가장 적절한 것은?",
      options: [
        "잔잔한 체크나 세로 줄무늬처럼 규칙적인 기하학 무늬를 선택한다.",
        "크고 화려한 열대 꽃무늬 같은 자연 무늬를 상·하의에 모두 입는다.",
        "매우 굵고 불규칙한 동물 가죽 무늬로 시선을 분산한다.",
        "기하학 무늬는 시선이 흩어지므로 세로 줄무늬는 피한다.",
      ],
      correctIndex: 0,
      explanation: "체크·도트·스트라이프 등의 기하학 무늬는 규칙적인 배열 덕분에 단정하고 세련된 느낌을 주며, 세로 줄무늬는 슬림한 착시도 줍니다.",
    },
    {
      id: "fq-3-c",
      topic: "무늬(Pattern)",
      question: "온화하고 친근한 분위기를 위해 의복에 '자연 무늬'를 적용할 때 올바른 이해는?",
      options: [
        "작은 꽃이나 나뭇잎 같은 자연 무늬는 부드럽고 포근한 느낌을 준다.",
        "가로 줄무늬와 격자무늬가 대표적인 자연 무늬에 해당한다.",
        "자연 무늬는 직선으로만 구성되어 딱딱하고 기계적인 느낌을 준다.",
        "체형이 통통한 편이라면 최대한 큰 자연 무늬를 상의 전체에 넣는 것이 좋다.",
      ],
      correctIndex: 0,
      explanation: "꽃·잎·동물 등 자연물에서 유래한 자연 무늬는 부드럽고 온화한 인상을 주며, 무늬가 너무 크면 체형이 확대되어 보이므로 크기를 조절하는 것이 좋습니다.",
    },
  ],
  // Slot 3: 재질 (Texture)
  [
    {
      id: "fq-4-a",
      topic: "재질(Texture)",
      question: "땀이 많이 나는 성장기 청소년의 야외 체육 활동에 가장 알맞은 의복 재질 특성으로 옳은 것은?",
      options: [
        "땀을 전혀 흡수하지 않고 공기를 막는 두꺼운 비닐 코팅 소재",
        "흡습성과 통기성이 좋고 세탁이 쉬운 면·기능성 소재",
        "신축성이 없어 관절 움직임을 꽉 잡아주는 빳빳한 소재",
        "피부에 닿을 때 까슬거리지만 보온만 되는 두꺼운 털 소재",
      ],
      correctIndex: 1,
      explanation: "청소년기에는 활동량이 많고 땀 분비가 활발하므로 흡습성·통기성·신축성이 좋은 소재가 건강에 좋습니다.",
    },
    {
      id: "fq-4-b",
      topic: "재질(Texture)",
      question: "일교차가 큰 가을 야외 체험학습에서 체온을 건강하게 유지하기 위한 재질 활용 방법으로 옳은 것은?",
      options: [
        "통풍만 되는 얇은 망사 옷 한 겹만 입고 나간다.",
        "땀 흡수가 좋은 면 티셔츠 위에 가벼운 니트나 바람막이를 겹쳐 입는다.",
        "신축성이 전혀 없는 무거운 모직 코트만 입는다.",
        "물과 바람이 그대로 통과하는 얇은 레이스 소재를 고른다.",
      ],
      correctIndex: 1,
      explanation: "피부에 닿는 속옷·상의는 흡습성이 좋은 면을 입고, 일교차에 맞춰 가디건이나 방풍 아우터를 겹쳐 입는 것이 건강에 좋습니다.",
    },
    {
      id: "fq-4-c",
      topic: "재질(Texture)",
      question: "무더운 여름철 야외 활동 시 시원하고 쾌적한 의생활을 돕는 재질로 가장 적절한 것은?",
      options: [
        "통기성이 좋고 몸에 달라붙지 않는 린넨·시어서커·기능성 메시",
        "열을 가두는 두꺼운 기모 안감의 플리스",
        "공기가 통하지 않고 무거운 합성 가죽",
        "두껍고 촘촘하게 짠 털 스웨터",
      ],
      correctIndex: 0,
      explanation: "린넨·시어서커·기능성 메시는 통기성과 수분 발산이 뛰어나 여름철 체온 조절에 알맞습니다.",
    },
  ],
  // Slot 4: TPO와 배려
  [
    {
      id: "fq-5-a",
      topic: "TPO와 배려",
      question: "미술관 관람이나 어른들과의 식사 자리에서 TPO를 고려한 바람직한 의생활 태도는?",
      options: [
        "내 취향만 중요하므로 잠옷이나 슬리퍼를 그대로 입고 간다.",
        "장소의 성격과 만나는 사람을 배려해 단정하고 깔끔한 옷차림을 선택한다.",
        "실내에서도 무조건 두꺼운 야외 운동복만 고집한다.",
        "시각적 개성만 강조해 활동하기 불편한 옷을 선택한다.",
      ],
      correctIndex: 1,
      explanation: "TPO(때·장소·목적)에 맞는 옷차림은 자신뿐 아니라 함께하는 타인에 대한 배려를 나타냅니다.",
    },
    {
      id: "fq-5-b",
      topic: "TPO와 배려",
      question: "의복 선택 시 고려해야 하는 TPO의 세 가지 요소가 바르게 짝지어진 것은?",
      options: [
        "가격(Price) · 유행(Trend) · 브랜드(Origin)",
        "시간/때(Time) · 장소(Place) · 상황/목적(Occasion)",
        "색상(Tone) · 무늬(Pattern) · 겉옷(Outer)",
        "유행(Trend) · 개성(Personality) · 가격(Offer)",
      ],
      correctIndex: 1,
      explanation: "TPO는 Time(시간·계절), Place(장소), Occasion(상황·활동 목적)을 뜻합니다.",
    },
    {
      id: "fq-5-c",
      topic: "TPO와 배려",
      question: "도서관 모둠 탐구나 봉사활동처럼 타인과 함께 오래 머무는 공간에서의 옷차림으로 알맞은 것은?",
      options: [
        "소리가 크게 나는 장식과 거추장스러운 액세서리를 많이 단다.",
        "활동하기 편하면서도 주변 사람에게 불쾌감을 주지 않는 단정한 복장을 입는다.",
        "실내 활동인데도 흙이 묻은 축구화와 젖은 운동복을 그대로 입는다.",
        "타인의 시선은 전혀 신경 쓰지 않고 잠옷 차림으로 방문한다.",
      ],
      correctIndex: 1,
      explanation: "공공장소나 협업 활동에서는 활동성과 청결·단정함을 함께 갖춰 타인을 배려해야 합니다.",
    },
  ],
];

export const FORMATIVE_QUIZ_QUESTIONS: FormativeQuizQuestion[] =
  FORMATIVE_QUIZ_BANKS.map((bank) => bank[0]);

export const STUDIO_COLOR_PALETTE = [
  { name: "오프화이트", hex: "#F8FAFC" },
  { name: "소프트베이지", hex: "#E7DFD3" },
  { name: "헤더그레이", hex: "#CBD5E1" },
  { name: "차콜블랙", hex: "#1E293B" },
  { name: "스카이블루", hex: "#7DD3FC" },
  { name: "데님인디고", hex: "#2563EB" },
  { name: "딥네이비", hex: "#1E3A8A" },
  { name: "세이지그린", hex: "#6EE7B7" },
  { name: "포레스트카키", hex: "#15803D" },
  { name: "버터옐로우", hex: "#FDE047" },
  { name: "코랄피치", hex: "#FB7185" },
  { name: "라벤더", hex: "#C4B5FD" },
  { name: "브릭레드", hex: "#DC2626" },
  { name: "카멜브라운", hex: "#B45309" },
];

export interface GarmentTemplate {
  id: string;
  name: string;
  category: "상의" | "아우터" | "하의" | "신발" | "소품";
  defaultX: number;
  defaultY: number;
  defaultZ: number;
  defaultColor: string;
  viewBox: string;
  renderPaths: (color: string, patternFillId?: string) => string;
}

// Mannequin reference coordinate system (420 x 560, center x=210):
// Head center: (210, 64), rx=21, ry=26
// Neck base: y=114
// Shoulders: x=158..262 (210±52), y=128
// Armpits: x=166..254 (210±44), y=156
// Wrists: x=127/293 (210±83), y=256
// Waist: x=175..245 (210±35), y=244
// Hips: x=167..253 (210±43), y=278
// Ankles: y=492, Feet: x=186/234 (210±24), y=502
export const GARMENT_TEMPLATES: GarmentTemplate[] = [
  // ================= 상의 (7종) =================
  {
    id: "tshirt",
    name: "반팔 티셔츠",
    category: "상의",
    defaultX: 210,
    defaultY: 192,
    defaultZ: 2,
    defaultColor: "#F8FAFC",
    viewBox: "-76 -80 152 152",
    renderPaths: (c, p) => `
      <path d="M-21,-76 Q0,-60 21,-76 L54,-64 L72,-6 L55,0 L44,-36 L41,66 L-41,66 L-44,-36 L-55,0 L-72,-6 L-54,-64 Z" fill="${p || c}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-19,-74 Q0,-56 19,-74" fill="none" stroke="#1E293B" stroke-width="2"/>
    `,
  },
  {
    id: "sweatshirt",
    name: "긴팔 맨투맨",
    category: "상의",
    defaultX: 210,
    defaultY: 192,
    defaultZ: 2,
    defaultColor: "#7DD3FC",
    viewBox: "-90 -80 180 154",
    renderPaths: (c, p) => `
      <path d="M-21,-76 Q0,-60 21,-76 L54,-64 L85,62 L70,66 L44,-34 L41,66 L-41,66 L-44,-34 L-70,66 L-85,62 L-54,-64 Z" fill="${p || c}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-41" y="56" width="82" height="10" rx="2" fill="${c}" stroke="#1E293B" stroke-width="1.8"/>
      <path d="M-19,-74 Q0,-56 19,-74" fill="none" stroke="#1E293B" stroke-width="2"/>
    `,
  },
  {
    id: "shirt",
    name: "카라 셔츠",
    category: "상의",
    defaultX: 210,
    defaultY: 192,
    defaultZ: 2,
    defaultColor: "#E7DFD3",
    viewBox: "-90 -82 180 156",
    renderPaths: (c, p) => `
      <path d="M-18,-78 L0,-66 L18,-78 L54,-64 L85,62 L70,66 L44,-34 L41,68 L-41,68 L-44,-34 L-70,66 L-85,62 L-54,-64 Z" fill="${p || c}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-18,-78 L-7,-54 L0,-66 L7,-54 L18,-78" fill="${c}" stroke="#1E293B" stroke-width="1.8" stroke-linejoin="round"/>
      <line x1="0" y1="-66" x2="0" y2="68" stroke="#334155" stroke-width="1.6" stroke-dasharray="4 4"/>
    `,
  },
  {
    id: "vneck_knit",
    name: "V넥 니트 스웨터",
    category: "상의",
    defaultX: 210,
    defaultY: 192,
    defaultZ: 2,
    defaultColor: "#6EE7B7",
    viewBox: "-90 -80 180 154",
    renderPaths: (c, p) => `
      <path d="M-21,-76 L0,-42 L21,-76 L54,-64 L85,62 L70,66 L44,-34 L41,66 L-41,66 L-44,-34 L-70,66 L-85,62 L-54,-64 Z" fill="${p || c}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-21,-76 L0,-42 L21,-76" fill="none" stroke="#1E293B" stroke-width="2.4"/>
      <rect x="-41" y="56" width="82" height="10" rx="2" fill="${c}" stroke="#1E293B" stroke-width="1.8"/>
    `,
  },
  {
    id: "hoodie",
    name: "후드 티셔츠",
    category: "상의",
    defaultX: 210,
    defaultY: 192,
    defaultZ: 2,
    defaultColor: "#CBD5E1",
    viewBox: "-90 -90 180 166",
    renderPaths: (c, p) => `
      <path d="M-24,-74 Q0,-92 24,-74 L54,-64 L85,62 L70,66 L44,-34 L42,68 L-42,68 L-44,-34 L-70,66 L-85,62 L-54,-64 Z" fill="${p || c}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-24,20 L24,20 L28,50 L-28,50 Z" fill="${c}" stroke="#1E293B" stroke-width="1.6" opacity="0.92"/>
      <line x1="-8" y1="-60" x2="-8" y2="-32" stroke="#1E293B" stroke-width="1.8"/>
      <line x1="8" y1="-60" x2="8" y2="-32" stroke="#1E293B" stroke-width="1.8"/>
    `,
  },
  {
    id: "sport_raglan",
    name: "기능성 반팔 래글런",
    category: "상의",
    defaultX: 210,
    defaultY: 192,
    defaultZ: 2,
    defaultColor: "#2563EB",
    viewBox: "-76 -80 152 152",
    renderPaths: (c, p) => `
      <path d="M-21,-76 Q0,-60 21,-76 L54,-64 L72,-6 L55,0 L44,-36 L41,66 L-41,66 L-44,-36 L-55,0 L-72,-6 L-54,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-20" y1="-74" x2="-44" y2="-36" stroke="#F8FAFC" stroke-width="2.2"/>
      <line x1="20" y1="-74" x2="44" y2="-36" stroke="#F8FAFC" stroke-width="2.2"/>
    `,
  },
  {
    id: "polo_shirt",
    name: "카라 반팔 피케",
    category: "상의",
    defaultX: 210,
    defaultY: 192,
    defaultZ: 2,
    defaultColor: "#1E3A8A",
    viewBox: "-76 -82 152 154",
    renderPaths: (c, p) => `
      <path d="M-18,-78 L0,-66 L18,-78 L54,-64 L72,-6 L55,0 L44,-36 L41,66 L-41,66 L-44,-36 L-55,0 L-72,-6 L-54,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-18,-78 L-7,-54 L0,-66 L7,-54 L18,-78" fill="${c}" stroke="#0F172A" stroke-width="1.8"/>
      <line x1="0" y1="-66" x2="0" y2="-34" stroke="#F8FAFC" stroke-width="1.8"/>
    `,
  },

  // ================= 아우터 (6종) =================
  {
    id: "windbreaker",
    name: "바람막이 점퍼",
    category: "아우터",
    defaultX: 210,
    defaultY: 194,
    defaultZ: 3,
    defaultColor: "#1E3A8A",
    viewBox: "-94 -82 188 162",
    renderPaths: (c, p) => `
      <path d="M-23,-78 L23,-78 L57,-64 L88,62 L71,67 L46,-32 L45,72 L-45,72 L-46,-32 L-71,67 L-88,62 L-57,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.3" stroke-linejoin="round"/>
      <line x1="0" y1="-78" x2="0" y2="72" stroke="#F8FAFC" stroke-width="2.2"/>
      <path d="M-45,-4 L45,-4" stroke="#F8FAFC" stroke-width="1.8" opacity="0.75"/>
    `,
  },
  {
    id: "denimjacket",
    name: "데님 자켓",
    category: "아우터",
    defaultX: 210,
    defaultY: 194,
    defaultZ: 3,
    defaultColor: "#2563EB",
    viewBox: "-94 -82 188 158",
    renderPaths: (c, p) => `
      <path d="M-22,-76 L-10,-54 L-10,68 L-44,68 L-46,-32 L-71,65 L-87,60 L-56,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M22,-76 L10,-54 L10,68 L44,68 L46,-32 L71,65 L87,60 L56,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-34" y="-22" width="14" height="17" rx="2" fill="none" stroke="#E2E8F0" stroke-width="1.6"/>
      <rect x="20" y="-22" width="14" height="17" rx="2" fill="none" stroke="#E2E8F0" stroke-width="1.6"/>
    `,
  },
  {
    id: "cardigan",
    name: "니트 가디건",
    category: "아우터",
    defaultX: 210,
    defaultY: 194,
    defaultZ: 3,
    defaultColor: "#15803D",
    viewBox: "-94 -82 188 160",
    renderPaths: (c, p) => `
      <path d="M-22,-76 L-7,-28 L-7,70 L-44,70 L-46,-32 L-71,65 L-87,60 L-56,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M22,-76 L7,-28 L7,70 L44,70 L46,-32 L71,65 L87,60 L56,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
    `,
  },
  {
    id: "blazer",
    name: "단정한 자켓(블레이저)",
    category: "아우터",
    defaultX: 210,
    defaultY: 194,
    defaultZ: 3,
    defaultColor: "#1E293B",
    viewBox: "-94 -82 188 168",
    renderPaths: (c, p) => `
      <path d="M-22,-76 L-9,-22 L-9,78 L-45,78 L-46,-30 L-71,64 L-87,59 L-57,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M22,-76 L9,-22 L9,78 L45,78 L46,-30 L71,64 L87,59 L57,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-22,-76 L-32,-42 L-9,-22" fill="none" stroke="#94A3B8" stroke-width="1.6"/>
      <path d="M22,-76 L32,-42 L9,-22" fill="none" stroke="#94A3B8" stroke-width="1.6"/>
    `,
  },
  {
    id: "fleece",
    name: "플리스 집업",
    category: "아우터",
    defaultX: 210,
    defaultY: 194,
    defaultZ: 3,
    defaultColor: "#E7DFD3",
    viewBox: "-94 -82 188 162",
    renderPaths: (c, p) => `
      <path d="M-23,-78 L23,-78 L57,-64 L88,62 L71,67 L46,-32 L45,72 L-45,72 L-46,-32 L-71,67 L-88,62 L-57,-64 Z" fill="${p || c}" stroke="#334155" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="0" y1="-78" x2="0" y2="72" stroke="#334155" stroke-width="1.8"/>
      <rect x="13" y="-36" width="18" height="21" rx="3" fill="#1E293B" opacity="0.85"/>
    `,
  },
  {
    id: "short_padding",
    name: "숏 패딩 점퍼",
    category: "아우터",
    defaultX: 210,
    defaultY: 194,
    defaultZ: 3,
    defaultColor: "#CBD5E1",
    viewBox: "-98 -84 196 164",
    renderPaths: (c, p) => `
      <path d="M-24,-79 L24,-79 L60,-64 L91,60 L72,66 L48,-30 L48,74 L-48,74 L-48,-30 L-72,66 L-91,60 L-60,-64 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.4" stroke-linejoin="round"/>
      <line x1="0" y1="-79" x2="0" y2="74" stroke="#0F172A" stroke-width="2"/>
      <line x1="-47" y1="-26" x2="47" y2="-26" stroke="#475569" stroke-width="1.5"/>
      <line x1="-47" y1="8" x2="47" y2="8" stroke="#475569" stroke-width="1.5"/>
      <line x1="-47" y1="42" x2="47" y2="42" stroke="#475569" stroke-width="1.5"/>
    `,
  },

  // ================= 하의 (7종) =================
  {
    id: "widepants",
    name: "와이드 슬랙스",
    category: "하의",
    defaultX: 210,
    defaultY: 370,
    defaultZ: 1,
    defaultColor: "#1E293B",
    viewBox: "-52 -130 104 258",
    renderPaths: (c, p) => `
      <path d="M-36,-124 L36,-124 L44,-82 L44,122 L8,122 L0,-64 L-8,122 L-44,122 L-44,-82 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-36" y1="-112" x2="36" y2="-112" stroke="#94A3B8" stroke-width="1.6"/>
      <line x1="-22" y1="-104" x2="-26" y2="114" stroke="#94A3B8" stroke-width="1.2" opacity="0.55"/>
      <line x1="22" y1="-104" x2="26" y2="114" stroke="#94A3B8" stroke-width="1.2" opacity="0.55"/>
    `,
  },
  {
    id: "jeans",
    name: "일자 데님 팬츠",
    category: "하의",
    defaultX: 210,
    defaultY: 370,
    defaultZ: 1,
    defaultColor: "#2563EB",
    viewBox: "-50 -130 100 258",
    renderPaths: (c, p) => `
      <path d="M-36,-124 L36,-124 L43,-86 L37,122 L8,122 L0,-64 L-8,122 L-37,122 L-43,-86 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-36" y1="-112" x2="36" y2="-112" stroke="#F8FAFC" stroke-width="1.4" stroke-dasharray="3 3"/>
      <path d="M-38,-96 Q-22,-88 -20,-112" fill="none" stroke="#F8FAFC" stroke-width="1.4"/>
      <path d="M38,-96 Q22,-88 20,-112" fill="none" stroke="#F8FAFC" stroke-width="1.4"/>
    `,
  },
  {
    id: "chino_pants",
    name: "스트레이트 면바지",
    category: "하의",
    defaultX: 210,
    defaultY: 370,
    defaultZ: 1,
    defaultColor: "#E7DFD3",
    viewBox: "-50 -130 100 258",
    renderPaths: (c, p) => `
      <path d="M-36,-124 L36,-124 L43,-86 L36,122 L8,122 L0,-64 L-8,122 L-36,122 L-43,-86 Z" fill="${p || c}" stroke="#334155" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-36" y1="-112" x2="36" y2="-112" stroke="#64748B" stroke-width="1.6"/>
    `,
  },
  {
    id: "jogger",
    name: "조거 팬츠",
    category: "하의",
    defaultX: 210,
    defaultY: 370,
    defaultZ: 1,
    defaultColor: "#CBD5E1",
    viewBox: "-50 -130 100 258",
    renderPaths: (c, p) => `
      <path d="M-36,-124 L36,-124 L44,-84 L38,108 L31,120 L11,120 L9,106 L0,-64 L-9,106 L-11,120 L-31,120 L-38,108 L-44,-84 Z" fill="${p || c}" stroke="#334155" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-36" y1="-112" x2="36" y2="-112" stroke="#475569" stroke-width="1.8"/>
    `,
  },
  {
    id: "shorts",
    name: "반바지 (쇼츠)",
    category: "하의",
    defaultX: 210,
    defaultY: 300,
    defaultZ: 1,
    defaultColor: "#1E3A8A",
    viewBox: "-52 -62 104 124",
    renderPaths: (c, p) => `
      <path d="M-36,-54 L36,-54 L44,-14 L43,52 L11,52 L0,4 L-11,52 L-43,52 L-44,-14 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-36" y1="-42" x2="36" y2="-42" stroke="#94A3B8" stroke-width="1.5"/>
    `,
  },
  {
    id: "skirt",
    name: "플리츠 스커트",
    category: "하의",
    defaultX: 210,
    defaultY: 304,
    defaultZ: 1,
    defaultColor: "#1E3A8A",
    viewBox: "-62 -64 124 128",
    renderPaths: (c, p) => `
      <path d="M-36,-58 L36,-58 L54,56 L-54,56 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-18" y1="-58" x2="-28" y2="56" stroke="#E2E8F0" stroke-width="1.5"/>
      <line x1="0" y1="-58" x2="0" y2="56" stroke="#E2E8F0" stroke-width="1.5"/>
      <line x1="18" y1="-58" x2="28" y2="56" stroke="#E2E8F0" stroke-width="1.5"/>
    `,
  },
  {
    id: "long_skirt",
    name: "A라인 롱 스커트",
    category: "하의",
    defaultX: 210,
    defaultY: 350,
    defaultZ: 1,
    defaultColor: "#15803D",
    viewBox: "-64 -110 128 222",
    renderPaths: (c, p) => `
      <path d="M-36,-104 L36,-104 L56,106 L-56,106 Z" fill="${p || c}" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-36" y1="-92" x2="36" y2="-92" stroke="#E2E8F0" stroke-width="1.5"/>
      <line x1="0" y1="-92" x2="0" y2="106" stroke="#E2E8F0" stroke-width="1.4" opacity="0.5"/>
    `,
  },

  // ================= 신발 (5종) =================
  {
    id: "sneakers",
    name: "스니커즈",
    category: "신발",
    defaultX: 210,
    defaultY: 498,
    defaultZ: 4,
    defaultColor: "#F8FAFC",
    viewBox: "-62 -24 124 48",
    renderPaths: (c) => `
      <g transform="translate(-24, 0)">
        <path d="M-15,-11 L5,-11 L18,4 L20,15 L-18,15 L-18,1 Z" fill="${c}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
        <rect x="-18" y="9" width="38" height="6" rx="2" fill="#F1F5F9" stroke="#1E293B" stroke-width="1.6"/>
      </g>
      <g transform="translate(24, 0)">
        <path d="M-5,-11 L15,-11 L18,1 L18,15 L-20,15 L-18,4 Z" fill="${c}" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
        <rect x="-20" y="9" width="38" height="6" rx="2" fill="#F1F5F9" stroke="#1E293B" stroke-width="1.6"/>
      </g>
    `,
  },
  {
    id: "loafers",
    name: "단정한 로퍼",
    category: "신발",
    defaultX: 210,
    defaultY: 498,
    defaultZ: 4,
    defaultColor: "#1E293B",
    viewBox: "-62 -22 124 44",
    renderPaths: (c) => `
      <g transform="translate(-24, 0)">
        <path d="M-13,-8 L7,-8 L16,5 L16,13 L-16,13 L-16,4 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-6" y1="-2" x2="8" y2="-2" stroke="#94A3B8" stroke-width="1.8"/>
      </g>
      <g transform="translate(24, 0)">
        <path d="M-7,-8 L13,-8 L16,4 L16,13 L-16,13 L-16,5 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-8" y1="-2" x2="6" y2="-2" stroke="#94A3B8" stroke-width="1.8"/>
      </g>
    `,
  },
  {
    id: "running",
    name: "기능성 러닝화",
    category: "신발",
    defaultX: 210,
    defaultY: 498,
    defaultZ: 4,
    defaultColor: "#7DD3FC",
    viewBox: "-62 -24 124 48",
    renderPaths: (c) => `
      <g transform="translate(-24, 0)">
        <path d="M-15,-12 L4,-8 L18,5 L20,15 L-18,15 L-18,0 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-18,9 Q0,16 20,11 L20,15 L-18,15 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
      </g>
      <g transform="translate(24, 0)">
        <path d="M-4,-8 L15,-12 L18,0 L18,15 L-20,15 L-18,5 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-20,11 Q0,16 18,9 L18,15 L-20,15 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
      </g>
    `,
  },
  {
    id: "boots",
    name: "워커·첼시 부츠",
    category: "신발",
    defaultX: 210,
    defaultY: 492,
    defaultZ: 4,
    defaultColor: "#B45309",
    viewBox: "-62 -30 124 60",
    renderPaths: (c) => `
      <g transform="translate(-24, 0)">
        <path d="M-14,-20 L5,-20 L9,2 L18,11 L18,20 L-16,20 L-16,0 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <rect x="-16" y="14" width="34" height="6" fill="#1E293B"/>
      </g>
      <g transform="translate(24, 0)">
        <path d="M-5,-20 L14,-20 L16,0 L16,20 L-18,20 L-18,11 L-9,2 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <rect x="-18" y="14" width="34" height="6" fill="#1E293B"/>
      </g>
    `,
  },
  {
    id: "hightop",
    name: "캔버스 하이탑",
    category: "신발",
    defaultX: 210,
    defaultY: 494,
    defaultZ: 4,
    defaultColor: "#DC2626",
    viewBox: "-62 -28 124 56",
    renderPaths: (c) => `
      <g transform="translate(-24, 0)">
        <path d="M-14,-18 L4,-18 L16,5 L18,16 L-16,16 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <rect x="-16" y="10" width="34" height="6" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.5"/>
      </g>
      <g transform="translate(24, 0)">
        <path d="M-4,-18 L14,-18 L16,16 L-18,16 L-16,5 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <rect x="-18" y="10" width="34" height="6" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.5"/>
      </g>
    `,
  },

  // ================= 소품 (6종) =================
  {
    id: "cap",
    name: "볼캡 모자",
    category: "소품",
    defaultX: 210,
    defaultY: 42,
    defaultZ: 5,
    defaultColor: "#1E3A8A",
    viewBox: "-42 -24 84 48",
    renderPaths: (c) => `
      <path d="M-22,5 C-22,-16 22,-16 22,5 Z" fill="${c}" stroke="#0F172A" stroke-width="2"/>
      <path d="M-22,5 L34,9 Q24,16 -16,10 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
    `,
  },
  {
    id: "crossbag",
    name: "크로스백",
    category: "소품",
    defaultX: 210,
    defaultY: 202,
    defaultZ: 5,
    defaultColor: "#B45309",
    viewBox: "-52 -78 120 156",
    renderPaths: (c) => `
      <line x1="-42" y1="-72" x2="36" y2="34" stroke="#334155" stroke-width="3"/>
      <rect x="24" y="30" width="36" height="32" rx="5" fill="${c}" stroke="#0F172A" stroke-width="2"/>
      <path d="M24,40 L60,40" stroke="#0F172A" stroke-width="1.6"/>
      <circle cx="42" cy="42" r="2.2" fill="#F8FAFC"/>
    `,
  },
  {
    id: "scarf",
    name: "머플러·스카프",
    category: "소품",
    defaultX: 210,
    defaultY: 118,
    defaultZ: 5,
    defaultColor: "#FB7185",
    viewBox: "-34 -22 68 82",
    renderPaths: (c) => `
      <rect x="-21" y="-12" width="42" height="16" rx="7" fill="${c}" stroke="#0F172A" stroke-width="2"/>
      <path d="M3,2 L19,2 L17,48 L3,42 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-12,2 L2,2 L0,36 L-12,32 Z" fill="${c}" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
    `,
  },
  {
    id: "ecobag",
    name: "에코백·토트백",
    category: "소품",
    defaultX: 124,
    defaultY: 294,
    defaultZ: 5,
    defaultColor: "#E7DFD3",
    viewBox: "-34 -46 68 92",
    renderPaths: (c) => `
      <path d="M-11,-14 C-11,-38 11,-38 11,-14" fill="none" stroke="#334155" stroke-width="2.6"/>
      <rect x="-20" y="-14" width="40" height="48" rx="4" fill="${c}" stroke="#0F172A" stroke-width="2"/>
      <line x1="-10" y1="4" x2="10" y2="4" stroke="#64748B" stroke-width="1.8"/>
    `,
  },
  {
    id: "backpack",
    name: "백팩 (책가방)",
    category: "소품",
    defaultX: 210,
    defaultY: 192,
    defaultZ: 0,
    defaultColor: "#1E293B",
    viewBox: "-62 -62 124 124",
    renderPaths: (c) => `
      <rect x="-48" y="-42" width="96" height="90" rx="14" fill="${c}" stroke="#0F172A" stroke-width="2"/>
      <path d="M-14,-42 C-14,-56 14,-56 14,-42" fill="none" stroke="#0F172A" stroke-width="2.8"/>
    `,
  },
  {
    id: "glasses",
    name: "안경·선글라스",
    category: "소품",
    defaultX: 210,
    defaultY: 60,
    defaultZ: 5,
    defaultColor: "#1E293B",
    viewBox: "-32 -16 64 32",
    renderPaths: (c) => `
      <rect x="-20" y="-7" width="15" height="12" rx="4" fill="${c}" fill-opacity="0.25" stroke="${c}" stroke-width="2.2"/>
      <rect x="5" y="-7" width="15" height="12" rx="4" fill="${c}" fill-opacity="0.25" stroke="${c}" stroke-width="2.2"/>
      <line x1="-5" y1="-1" x2="5" y2="-1" stroke="${c}" stroke-width="2.2"/>
    `,
  },
];

export const DEFAULT_STUDIO_ITEMS: StudioGarmentItem[] = [
  {
    id: "item-init-1",
    templateId: "sweatshirt",
    name: "긴팔 맨투맨",
    category: "상의",
    x: 210,
    y: 192,
    scale: 1,
    color: "#E7DFD3",
    pattern: "solid",
    zIndex: 20,
  },
  {
    id: "item-init-2",
    templateId: "widepants",
    name: "와이드 슬랙스",
    category: "하의",
    x: 210,
    y: 370,
    scale: 1,
    color: "#1E293B",
    pattern: "solid",
    zIndex: 10,
  },
  {
    id: "item-init-3",
    templateId: "sneakers",
    name: "스니커즈",
    category: "신발",
    x: 210,
    y: 498,
    scale: 1,
    color: "#F8FAFC",
    pattern: "solid",
    zIndex: 40,
  },
];

const SAMPLE_FIRST_NAMES = [
  "김서연", "이도윤", "박하은", "최시우", "정지우",
  "강민준", "조수아", "윤예준", "장채원", "임하준",
  "한유진", "오서준", "서다인", "신우진", "권지민",
];

export function getClassRoster(classNum: number): RosterStudent[] {
  const offset = (classNum - 1) % SAMPLE_FIRST_NAMES.length;
  return Array.from({ length: 15 }, (_, idx) => {
    const name = SAMPLE_FIRST_NAMES[(idx + offset) % SAMPLE_FIRST_NAMES.length];
    return {
      classNum,
      studentNum: idx + 1,
      name,
      email: `1-${classNum}-${String(idx + 1).padStart(2, "0")}@school.edu.kr`,
    };
  });
}

export const PEER_PRAISE_CHIPS = [
  "TPO 상황과 목적에 딱 어울리는 실용적인 코디예요!",
  "선·색·무늬·재질을 체형 보완과 논리적으로 잘 연결했어요.",
  "코디북 그림이 깔끔해서 옷차림 특징이 한눈에 들어와요.",
  "성장기 건강과 활동성까지 세심하게 배려한 점이 멋져요!",
  "배색 조합이 조화로워서 자신만의 개성이 긍정적으로 느껴져요.",
];
