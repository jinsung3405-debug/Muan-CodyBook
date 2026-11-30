import { useEffect, useState } from "react";
import {
  EssayParts,
  FormativeQuizResult,
  StudentProfile,
  TpoPlan,
} from "../types";
import {
  DESIGN_ELEMENT_GROUPS,
  FACE_SHAPES,
  FORMATIVE_QUIZ_BANKS,
} from "../data/curriculumData";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Send,
} from "lucide-react";

const QUIZ_COUNT = FORMATIVE_QUIZ_BANKS.length;

interface Step3EssayAndAiProps {
  student: StudentProfile;
  tpoPlan: TpoPlan;
  visualImageDataUrl: string;
  essayParts: EssayParts;
  formativeQuiz?: FormativeQuizResult;
  isSubmitted: boolean;
  gasSynced?: boolean;
  gasStatusMessage?: string;
  onChangeTpoPlan?: (next: TpoPlan) => void;
  onChangeEssayParts: (next: EssayParts) => void;
  onChangeFormativeQuiz: (next: FormativeQuizResult) => void;
  onFinalSubmit: () => Promise<void>;
  onGoStep1: () => void;
  onPrev: () => void;
  onGoGallery: () => void;
}

interface SlotFeedback {
  status: "idle" | "correct" | "swapped";
  message?: string;
}

function deriveInitialQuizState(formativeQuiz?: FormativeQuizResult): {
  variants: number[];
  answers: Array<number | undefined>;
  feedbacks: SlotFeedback[];
  checkCount: number;
  lastScore: number | null;
} {
  if (!formativeQuiz) {
    return {
      variants: Array.from({ length: QUIZ_COUNT }, () => 0),
      answers: Array.from({ length: QUIZ_COUNT }, () => undefined),
      feedbacks: Array.from({ length: QUIZ_COUNT }, () => ({ status: "idle" as const })),
      checkCount: 0,
      lastScore: null,
    };
  }

  const variants: number[] = [];
  const answers: Array<number | undefined> = [];
  const feedbacks: SlotFeedback[] = [];

  FORMATIVE_QUIZ_BANKS.forEach((bank) => {
    const matchedIdx = bank.findIndex(
      (q) => typeof formativeQuiz.answers?.[q.id] === "number"
    );
    const vIdx = matchedIdx >= 0 ? matchedIdx : 0;
    const activeQ = bank[vIdx];
    const savedAns =
      typeof formativeQuiz.answers?.[activeQ.id] === "number"
        ? formativeQuiz.answers[activeQ.id]
        : formativeQuiz.passed
        ? activeQ.correctIndex
        : undefined;

    variants.push(vIdx);
    answers.push(savedAns);
    if (formativeQuiz.passed) {
      feedbacks.push({ status: "correct", message: activeQ.explanation });
    } else if (typeof savedAns === "number" && savedAns === activeQ.correctIndex) {
      feedbacks.push({ status: "correct", message: activeQ.explanation });
    } else {
      feedbacks.push({ status: "idle" });
    }
  });

  return {
    variants,
    answers,
    feedbacks,
    checkCount: 1,
    lastScore: formativeQuiz.passed
      ? QUIZ_COUNT
      : answers.filter(
          (ans, idx) => ans === FORMATIVE_QUIZ_BANKS[idx][variants[idx]].correctIndex
        ).length,
  };
}

