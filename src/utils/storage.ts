import {
  EssayParts,
  GasSettings,
  PeerReview,
  StudentProfile,
  Submission,
  TpoPlan,
} from "../types";
import { createDemoLookbookImageSync } from "./demoLookbookGenerator";
import defaultGasConfig from "../data/gasConfig.json";

const KEYS = {
  SUBMISSIONS: "kodibook_submissions_v3",
  PEER_REVIEWS: "kodibook_peer_reviews_v2",
  GAS_SETTINGS: "kodibook_gas_settings_v1",
  STUDENT_PROFILE: "kodibook_active_student_v1",
};

export function createInitialTpoPlan(): TpoPlan {
  return {
    time: "",
    place: "",
    purpose: "",
    selectedTags: [],
    faceShape: "",
    bodyTraits: [],
    customBodyNote: "",
    designElements: {
      line: [],
      color: [],
      pattern: [],
      texture: [],
      neckline: [],
      notes: {},
    },
  };
}

export function createInitialEssayParts(): EssayParts {
  return {
    q1ConceptRecall: "",
    qNecklineFaceMatch: "",
    q2Counterfactual: "",
    q3IntegratedEssay: "",
  };
}

export function combineEssayParts(parts: EssayParts): string {
  return [
    parts.q1ConceptRecall.trim()
      ? `[Q1. 개념 원리 인출]\n${parts.q1ConceptRecall.trim()}`
      : "",
    parts.qNecklineFaceMatch?.trim()
      ? `[Q2. 얼굴형과 네크라인]\n${parts.qNecklineFaceMatch.trim()}`
      : "",
    parts.q2Counterfactual.trim()
      ? `[Q3. 역질문 추론]\n${parts.q2Counterfactual.trim()}`
      : "",
    parts.q3IntegratedEssay.trim()
      ? `[Q4. 최종 통합 서술]\n${parts.q3IntegratedEssay.trim()}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function buildSeedSubmissions(): Submission[] {
  const now = new Date().toISOString();

  const kimParts: EssayParts = {
    q1ConceptRecall:
      "와이드 슬랙스의 세로선은 시선을 위아래로 이동시켜 다리가 길어 보이는 착시 효과를 주고, 톤온톤 배색은 전체적으로 차분하고 세련된 통일감을 줍니다. 또한 면 재질은 흡습성과 통기성이 뛰어나 야외 활동 시 땀을 잘 흡수하고 피부에 자극이 적습니다.",
    qNecklineFaceMatch:
      "저는 둥근형 얼굴이라 얼굴형과 비슷한 라운드넥은 더 둥글어 보이므로 피해야 합니다. 대신 V자로 파인 브이넥 가디건을 선택해 시선을 아래로 분산하고 얼굴이 갸름해 보이도록 보완했습니다.",
    q2Counterfactual:
      "만약 가로 스트라이프(가로선) 바지를 입었다면 시선이 좌우로 분산되어 키가 더 작아 보였을 것이고, 통기성이 떨어지는 두꺼운 합성섬유만 입었다면 오래 걸을 때 땀이 차서 불쾌하고 답답했을 것입니다.",
    q3IntegratedEssay:
      "가을 현장체험학습으로 수목원과 박물관을 오가며 오래 걸어야 해서 활동성이 좋고 일교차에 대비할 수 있는 옷차림을 기획했습니다. 키가 아담한 편이라 다리가 길어 보이도록 하의는 세로선 실루엣의 어두운 슬랙스를 선택하고, 둥근형 얼굴을 보완하는 브이넥 가디건과 면 티셔츠를 레이어드해 체온 조절과 성장기 쾌적함을 함께 챙겼습니다.",
  };

  const leeParts: EssayParts = {
    q1ConceptRecall:
      "밝은 스카이블루(한색 계열)는 시원해 보이면서도 밝은 명도 덕분에 상체가 팽창해 보이는 착시 효과가 있고, 기능성 메시 소재는 땀을 빠르게 배출하고 건조시켜 성장기 체육 활동에 알맞습니다.",
    qNecklineFaceMatch:
      "저는 역삼각형 얼굴이라 뾰족한 턱선을 강조하는 브이넥은 피해야 합니다. 둥근 곡선의 라운드넥을 선택해 턱선의 날카로운 인상을 부드럽게 완화했습니다.",
    q2Counterfactual:
      "만약 어두운 수축색 상의를 입고 두꺼운 데님 바지를 선택했다면 마른 상체가 더 왜소해 보이고, 햇볕 아래서 뛰어다닐 때 관절 움직임이 불편하고 땀이 식지 않아 체온 조절에 문제가 생겼을 것입니다.",
    q3IntegratedEssay:
      "5월 체육대회 야외 운동장에서 친구들과 활발하게 움직이는 TPO에 맞춰 기능성 메시 혼방 라운드넥 반팔 티셔츠와 조거 팬츠를 선택했습니다. 마른 상체를 보완하기 위해 밝은 스카이블루와 사선 래글런 라인으로 어깨에 입체감을 주었고, 자외선 차단을 위해 네이비 볼캡을 매치했습니다.",
  };

  const parkParts: EssayParts = {
    q1ConceptRecall:
      "어두운 딥네이비는 수축색으로 상체를 차분하고 슬림하게 축소해 보이는 효과가 있으며, 플리츠 스커트의 반복적인 세로 주름(세로선)은 시선을 아래로 분산시킵니다. 면과 니트 소재는 부드럽고 단정한 질감을 주어 실내 예절에 맞습니다.",
    qNecklineFaceMatch:
      "저는 사각형(각진형) 얼굴이라 각진 선을 강조하는 스퀘어넥은 피하고, 부드러운 곡선의 라운드넥이나 보트넥을 선택해 턱선을 자연스럽게 보완해야 합니다.",
    q2Counterfactual:
      "만약 어깨에 큰 가로선 무늬나 밝은 팽창색 상의를 입었다면 넓은 어깨가 더 강조되어 부담스러웠을 것이고, 지나치게 캐주얼한 트레이닝복을 입었다면 미술관 관람 예절에 어긋났을 것입니다.",
    q3IntegratedEssay:
      "주말 미술관 전시 관람과 가족 외식 TPO에 맞춰 단정하고 타인을 배려하는 상의와 로퍼를 선정했습니다. 상체는 어두운 딥네이비 톤으로 시선을 정리하고 하의는 밝은 그레이 플리츠 스커트로 시선을 아래로 유도해 상체 체형을 자연스럽게 보완했습니다.",
  };

  const choiParts: EssayParts = {
    q1ConceptRecall:
      "면 재질은 부드럽고 신축성 있는 편이라 오래 앉아 있어도 편안합니다.",
    qNecklineFaceMatch:
      "달걀형 얼굴이라 다양한 네크라인이 무난하게 어울립니다.",
    q2Counterfactual:
      "딱 붙는 옷을 입으면 답답해서 공부에 집중이 안 될 것 같습니다.",
    q3IntegratedEssay:
      "도서관에서 오래 앉아 있어야 해서 내가 좋아하는 초록색 후드티와 청바지를 입었습니다. 편해서 공부할 때 좋습니다.",
  };

  return [
    {
      id: "sub-1-1-kim",
      student: { classNum: 1, studentNum: 1, name: "김서연" },
      tpoPlan: {
        time: "10월 평일 오전 9시 ~ 오후 4시 (일교차 큰 맑은 날)",
        place: "야외 수목원 및 지역 역사 박물관",
        purpose: "장시간 도보 이동과 야외 활동에 편하면서도 단정한 단체 견학 복장",
        selectedTags: ["가을 현장체험학습"],
        faceShape: "둥근형",
        bodyTraits: [
          "키가 아담한 편이라 다리가 길어 보이고 싶음",
          "추위를 잘 타서 얇게 여러 겹 겹쳐 입기(레이어드)가 필요함",
        ],
        customBodyNote: "",
        designElements: {
          line: ["세로선"],
          color: ["톤온톤 배색", "무채색 + 포인트색"],
          pattern: ["무지(단색)"],
          texture: ["면(코튼)", "플리스·방풍 점퍼"],
          neckline: ["브이넥"],
          notes: {
            line: "하이웨이스트 와이드 팬츠의 세로선으로 다리 비율 강조",
            color: "베이지 니트와 브라운 크로스백의 톤온톤 조화",
            pattern: "단정한 무지로 여러 겹 코디에도 정돈된 인상",
            texture: "면 티셔츠 위에 가벼운 가디건 레이어드",
            neckline: "둥근형 얼굴을 보완하기 위해 라운드넥 대신 브이넥 가디건 적용",
          },
        },
      },
      visualMode: "studio",
      visualImageDataUrl: createDemoLookbookImageSync(
        [
          { id: "d1", templateId: "cardigan", name: "니트 가디건", category: "아우터", x: 210, y: 194, scale: 1, color: "#E7DFD3", zIndex: 30 },
          { id: "d2", templateId: "widepants", name: "와이드 슬랙스", category: "하의", x: 210, y: 370, scale: 1, color: "#1E293B", zIndex: 10 },
          { id: "d3", templateId: "sneakers", name: "스니커즈", category: "신발", x: 210, y: 498, scale: 1, color: "#F8FAFC", zIndex: 40 },
          { id: "d4", templateId: "crossbag", name: "크로스백", category: "소품", x: 210, y: 202, scale: 1, color: "#B45309", zIndex: 50 },
        ],
        "1학년 1반 1번 김서연 · 가을 현장체험학습",
        "둥근형"
      ),
      essayParts: kimParts,
      essay: combineEssayParts(kimParts),
      formativeQuiz: {
        firstAttemptScore: 6,
        firstAttemptWrongTopics: [],
        passed: true,
        answers: { "fq-1-a": 1, "fq-2-a": 1, "fq-3-a": 1, "fq-4-a": 1, "fq-5-a": 1, "fq-6-a": 1 },
        completedAt: now,
      },
      aiEvaluation: {
        checkedAt: now,
        checklist: {
          tpoStatus: "충족",
          tpoComment: "야외 수목원과 박물관이라는 시간·장소·목적이 명확히 반영되었어요.",
          designStatus: "충족",
          designComment: "선·색·무늬·재질·네크라인 5요소 특징과 Q1·Q2 개념 인출이 모두 우수합니다.",
          bodyStatus: "충족",
          bodyComment: "둥근형 얼굴 보완(브이넥), 아담한 키 보완, 체온 조절이 논리적으로 연결되었어요.",
          visualStatus: "충족",
          visualComment: "스튜디오 캔버스 배치가 깔끔하고 한눈에 들어와요.",
        },
        teacherRecommendation: {
          tpoScore: 40,
          logicScore: 30,
          visualScore: 30,
          conceptUnderstandingSummary:
            "Q1·Q2에서 세로선 착시, 면 소재 특성, 둥근형 얼굴에 맞는 브이넥 원리를 정확히 설명했고, 형성평가 1차 6/6점으로 개념 이해도가 매우 높습니다.",
          rationale: "TPO·디자인 5요소(특징 모두 작성)·얼굴형 및 체형 보완 조건을 모두 우수하게 충족함.",
          suggestedTeacherComment:
            "의복 디자인 요소와 얼굴형에 따른 네크라인 원리를 정확히 이해하고, 체험학습 TPO와 자신의 체형·얼굴형에 맞게 논리적으로 코디북을 구성함.",
        },
      },
      submittedAt: now,
      updatedAt: now,
    },
    {
      id: "sub-1-2-lee",
      student: { classNum: 1, studentNum: 2, name: "이도윤" },
      tpoPlan: {
        time: "5월 오전 9시 ~ 오후 3시 (햇볕이 강한 야외 운동장)",
        place: "학교 운동장",
        purpose: "반 친구들과 활발하게 움직이고 땀 흡수와 자외선 차단이 잘되는 활동복",
        selectedTags: ["교내 체육대회 응원"],
        faceShape: "역삼각형",
        bodyTraits: [
          "땀이 많은 편이라 통기성·흡습성이 좋은 소재가 필요함",
          "상체가 마른 편이라 적당한 볼륨감과 포인트를 주고 싶음",
        ],
        customBodyNote: "",
        designElements: {
          line: ["사선"],
          color: ["무채색 + 포인트색", "차분한 한색(시원함)"],
          pattern: ["그래픽·레터링"],
          texture: ["기능성·메시", "면(코튼)"],
          neckline: ["라운드넥"],
          notes: {
            line: "사선 래글런 라인으로 마른 어깨에 활동적인 입체감 부여",
            color: "시원한 스카이블루 상의로 화사하고 활동적인 분위기 연출",
            pattern: "심플한 포인트 무늬로 체육대회 응원 분위기 강조",
            texture: "땀 배출이 빠른 기능성 조거 팬츠와 래글런 티셔츠",
            neckline: "역삼각형 턱선을 부드럽게 완화하는 라운드넥 티셔츠 선택",
          },
        },
      },
      visualMode: "studio",
      visualImageDataUrl: createDemoLookbookImageSync(
        [
          { id: "l1", templateId: "sport_raglan", name: "기능성 반팔 래글런", category: "상의", x: 210, y: 192, scale: 1, color: "#7DD3FC", zIndex: 20 },
          { id: "l2", templateId: "jogger", name: "조거 팬츠", category: "하의", x: 210, y: 370, scale: 1, color: "#CBD5E1", zIndex: 10 },
          { id: "l3", templateId: "cap", name: "볼캡 모자", category: "소품", x: 210, y: 42, scale: 1, color: "#1E3A8A", zIndex: 50 },
          { id: "l4", templateId: "running", name: "기능성 러닝화", category: "신발", x: 210, y: 498, scale: 1, color: "#F8FAFC", zIndex: 40 },
        ],
        "1학년 1반 2번 이도윤 · 교내 체육대회 응원",
        "역삼각형"
      ),
      essayParts: leeParts,
      essay: combineEssayParts(leeParts),
      formativeQuiz: {
        firstAttemptScore: 6,
        firstAttemptWrongTopics: [],
        passed: true,
        answers: { "fq-1-a": 1, "fq-2-a": 1, "fq-3-a": 1, "fq-4-a": 1, "fq-5-a": 1, "fq-6-a": 1 },
        completedAt: now,
      },
      aiEvaluation: {
        checkedAt: now,
        checklist: {
          tpoStatus: "충족",
          tpoComment: "5월 야외 체육대회 환경과 활동 목적이 잘 드러나요.",
          designStatus: "충족",
          designComment: "5요소 특징 서술 및 Q1·Q2 원리 설명이 정확합니다.",
          bodyStatus: "충족",
          bodyComment: "역삼각형 얼굴 보완(라운드넥)과 마른 상체 보완·땀 배출을 잘 반영했어요.",
          visualStatus: "충족",
          visualComment: "모자·상의·조거팬츠 구성이 균형감 있게 표현되었어요.",
        },
        teacherRecommendation: {
          tpoScore: 40,
          logicScore: 30,
          visualScore: 30,
          conceptUnderstandingSummary:
            "Q1·Q2에서 명도 대비(팽창 효과), 기능성 소재, 역삼각형 얼굴에 어울리는 라운드넥 원리를 정확히 인출했고, 형성평가 1차 6/6점으로 개념 이해가 완전합니다.",
          rationale: "소재·색채·선·네크라인·체형 보완 연결 및 5요소 특징 서술이 명확함.",
          suggestedTeacherComment:
            "명도와 소재, 얼굴형에 따른 네크라인 원리를 정확히 이해하고 야외 체육대회 TPO와 체형 보완에 효과적으로 적용함.",
        },
      },
      submittedAt: now,
      updatedAt: now,
    },
    {
      id: "sub-1-3-park",
      student: { classNum: 1, studentNum: 3, name: "박하은" },
      tpoPlan: {
        time: "주말 낮 12시 ~ 오후 5시 (실내 냉난방 환경)",
        place: "시립 미술관 전시실 및 가족 식사 장소",
        purpose: "전시 관람 예절과 어른들과의 자리에서 타인을 배려하는 깔끔한 옷차림",
        selectedTags: ["주말 미술관·가족 외식"],
        faceShape: "사각형(각진형)",
        bodyTraits: ["어깨·상체가 넓은 편이라 시선을 부드럽게 분산하고 싶음"],
        customBodyNote: "",
        designElements: {
          line: ["세로선", "곡선"],
          color: ["유사색 배색"],
          pattern: ["무지(단색)"],
          texture: ["면(코튼)", "니트·울 혼방"],
          neckline: ["보트넥"],
          notes: {
            line: "어두운 상의와 플리츠 스커트로 시선 아래로 분산",
            color: "딥네이비와 그레이 유사색 배색으로 차분한 인상",
            neckline: "각진 턱선을 부드럽게 보완하는 완만한 곡선의 보트넥 선택",
          },
        },
      },
      visualMode: "studio",
      visualImageDataUrl: createDemoLookbookImageSync(
        [
          { id: "p1", templateId: "boatneck_top", name: "보트넥 티셔츠", category: "상의", x: 210, y: 192, scale: 1, color: "#1E3A8A", zIndex: 20 },
          { id: "p2", templateId: "skirt", name: "플리츠 스커트", category: "하의", x: 210, y: 304, scale: 1, color: "#CBD5E1", zIndex: 10 },
          { id: "p3", templateId: "loafers", name: "단정한 로퍼", category: "신발", x: 210, y: 498, scale: 1, color: "#1E293B", zIndex: 40 },
        ],
        "1학년 1반 3번 박하은 · 미술관·가족 외식",
        "사각형(각진형)"
      ),
      essayParts: parkParts,
      essay: combineEssayParts(parkParts),
      formativeQuiz: {
        firstAttemptScore: 5,
        firstAttemptWrongTopics: ["무늬(Pattern)"],
        passed: true,
        answers: { "fq-1-a": 1, "fq-2-a": 1, "fq-3-a": 1, "fq-4-a": 1, "fq-5-a": 1, "fq-6-a": 1 },
        completedAt: now,
      },
      submittedAt: now,
      updatedAt: now,
    },
    {
      id: "sub-1-4-choi",
      student: { classNum: 1, studentNum: 4, name: "최시우" },
      tpoPlan: {
        time: "방과 후 오후 4시 ~ 6시",
        place: "학교 도서관 및 지역 청소년 문화센터",
        purpose: "장시간 앉아 집중하기 좋고 정숙한 학습 공간에 어울리는 편안한 복장",
        selectedTags: ["도서관 모둠 탐구"],
        faceShape: "달걀형",
        bodyTraits: ["성장기라 관절과 배를 조이지 않는 여유로운 핏이 중요함"],
        customBodyNote: "",
        designElements: {
          line: ["가로선"],
          color: ["무채색 + 포인트색"],
          pattern: ["무지(단색)"],
          texture: ["면(코튼)"],
          neckline: ["라운드넥"],
          notes: {},
        },
      },
      visualMode: "studio",
      visualImageDataUrl: createDemoLookbookImageSync(
        [
          { id: "c1", templateId: "hoodie", name: "후드 티셔츠", category: "상의", x: 210, y: 192, scale: 1, color: "#15803D", zIndex: 20 },
          { id: "c2", templateId: "jeans", name: "일자 데님 팬츠", category: "하의", x: 210, y: 370, scale: 1, color: "#2563EB", zIndex: 10 },
          { id: "c3", templateId: "sneakers", name: "스니커즈", category: "신발", x: 210, y: 498, scale: 1, color: "#F8FAFC", zIndex: 40 },
        ],
        "1학년 1반 4번 최시우 · 도서관 모둠 탐구",
        "달걀형"
      ),
      essayParts: choiParts,
      essay: combineEssayParts(choiParts),
      formativeQuiz: {
        firstAttemptScore: 4,
        firstAttemptWrongTopics: ["선(Line)", "TPO와 배려"],
        passed: true,
        answers: { "fq-1-a": 1, "fq-2-a": 1, "fq-3-a": 1, "fq-4-a": 1, "fq-5-a": 1, "fq-6-a": 1 },
        completedAt: now,
      },
      submittedAt: now,
      updatedAt: now,
    },
  ];
}

function buildSeedPeerReviews(): PeerReview[] {
  const now = new Date().toISOString();
  return [
    {
      id: "pr-seed-1",
      submissionId: "sub-1-1-kim",
      targetClassNum: 1,
      targetStudentName: "김서연",
      reviewerClassNum: 1,
      reviewerStudentNum: 2,
      reviewerName: "이도윤",
      tpoFitRating: 5,
      designElementRating: 5,
      visualQualityRating: 5,
      comment: "가을 일교차에 대비한 가디건 레이어드와 톤온톤 크로스백 포인트가 정말 잘 어울려요!",
      createdAt: now,
    },
    {
      id: "pr-seed-2",
      submissionId: "sub-1-2-lee",
      targetClassNum: 1,
      targetStudentName: "이도윤",
      reviewerClassNum: 1,
      reviewerStudentNum: 3,
      reviewerName: "박하은",
      tpoFitRating: 5,
      designElementRating: 4,
      visualQualityRating: 5,
      comment: "기능성 소재랑 볼캡까지 체육대회 상황에 딱 맞게 골랐네요!",
      createdAt: now,
    },
  ];
}

export function loadSubmissions(): Submission[] {
  try {
    const raw = localStorage.getItem(KEYS.SUBMISSIONS);
    if (!raw) {
      const seed = buildSeedSubmissions();
      localStorage.setItem(KEYS.SUBMISSIONS, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Submission[];
    return parsed.map((sub) => {
      const lines = sub.tpoPlan?.designElements?.line;
      if (!Array.isArray(lines)) return sub;
      const normalizedLines = lines.map((v) =>
        v === "수직선" ? "세로선" : v === "수평선" ? "가로선" : v
      );
      return {
        ...sub,
        tpoPlan: {
          ...sub.tpoPlan,
          designElements: {
            ...sub.tpoPlan.designElements,
            line: normalizedLines,
            neckline: Array.isArray(sub.tpoPlan.designElements.neckline)
              ? sub.tpoPlan.designElements.neckline
              : [],
          },
        },
      };
    });
  } catch {
    return buildSeedSubmissions();
  }
}

export function saveSubmissions(submissions: Submission[]): void {
  localStorage.setItem(KEYS.SUBMISSIONS, JSON.stringify(submissions));
}

export function loadPeerReviews(): PeerReview[] {
  try {
    const raw = localStorage.getItem(KEYS.PEER_REVIEWS);
    if (!raw) {
      const seed = buildSeedPeerReviews();
      localStorage.setItem(KEYS.PEER_REVIEWS, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as PeerReview[];
  } catch {
    return buildSeedPeerReviews();
  }
}

export function savePeerReviews(reviews: PeerReview[]): void {
  localStorage.setItem(KEYS.PEER_REVIEWS, JSON.stringify(reviews));
}

export function getDefaultGasSettings(): GasSettings {
  return {
    webAppUrl: defaultGasConfig.webAppUrl || "",
    classroomCourseId: defaultGasConfig.classroomCourseId || "",
    classroomCourseWorkId: defaultGasConfig.classroomCourseWorkId || "",
  };
}

export function loadGasSettings(): GasSettings {
  const fallback = getDefaultGasSettings();
  try {
    const raw = localStorage.getItem(KEYS.GAS_SETTINGS);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as GasSettings;
    if (!parsed.webAppUrl && !parsed.explicitDemoMode && fallback.webAppUrl) {
      return fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

export function saveGasSettings(settings: GasSettings): void {
  localStorage.setItem(KEYS.GAS_SETTINGS, JSON.stringify(settings));
}

export function loadActiveStudent(): StudentProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.STUDENT_PROFILE);
    return raw ? (JSON.parse(raw) as StudentProfile) : null;
  } catch {
    return null;
  }
}

export function saveActiveStudent(student: StudentProfile | null): void {
  if (!student) {
    localStorage.removeItem(KEYS.STUDENT_PROFILE);
    return;
  }
  localStorage.setItem(KEYS.STUDENT_PROFILE, JSON.stringify(student));
}

export function exportSubmissionsToCsv(
  submissions: Submission[],
  peerReviews: PeerReview[],
  classFilter: number | "all"
): void {
  const filtered =
    classFilter === "all"
      ? submissions
      : submissions.filter((s) => s.student.classNum === classFilter);

  const headers = [
    "반",
    "번호",
    "이름",
    "제출일시",
    "TPO_시간",
    "TPO_장소",
    "TPO_목적",
    "얼굴형",
    "체형특성",
    "디자인요소_선",
    "디자인요소_색",
    "디자인요소_무늬",
    "디자인요소_재질",
    "디자인요소_네크라인",
    "디자인특징작성(5)",
    "시각화모드",
    "Q1_개념원리인출",
    "Q2_얼굴형네크라인",
    "Q3_역질문추론",
    "Q4_통합선정이유",
    "형성평가1차(6)",
    "AI추천_TPO(40)",
    "AI추천_논리성(30)",
    "AI추천_시각화(30)",
    "AI추천_총점",
    "교사확정_TPO(40)",
    "교사확정_논리성(30)",
    "교사확정_시각화(30)",
    "교사확정_총점(100)",
    "반영점수(40%)",
    "처리구분",
    "확정여부",
    "동료평가수",
    "교사총평",
  ];

  const escapeCsv = (val: unknown) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const statusLabel = (s?: string) => {
    if (s === "blank_non_participation") return "백지/자발적미참여(10점)";
    if (s === "absent_regulation") return "미응시자(규정처리)";
    if (s === "infectious_leave") return "감염병등교중지결시(규정처리)";
    return "정상채점";
  };

  const rows = filtered
    .slice()
    .sort((a, b) => a.student.classNum - b.student.classNum || a.student.studentNum - b.student.studentNum)
    .map((s) => {
      const ai = s.aiEvaluation?.teacherRecommendation;
      const aiTotal = ai ? ai.tpoScore + ai.logicScore + ai.visualScore : "";
      const tg = s.teacherGrade;
      const reviewCount = peerReviews.filter((r) => r.submissionId === s.id).length;
      const weighted =
        tg && typeof tg.totalScore === "number"
          ? tg.weightedScore ?? Number((tg.totalScore * 0.4).toFixed(1))
          : "";

      const noteKeys: Array<"line" | "color" | "pattern" | "texture" | "neckline"> = [
        "line",
        "color",
        "pattern",
        "texture",
        "neckline",
      ];
      const noteCount = noteKeys.filter(
        (k) => (s.tpoPlan.designElements.notes?.[k] || "").trim().length > 0
      ).length;

      return [
        s.student.classNum,
        s.student.studentNum,
        s.student.name,
        new Date(s.submittedAt).toLocaleString("ko-KR"),
        s.tpoPlan.time,
        s.tpoPlan.place,
        s.tpoPlan.purpose,
        s.tpoPlan.faceShape || "",
        [...s.tpoPlan.bodyTraits, s.tpoPlan.customBodyNote].filter(Boolean).join(" / "),
        s.tpoPlan.designElements.line.join(", "),
        s.tpoPlan.designElements.color.join(", "),
        s.tpoPlan.designElements.pattern.join(", "),
        s.tpoPlan.designElements.texture.join(", "),
        (s.tpoPlan.designElements.neckline || []).join(", "),
        `${noteCount}/5`,
        s.visualMode,
        s.essayParts?.q1ConceptRecall ?? "",
        s.essayParts?.qNecklineFaceMatch ?? "",
        s.essayParts?.q2Counterfactual ?? "",
        s.essayParts?.q3IntegratedEssay ?? s.essay,
        s.formativeQuiz ? `${s.formativeQuiz.firstAttemptScore}/6` : "",
        ai?.tpoScore ?? "",
        ai?.logicScore ?? "",
        ai?.visualScore ?? "",
        aiTotal,
        tg?.tpoScore ?? "",
        tg?.logicScore ?? "",
        tg?.visualScore ?? "",
        tg?.totalScore ?? "",
        weighted,
        tg ? statusLabel(tg.specialStatus) : "",
        tg?.confirmed ? "확정" : "미확정",
        reviewCount,
        tg?.teacherComment ?? "",
      ]
        .map(escapeCsv)
        .join(",");
    });

  const csvContent = "\uFEFF" + [headers.map(escapeCsv).join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `나만의코디북_수행평가_${classFilter === "all" ? "전체" : `${classFilter}반`}_${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