export default function Step3EssayAndAi({
  student,
  tpoPlan,
  visualImageDataUrl,
  essayParts,
  formativeQuiz,
  isSubmitted,
  gasSynced,
  gasStatusMessage,
  onChangeTpoPlan,
  onChangeEssayParts,
  onChangeFormativeQuiz,
  onFinalSubmit,
  onGoStep1,
  onPrev,
  onGoGallery,
}: Step3EssayAndAiProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Formative quiz local state (5 topic slots, swaps to new variant on wrong answer)
  const initialQuiz = deriveInitialQuizState(formativeQuiz);
  const [slotVariants, setSlotVariants] = useState<number[]>(initialQuiz.variants);
  const [slotAnswers, setSlotAnswers] = useState<Array<number | undefined>>(initialQuiz.answers);
  const [slotFeedbacks, setSlotFeedbacks] = useState<SlotFeedback[]>(initialQuiz.feedbacks);
  const [checkCount, setCheckCount] = useState<number>(initialQuiz.checkCount);
  const [lastCheckedScore, setLastCheckedScore] = useState<number | null>(initialQuiz.lastScore);
  const [quizError, setQuizError] = useState("");
  const [recheckNotice, setRecheckNotice] = useState("");

  useEffect(() => {
    const restored = deriveInitialQuizState(formativeQuiz);
    setSlotVariants(restored.variants);
    setSlotAnswers(restored.answers);
    setSlotFeedbacks(restored.feedbacks);
    setCheckCount(restored.checkCount);
    setLastCheckedScore(restored.lastScore);
    setQuizError("");
    setRecheckNotice("");
  }, [student.classNum, student.studentNum, student.name]);

  const missingDesignGroups = DESIGN_ELEMENT_GROUPS.filter(
    (g) => !(tpoPlan.designElements.notes[g.key] || "").trim()
  );

  const selectedElementsSummary = [
    ...tpoPlan.designElements.line,
    ...tpoPlan.designElements.color,
    ...tpoPlan.designElements.pattern,
    ...tpoPlan.designElements.texture,
    ...(tpoPlan.designElements.neckline || []),
  ];

  const selectedFaceGuide = FACE_SHAPES.find((f) => f.label === tpoPlan.faceShape) ?? null;

  const q1Len = essayParts.q1ConceptRecall.trim().length;
  const qNeckLen = (essayParts.qNecklineFaceMatch || "").trim().length;
  const q2Len = essayParts.q2Counterfactual.trim().length;
  const q3Len = essayParts.q3IntegratedEssay.trim().length;
  const totalLen = q1Len + qNeckLen + q2Len + q3Len;

  const handleSelectQuizOption = (slotIdx: number, optionIdx: number) => {
    setSlotAnswers((prev) => {
      const next = [...prev];
      next[slotIdx] = optionIdx;
      return next;
    });
    setSlotFeedbacks((prev) => {
      const next = [...prev];
      next[slotIdx] = { status: "idle" };
      return next;
    });
    setQuizError("");
    setRecheckNotice("");
  };

  const handleCheckQuiz = () => {
    const unansweredIndices = slotAnswers
      .map((ans, idx) => (typeof ans !== "number" ? idx + 1 : null))
      .filter((n): n is number => n !== null);

    if (unansweredIndices.length > 0) {
      setQuizError(
        `${unansweredIndices.join(", ")}번 문항의 보기를 선택한 뒤 확인해 주세요.`
      );
      return;
    }

    setQuizError("");

    const nextVariants = [...slotVariants];
    const nextAnswers = [...slotAnswers];
    const nextFeedbacks: SlotFeedback[] = [];
    const answersRecord: Record<string, number> = {};
    const wrongTopics: string[] = [];
    let correctCount = 0;
    let swappedCount = 0;

    FORMATIVE_QUIZ_BANKS.forEach((bank, slotIdx) => {
      const currentVarIdx = slotVariants[slotIdx];
      const currentQ = bank[currentVarIdx];
      const chosen = slotAnswers[slotIdx] as number;
      answersRecord[currentQ.id] = chosen;

      if (chosen === currentQ.correctIndex) {
        correctCount += 1;
        nextFeedbacks.push({
          status: "correct",
          message: currentQ.explanation,
        });
      } else {
        wrongTopics.push(currentQ.topic);
        const nextVarIdx = (currentVarIdx + 1) % bank.length;
        nextVariants[slotIdx] = nextVarIdx;
        nextAnswers[slotIdx] = undefined; // Clear selection so student solves the new question
        swappedCount += 1;
        nextFeedbacks.push({
          status: "swapped",
          message: `이전 문항 오답 → 새 문항으로 변경되었습니다. (오답 개념: ${currentQ.explanation})`,
        });
      }
    });

    const passed = correctCount === QUIZ_COUNT;
    const nextCheckCount = checkCount + 1;

    setSlotVariants(nextVariants);
    setSlotAnswers(nextAnswers);
    setSlotFeedbacks(nextFeedbacks);
    setCheckCount(nextCheckCount);
    setLastCheckedScore(correctCount);

    if (passed) {
      setRecheckNotice(
        `형성평가 ${correctCount}/${QUIZ_COUNT}문항 모두 정답으로 확인되었습니다. (${nextCheckCount}회차 확인)`
      );
    } else {
      setRecheckNotice(
        `오답 ${swappedCount}개 문항이 새 문항으로 변경되었습니다. 새 문항을 풀고 다시 확인해 주세요.`
      );
    }

    if (!formativeQuiz) {
      onChangeFormativeQuiz({
        firstAttemptScore: correctCount,
        firstAttemptWrongTopics: wrongTopics,
        passed,
        answers: answersRecord,
        completedAt: passed ? new Date().toISOString() : undefined,
      });
    } else {
      onChangeFormativeQuiz({
        ...formativeQuiz,
        passed,
        answers: answersRecord,
        completedAt: passed
          ? formativeQuiz.completedAt || new Date().toISOString()
          : formativeQuiz.completedAt,
      });
    }
  };

  const handleResetQuizWithNewQuestions = () => {
    const rotated = slotVariants.map(
      (v, idx) => (v + 1) % FORMATIVE_QUIZ_BANKS[idx].length
    );
    setSlotVariants(rotated);
    setSlotAnswers(Array.from({ length: QUIZ_COUNT }, () => undefined));
    setSlotFeedbacks(Array.from({ length: QUIZ_COUNT }, () => ({ status: "idle" })));
    setQuizError("");
    setRecheckNotice(`${QUIZ_COUNT}문항이 모두 새 문항으로 바뀌었습니다. 다시 풀어 확인해 주세요.`);
    if (formativeQuiz) {
      onChangeFormativeQuiz({
        ...formativeQuiz,
        passed: false,
      });
    }
  };

  const isQuizPassed = Boolean(formativeQuiz?.passed);

  const handleSubmitClick = async () => {
    if (q1Len < 10 || qNeckLen < 10 || q2Len < 10 || q3Len < 20) {
      setSubmitError("Q1, Q2(얼굴형·네크라인), Q3, Q4 서술 문항을 모두 구체적으로 작성해 주세요.");
      return;
    }
    if (!isQuizPassed) {
      setSubmitError(
        `아래 마무리 형성평가 ${QUIZ_COUNT}문항을 모두 맞히고 통과해야 최종 제출할 수 있습니다.`
      );
      return;
    }
    setSubmitError("");
    setIsSubmitting(true);
    try {
      await onFinalSubmit();
      setJustSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (justSubmitted) {
    return (
      <main className="max-w-[920px] mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
            <FileCheck2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold text-emerald-700">제출 완료</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {student.classNum}반 {student.studentNum}번 {student.name} 학생 코디북 제출 완료
            </h1>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              {gasSynced
                ? "Google Drive 이미지 저장 및 구글 시트(제출현황) 기록이 완료되었습니다. 우리 반 갤러리에서 동료평가를 진행해 주세요."
                : "포트폴리오·서술·형성평가 기록이 저장되었습니다. Step 4에서 친구들 작품을 보고 동료평가를 작성하세요."}
            </p>
            {!gasSynced && (
              <div className="max-w-lg mx-auto p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                <div>
                  {gasStatusMessage || "구글 시트 연동 상태를 확인하지 못했습니다. 아래 버튼으로 다시 전송해 주세요."}
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitClick}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? "animate-spin" : ""}`} aria-hidden="true" />
                  <span>{isSubmitting ? "구글 시트로 전송 중..." : "구글 시트로 다시 전송"}</span>
                </button>
              </div>
            )}
          </div>

          {visualImageDataUrl && (
            <div className="max-w-[240px] mx-auto border border-slate-200 rounded-xl p-3 bg-slate-50">
              <img
                src={visualImageDataUrl}
                alt="최종 제출된 코디북 이미지"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-lg bg-white"
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setJustSubmitted(false)}
              className="w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
            >
              내 작성 내용 보기
            </button>
            <button
              type="button"
              onClick={onGoGallery}
              className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Step 4. 동료평가 하러 가기</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div>
        <div className="text-xs font-semibold text-amber-700">
          평가 영역 ② 선정 이유 및 논리성 (30점)
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          3단계. 개념·선정 이유·형성평가
        </h1>
      </div>

      {/* Warning if any Step 1 design element note is missing */}
      {missingDesignGroups.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-bold">
                1단계 디자인 요소 특징 {missingDesignGroups.length}개 미작성 (감점 주의):
              </span>{" "}
              <span>
                {missingDesignGroups.map((g) => g.label.split(" ")[0]).join(", ")} 특징을 적지 않으면 채점 시 감점됩니다.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoStep1}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            1단계 보완하기
          </button>
        </div>
      )}

      {/* Concise 4-Step Writing Guide */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <BrainCircuit className="w-4 h-4 text-blue-600" aria-hidden="true" />
          <span>핵심 작성 4단계</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs text-slate-700">
          <div className="bg-slate-50 rounded-lg p-2.5">
            <strong>1) 개념 원리:</strong> 선·색·무늬·재질·네크라인 특징
          </div>
          <div className="bg-slate-50 rounded-lg p-2.5">
            <strong>2) 얼굴형·네크라인:</strong> 어울림·피할 네크라인 이유
          </div>
          <div className="bg-slate-50 rounded-lg p-2.5">
            <strong>3) 반대 추론:</strong> 반대 요소 선택 시 생길 문제
          </div>
          <div className="bg-slate-50 rounded-lg p-2.5">
            <strong>4) 통합 서술:</strong> TPO·체형·얼굴형·개념 연결
          </div>
        </div>
      </section>

      {/* Top Auto-Summary Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-3 flex justify-center">
            {visualImageDataUrl ? (
              <img
                src={visualImageDataUrl}
                alt="내 코디북 미리보기"
                referrerPolicy="no-referrer"
                className="w-36 h-44 object-contain rounded-lg border border-slate-200 bg-slate-50"
              />
            ) : (
              <div className="w-36 h-44 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400 text-center px-3">
                Step 2 이미지 없음
              </div>
            )}
          </div>

          <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 rounded-lg p-3.5 space-y-1">
              <div className="text-xs font-semibold text-blue-700">① 상황 (TPO)</div>
              <div className="text-xs text-slate-700 leading-relaxed">
                <div><span className="font-semibold">시간:</span> {tpoPlan.time || "미입력"}</div>
                <div><span className="font-semibold">장소:</span> {tpoPlan.place || "미입력"}</div>
                <div><span className="font-semibold">목적:</span> {tpoPlan.purpose || "미입력"}</div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-lg p-3.5 space-y-1">
              <div className="text-xs font-semibold text-blue-700">② 얼굴형·체형 특성</div>
              <div className="text-xs text-slate-700 leading-relaxed">
                <div>
                  <span className="font-semibold">얼굴형:</span>{" "}
                  {tpoPlan.faceShape || <span className="text-amber-700">미선택</span>}
                </div>
                {[...tpoPlan.bodyTraits, tpoPlan.customBodyNote].filter(Boolean).length > 0 ? (
                  [...tpoPlan.bodyTraits, tpoPlan.customBodyNote]
                    .filter(Boolean)
                    .map((item) => <div key={item}>· {item}</div>)
                ) : (
                  <div className="text-slate-400">체형 선택 없음</div>
                )}
              </div>
            </div>

            <div className="bg-slate-50 rounded-lg p-3.5 space-y-1">
              <div className="text-xs font-semibold text-blue-700">③ 디자인 5요소</div>
              <div className="text-xs text-slate-700 leading-relaxed space-y-0.5">
                <div><span className="font-semibold">선:</span> {tpoPlan.designElements.line.join(", ") || "미선택"}</div>
                <div><span className="font-semibold">색:</span> {tpoPlan.designElements.color.join(", ") || "미선택"}</div>
                <div><span className="font-semibold">무늬:</span> {tpoPlan.designElements.pattern.join(", ") || "미선택"}</div>
                <div><span className="font-semibold">재질:</span> {tpoPlan.designElements.texture.join(", ") || "미선택"}</div>
                <div><span className="font-semibold">네크라인:</span> {(tpoPlan.designElements.neckline || []).join(", ") || "미선택"}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Part 1, Neckline & Part 2: Individual Concept Understanding Assessment Box */}
      <section className="bg-[#FEFCE8] border border-amber-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="q1-input" className="text-sm sm:text-base font-bold text-slate-900">
              Q1. [개념 원리] 선택한 선·색·무늬·재질·네크라인의 착시 효과나 기능적 특징은 무엇인가요?
            </label>
            <span className="font-mono-tabular text-xs text-slate-500">{q1Len}자</span>
          </div>
          {selectedElementsSummary.length > 0 && (
            <div className="text-xs text-amber-900">
              선택 요소: <span className="font-semibold">{selectedElementsSummary.join(" · ")}</span>
            </div>
          )}
          <textarea
            id="q1-input"
            rows={3}
            value={essayParts.q1ConceptRecall}
            onChange={(e) =>
              onChangeEssayParts({ ...essayParts, q1ConceptRecall: e.target.value })
            }
            placeholder="예: 세로선은 키가 커 보이는 착시 효과가 있고, 면 재질은 흡습성과 통기성이 좋으며, 브이넥은 목선이 길고 갸름해 보입니다."
            className="w-full p-3.5 rounded-xl border border-amber-300 bg-white text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {/* Dedicated Face Shape & Neckline Prompt */}
        <div className="space-y-2.5 pt-2 border-t border-amber-200/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="q-neckline-input" className="text-sm sm:text-base font-bold text-slate-900">
              Q2. [얼굴형과 네크라인] 내 얼굴형에 맞는 네크라인과 피해야 할 네크라인의 이유를 작성하세요.
            </label>
            <span className="font-mono-tabular text-xs text-slate-500">{qNeckLen}자</span>
          </div>

          {onChangeTpoPlan && (
            <div className="bg-white/90 border border-amber-200 rounded-xl p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-800">
                  내 얼굴형 선택:{" "}
                  <span className="text-blue-700">{tpoPlan.faceShape || "선택 안 됨"}</span>
                </span>
                <span className="text-slate-500">
                  선택한 네크라인: {(tpoPlan.designElements.neckline || []).join(", ") || "미선택"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FACE_SHAPES.map((face) => {
                  const active = tpoPlan.faceShape === face.label;
                  return (
                    <button
                      key={face.id}
                      type="button"
                      onClick={() => onChangeTpoPlan({ ...tpoPlan, faceShape: face.label })}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {face.label}
                    </button>
                  );
                })}
              </div>
              {selectedFaceGuide && (
                <div className="text-[11px] text-slate-600 leading-relaxed">
                  <span className="font-semibold text-rose-700">피해야 할 네크라인:</span>{" "}
                  {selectedFaceGuide.avoidNote} ·{" "}
                  <span className="font-semibold text-emerald-700">어울리는 네크라인:</span>{" "}
                  {selectedFaceGuide.recommendedNecklines.join(", ")}
                </div>
              )}
            </div>
          )}

          <textarea
            id="q-neckline-input"
            rows={3}
            value={essayParts.qNecklineFaceMatch || ""}
            onChange={(e) =>
              onChangeEssayParts({ ...essayParts, qNecklineFaceMatch: e.target.value })
            }
            placeholder="예: 저는 둥근형 얼굴이라 비슷한 모양의 라운드넥은 얼굴이 더 둥글어 보여서 피해야 합니다. 대신 브이넥이나 스퀘어넥을 선택하면 시선이 아래로 분산되어 얼굴이 갸름해 보입니다."
            className="w-full p-3.5 rounded-xl border border-amber-300 bg-white text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="space-y-2 pt-2 border-t border-amber-200/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="q2-input" className="text-sm sm:text-base font-bold text-slate-900">
              Q3. [역질문] 반대 디자인 요소(예: 가로선, 얼굴형에 피해야 할 네크라인 등)를 썼다면 어떤 문제가 생길까요?
            </label>
            <span className="font-mono-tabular text-xs text-slate-500">{q2Len}자</span>
          </div>
          <textarea
            id="q2-input"
            rows={3}
            value={essayParts.q2Counterfactual}
            onChange={(e) =>
              onChangeEssayParts({ ...essayParts, q2Counterfactual: e.target.value })
            }
            placeholder="예: 가로선은 시선이 좌우로 분산되어 키가 더 작아 보였을 것이고, 피해야 할 네크라인을 쓰면 얼굴형 단점이 더 도드라졌을 것입니다."
            className="w-full p-3.5 rounded-xl border border-amber-300 bg-white text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </section>

      {/* Part 3: Final Integrated Essay */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="q3-input" className="text-sm sm:text-base font-bold text-slate-900">
            Q4. 코디 선정 이유 통합 서술 (TPO + 체형·얼굴형 보완 + 디자인 개념)
          </label>
          <span className="font-mono-tabular text-xs text-slate-500">{q3Len}자</span>
        </div>

        <textarea
          id="q3-input"
          rows={5}
          value={essayParts.q3IntegratedEssay}
          onChange={(e) =>
            onChangeEssayParts({ ...essayParts, q3IntegratedEssay: e.target.value })
          }
          placeholder="예: 미술관 관람 TPO에 맞춰 단정한 옷차림을 기획했습니다. 다리가 길어 보이도록 어두운 세로선 슬랙스로 시선을 아래로 모았고, 내 얼굴형에 어울리는 네크라인을 선택해..."
          className="w-full p-4 rounded-xl border border-slate-300 bg-slate-50/40 focus:bg-white text-sm sm:text-base text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
          <span className="tabular-nums">서술 총량: {totalLen}자</span>
          <div className="flex flex-wrap items-center gap-3">
            <span className={q1Len >= 10 ? "text-emerald-700 font-medium inline-flex items-center gap-1" : ""}>
              {q1Len >= 10 && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />} Q1 개념
            </span>
            <span className={qNeckLen >= 10 ? "text-emerald-700 font-medium inline-flex items-center gap-1" : ""}>
              {qNeckLen >= 10 && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />} Q2 네크라인
            </span>
            <span className={q2Len >= 10 ? "text-emerald-700 font-medium inline-flex items-center gap-1" : ""}>
              {q2Len >= 10 && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />} Q3 역질문
            </span>
            <span className={q3Len >= 20 ? "text-emerald-700 font-medium inline-flex items-center gap-1" : ""}>
              {q3Len >= 20 && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />} Q4 통합
            </span>
            <span className={isQuizPassed ? "text-emerald-700 font-medium inline-flex items-center gap-1" : ""}>
              {isQuizPassed && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />} 형성평가 {QUIZ_COUNT}/{QUIZ_COUNT}
            </span>
          </div>
        </div>
      </section>

      {/* Part 4: Final Formative Assessment */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-900">
              <ClipboardCheck className="w-5 h-5 text-blue-600" aria-hidden="true" />
              <span>마무리 형성평가 {QUIZ_COUNT}문항</span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              틀린 문항은 다른 문항으로 변경되며, {QUIZ_COUNT}문항(네크라인 포함) 모두 맞혀야 제출할 수 있습니다.{" "}
              <span className="font-semibold text-amber-700">
                (1차 오답 시 채점에 감점 반영)
              </span>
            </p>
          </div>

          {formativeQuiz && (
            <div
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums ${
                isQuizPassed
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              1차 점수 {formativeQuiz.firstAttemptScore}/{QUIZ_COUNT}점{" "}
              {isQuizPassed ? "· 통과 완료" : "· 재확인 필요"}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {FORMATIVE_QUIZ_BANKS.map((bank, slotIdx) => {
            const varIdx = slotVariants[slotIdx] ?? 0;
            const q = bank[varIdx];
            const selectedOpt = slotAnswers[slotIdx];
            const fb = slotFeedbacks[slotIdx] ?? { status: "idle" };
            const isCorrect = fb.status === "correct";
            const isSwapped = fb.status === "swapped";

            return (
              <div
                key={`${slotIdx}-${q.id}`}
                className={`rounded-xl border p-4 space-y-3 ${
                  isCorrect
                    ? "bg-emerald-50/40 border-emerald-200"
                    : isSwapped
                    ? "bg-amber-50/50 border-amber-300"
                    : "bg-slate-50/60 border-slate-200"
                }`}
              >
                {isSwapped && fb.message && (
                  <div className="p-2.5 rounded-lg bg-amber-100/80 border border-amber-300 text-xs text-amber-900 font-medium flex items-start gap-2">
                    <RefreshCw className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fb.message}</span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    <span className="text-blue-700 mr-1.5">
                      {slotIdx + 1}. [{q.topic}]
                    </span>
                    {q.question}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {varIdx > 0 && (
                      <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                        변경 문항
                      </span>
                    )}
                    {isCorrect && (
                      <span className="text-xs font-semibold inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>정답</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const active = selectedOpt === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelectQuizOption(slotIdx, optIdx)}
                        className={`min-h-[42px] px-3.5 py-2 rounded-lg text-left text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-2 ${
                          active
                            ? "bg-blue-600 text-white font-semibold"
                            : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <span className="font-mono-tabular font-bold shrink-0">
                          {optIdx + 1})
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isCorrect && fb.message && (
                  <div className="text-xs rounded-lg px-3 py-2 bg-emerald-100/70 text-emerald-900">
                    해설: {fb.message}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {quizError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {quizError}
          </div>
        )}

        {(recheckNotice || lastCheckedScore !== null) && (
          <div
            className={`p-3.5 rounded-xl border text-xs sm:text-sm font-semibold flex flex-wrap items-center justify-between gap-2 ${
              isQuizPassed
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-amber-50 border-amber-200 text-amber-900"
            }`}
          >
            <span>
              {recheckNotice ||
                (isQuizPassed
                  ? `형성평가 ${QUIZ_COUNT}문항 모두 정답! 최종 제출이 활성화되었습니다. (1차 점수: ${formativeQuiz?.firstAttemptScore}/${QUIZ_COUNT}점)`
                  : `현재 ${lastCheckedScore ?? 0}/${QUIZ_COUNT}점 정답입니다. 변경된 문항을 풀고 다시 확인해 주세요. (1차 점수: ${formativeQuiz?.firstAttemptScore ?? 0}/${QUIZ_COUNT}점)`)}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCheckQuiz}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              <span>{checkCount > 0 ? "형성평가 다시 확인하기" : "정답 확인하기"}</span>
            </button>

            {checkCount > 0 && (
              <button
                type="button"
                onClick={handleResetQuizWithNewQuestions}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>새 문항으로 다시 풀기</span>
              </button>
            )}
          </div>

          {submitError && (
            <span className="text-xs sm:text-sm text-red-600 font-medium">
              {submitError}
            </span>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onPrev}
            className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>이전 단계</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting || !isQuizPassed}
            onClick={handleSubmitClick}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {!isQuizPassed
                ? `형성평가 ${QUIZ_COUNT}문항 통과 후 제출 가능`
                : isSubmitted
                ? "수정 내용 다시 제출하기"
                : "최종 제출 및 클래스룸 전송"}
            </span>
          </button>
        </div>
      </section>
    </main>
  );
}
