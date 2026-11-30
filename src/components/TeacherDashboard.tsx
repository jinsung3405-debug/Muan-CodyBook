import { useState } from "react";
import {
  AiEvaluation,
  GasSettings,
  GradeSpecialStatus,
  PeerReview,
  Submission,
  TeacherGrade,
} from "../types";
import { FORMATIVE_QUIZ_BANKS, getClassRoster } from "../data/curriculumData";
import { exportSubmissionsToCsv } from "../utils/storage";
import { isValidGasUrl, TeacherGradeDeliveryOptions } from "../utils/gasClient";
import {
  Bot,
  CheckCircle2,
  CircleAlert,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  RefreshCw,
  Settings,
  Sparkles,
  UserX,
  X,
} from "lucide-react";

interface TeacherDashboardProps {
  submissions: Submission[];
  peerReviews: PeerReview[];
  gasSettings: GasSettings;
  isSyncing?: boolean;
  onRefreshSync: () => Promise<void>;
  onSaveAiEvaluation: (submissionId: string, evaluation: AiEvaluation) => void;
  onConfirmGrade: (
    submissionId: string,
    grade: TeacherGrade,
    studentEmail?: string,
    options?: TeacherGradeDeliveryOptions
  ) => Promise<void>;
  onOpenSettings: () => void;
  onBackToStudent: () => void;
}

export default function TeacherDashboard({
  submissions,
  peerReviews,
  gasSettings,
  isSyncing,
  onRefreshSync,
  onSaveAiEvaluation,
  onConfirmGrade,
  onOpenSettings,
  onBackToStudent,
}: TeacherDashboardProps) {
  const [classFilter, setClassFilter] = useState<number | "all">(1);
  const [inspectingId, setInspectingId] = useState<string | null>(null);

  // Teacher AI Analysis State
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [batchAnalyzing, setBatchAnalyzing] = useState(false);
  const [aiError, setAiError] = useState("");

  // Grading modal form state
  const [tpoScore, setTpoScore] = useState<40 | 30 | 20 | 10 | 0>(40);
  const [logicScore, setLogicScore] = useState<30 | 20 | 10 | 0>(30);
  const [visualScore, setVisualScore] = useState<30 | 20 | 10 | 0>(30);
  const [specialStatus, setSpecialStatus] = useState<GradeSpecialStatus>("normal");
  const [teacherComment, setTeacherComment] = useState("");
  const [studentEmailInput, setStudentEmailInput] = useState("");
  const [syncClassroomOpt, setSyncClassroomOpt] = useState(true);
  const [createDocOpt, setCreateDocOpt] = useState(true);
  const [sendEmailOpt, setSendEmailOpt] = useState(true);
  const [copiedReport, setCopiedReport] = useState(false);
  const [savingGrade, setSavingGrade] = useState(false);

  const filteredSubs =
    classFilter === "all"
      ? submissions
      : submissions.filter((s) => s.student.classNum === classFilter);

  const sortedSubs = filteredSubs
    .slice()
    .sort((a, b) => a.student.classNum - b.student.classNum || a.student.studentNum - b.student.studentNum);

  const rosterForClass = classFilter === "all" ? [] : getClassRoster(classFilter);
  const unsubmittedRoster =
    classFilter === "all"
      ? []
      : rosterForClass.filter(
          (r) =>
            !filteredSubs.some(
              (s) => s.student.studentNum === r.studentNum && s.student.name === r.name
            )
        );

  const confirmedCount = filteredSubs.filter((s) => s.teacherGrade?.confirmed).length;
  const unanalyzedSubs = filteredSubs.filter((s) => !s.aiEvaluation);
  const inspectingSub = submissions.find((s) => s.id === inspectingId) ?? null;

  const getDesignNoteStats = (sub: Submission) => {
    const specs: Array<{ key: "line" | "color" | "pattern" | "texture" | "neckline"; label: string }> = [
      { key: "line", label: "선" },
      { key: "color", label: "색" },
      { key: "pattern", label: "무늬" },
      { key: "texture", label: "재질" },
      { key: "neckline", label: "네크라인" },
    ];
    const notes = sub.tpoPlan.designElements?.notes || {};
    const missingLabels = specs
      .filter((s) => !(notes[s.key] || "").trim())
      .map((s) => s.label);
    return {
      filledCount: specs.length - missingLabels.length,
      totalCount: specs.length,
      missingLabels,
    };
  };

  const openGradingModal = (sub: Submission) => {
    setInspectingId(sub.id);
    setAiError("");
    const existing = sub.teacherGrade;
    const ai = sub.aiEvaluation?.teacherRecommendation;
    setTpoScore(existing?.tpoScore ?? ai?.tpoScore ?? 30);
    setLogicScore(existing?.logicScore ?? ai?.logicScore ?? 20);
    setVisualScore(existing?.visualScore ?? ai?.visualScore ?? 20);
    setSpecialStatus(existing?.specialStatus ?? "normal");
    setTeacherComment(existing?.teacherComment ?? ai?.suggestedTeacherComment ?? "");
    setStudentEmailInput(
      existing?.emailRecipient || existing?.studentEmail || sub.student.email || ""
    );
    setCopiedReport(false);
  };

  const runAiAnalysisForSubmission = async (sub: Submission): Promise<AiEvaluation | null> => {
    setAnalyzingId(sub.id);
    setAiError("");
    try {
      const res = await fetch("/api/ai-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student: sub.student,
          tpoPlan: sub.tpoPlan,
          visualMode: sub.visualMode,
          visualImageDataUrl: sub.visualImageDataUrl,
          essayParts: sub.essayParts,
          essay: sub.essay,
          formativeQuiz: sub.formativeQuiz,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data?.error || "AI 분석 요청 중 오류가 발생했습니다.");
        return null;
      }
      const evaluation: AiEvaluation = {
        ...data,
        checkedAt: new Date().toISOString(),
      };
      onSaveAiEvaluation(sub.id, evaluation);
      if (inspectingId === sub.id) {
        setSpecialStatus("normal");
        setTpoScore(evaluation.teacherRecommendation.tpoScore);
        setLogicScore(evaluation.teacherRecommendation.logicScore);
        setVisualScore(evaluation.teacherRecommendation.visualScore);
        if (!teacherComment.trim()) {
          setTeacherComment(evaluation.teacherRecommendation.suggestedTeacherComment);
        }
      }
      return evaluation;
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "서버 통신 오류가 발생했습니다.");
      return null;
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleBatchAiAnalysis = async () => {
    if (unanalyzedSubs.length === 0 || batchAnalyzing) return;
    setBatchAnalyzing(true);
    setAiError("");
    for (const sub of unanalyzedSubs) {
      const ok = await runAiAnalysisForSubmission(sub);
      if (!ok) break;
    }
    setBatchAnalyzing(false);
  };

  const currentTotalScore =
    specialStatus === "blank_non_participation"
      ? 10
      : specialStatus === "absent_regulation" || specialStatus === "infectious_leave"
      ? 0
      : tpoScore + logicScore + visualScore;

  const currentWeightedScore = Number((currentTotalScore * 0.4).toFixed(1));

  const applyPreset = (
    status: GradeSpecialStatus,
    tpo: 40 | 30 | 20 | 10 | 0,
    logic: 30 | 20 | 10 | 0,
    visual: 30 | 20 | 10 | 0,
    note?: string
  ) => {
    setSpecialStatus(status);
    setTpoScore(tpo);
    setLogicScore(logic);
    setVisualScore(visual);
    if (note !== undefined) {
      setTeacherComment(note);
    }
  };

  const handleCopyReportText = async () => {
    if (!inspectingSub) return;
    const text = [
      `[나만의 코디북 만들기 채점 결과표]`,
      `학생: 1학년 ${inspectingSub.student.classNum}반 ${inspectingSub.student.studentNum}번 ${inspectingSub.student.name}`,
      `1) TPO 적용: ${tpoScore} / 40점`,
      `2) 선정 이유 및 논리성: ${logicScore} / 30점`,
      `3) 시각화 및 완성도: ${visualScore} / 30점`,
      `최종 총점: ${currentTotalScore} / 100점 (학기 반영 40%: ${currentWeightedScore} / 40점)`,
      `교사 총평: ${teacherComment.trim() || "수행평가에 성실히 참여하였습니다."}`,
      inspectingSub.teacherGrade?.reportDocUrl
        ? `구글 문서 리포트: ${inspectingSub.teacherGrade.reportDocUrl}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    await navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectingSub) return;
    setSavingGrade(true);
    try {
      await onConfirmGrade(
        inspectingSub.id,
        {
          tpoScore,
          logicScore,
          visualScore,
          totalScore: currentTotalScore,
          weightedScore: currentWeightedScore,
          specialStatus,
          teacherComment: teacherComment.trim(),
          confirmed: true,
          confirmedAt: new Date().toISOString(),
        },
        studentEmailInput.trim() || undefined,
        {
          syncClassroom: syncClassroomOpt,
          createDoc: createDocOpt,
          sendEmail: sendEmailOpt,
        }
      );
      setInspectingId(null);
    } finally {
      setSavingGrade(false);
    }
  };

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-blue-700">
            교사용 수업 운영 · AI 사전 채점 및 루브릭 확정 ·{" "}
            {isValidGasUrl(gasSettings.webAppUrl) ? "Google Sheets/Classroom 연동 활성" : "로컬 스토리지 데모 모드"}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            수행평가 제출 현황 및 교사 채점
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={classFilter}
            onChange={(e) =>
              setClassFilter(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            className="min-h-[42px] px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800"
          >
            <option value="all">전체 반 ({submissions.length}건)</option>
            {[1, 2, 3, 4, 5, 6, 7].map((c) => (
              <option key={c} value={c}>
                1학년 {c}반
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={isSyncing}
            onClick={() => onRefreshSync()}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>{isSyncing ? "동기화 중..." : "시트·패드 새로고침"}</span>
          </button>

          <button
            type="button"
            disabled={unanalyzedSubs.length === 0 || batchAnalyzing}
            onClick={handleBatchAiAnalysis}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            {batchAnalyzing ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {batchAnalyzing
                ? "AI 일괄 분석 중..."
                : `미분석 작품 AI 사전 점검 (${unanalyzedSubs.length}건)`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => exportSubmissionsToCsv(submissions, peerReviews, classFilter)}
            className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>엑셀/CSV</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[42px] px-4 py-2 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs sm:text-sm font-semibold text-blue-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
            <span>연동 설정</span>
          </button>

          <button
            type="button"
            onClick={onBackToStudent}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            학생 화면으로
          </button>
        </div>
      </div>

      {aiError && !inspectingSub && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
          {aiError}
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">제출 완료</div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1">
            {filteredSubs.length}명
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">미제출 학생 {classFilter !== "all" ? `(${classFilter}반 기준)` : ""}</div>
          <div className="font-mono-tabular text-2xl font-bold text-amber-700 mt-1">
            {classFilter === "all" ? "-" : `${unsubmittedRoster.length}명`}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">교사 최종 점수 확정</div>
          <div className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">
            {confirmedCount} / {filteredSubs.length}명
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">누적 동료평가</div>
          <div className="font-mono-tabular text-2xl font-bold text-blue-700 mt-1">
            {peerReviews.length}건
          </div>
        </div>
      </div>

      {/* Unsubmitted Student Strip */}
      {classFilter !== "all" && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <UserX className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>1학년 {classFilter}반 미제출자 명단 (예시 명렬 1~15번 기준)</span>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              미제출 {unsubmittedRoster.length}명
            </span>
          </div>

          {unsubmittedRoster.length === 0 ? (
            <p className="text-xs text-emerald-700 font-medium">
              해당 반 모든 학생이 제출을 완료했습니다.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {unsubmittedRoster.map((st) => (
                <span
                  key={`${st.classNum}-${st.studentNum}`}
                  className="px-2.5 py-1 rounded-md bg-slate-100 text-xs text-slate-700 tabular-nums"
                >
                  {st.studentNum}번 {st.name}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Submissions Grading Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            제출 학생 포트폴리오 및 교사용 AI 사전 채점 추천
          </h2>
          <span className="text-xs text-slate-500">
            학생 행을 클릭하면 Q1~Q3 개념 이해도 확인, AI 사전 점검, 최종 점수 확정을 진행할 수 있습니다.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">학반·번호</th>
                <th className="py-3 px-4">이름</th>
                <th className="py-3 px-4">코디</th>
                <th className="py-3 px-4">TPO 주제</th>
                <th className="py-3 px-4">특징·퀴즈</th>
                <th className="py-3 px-4">교사용 AI 추천 (TPO/논리/시각)</th>
                <th className="py-3 px-4">동료평가</th>
                <th className="py-3 px-4">교사 확정 점수</th>
                <th className="py-3 px-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedSubs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-slate-500">
                    선택한 반에 제출된 포트폴리오가 없습니다.
                  </td>
                </tr>
              ) : (
                sortedSubs.map((sub) => {
                  const ai = sub.aiEvaluation?.teacherRecommendation;
                  const aiTotal = ai ? ai.tpoScore + ai.logicScore + ai.visualScore : null;
                  const reviews = peerReviews.filter((r) => r.submissionId === sub.id);
                  const peerAvg =
                    reviews.length > 0
                      ? (
                          reviews.reduce(
                            (acc, r) =>
                              acc + (r.tpoFitRating + r.designElementRating + r.visualQualityRating) / 3,
                            0
                          ) / reviews.length
                        ).toFixed(1)
                      : null;

                  const noteStats = getDesignNoteStats(sub);
                  const quiz = sub.formativeQuiz;
                  return (
                    <tr
                      key={sub.id}
                      onClick={() => openGradingModal(sub)}
                      className="hover:bg-slate-50/90 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                        {sub.student.classNum}반 {sub.student.studentNum}번
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {sub.student.name}
                      </td>
                      <td className="py-3 px-4">
                        {sub.visualImageDataUrl ? (
                          <img
                            src={sub.visualImageDataUrl}
                            alt={`${sub.student.name} 코디`}
                            referrerPolicy="no-referrer"
                            className="w-12 h-14 object-contain rounded border border-slate-200 bg-white"
                          />
                        ) : (
                          <span className="text-xs text-slate-400">없음</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 max-w-[180px] truncate">
                        {sub.tpoPlan.selectedTags[0] || sub.tpoPlan.place || "미입력"}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-xs whitespace-nowrap">
                        <div className={noteStats.filledCount === noteStats.totalCount ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                          특징 {noteStats.filledCount}/{noteStats.totalCount}{noteStats.filledCount < noteStats.totalCount ? " (감점)" : ""}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {quiz
                            ? `퀴즈 1차 ${quiz.firstAttemptScore}/${FORMATIVE_QUIZ_BANKS.length}${quiz.firstAttemptScore < FORMATIVE_QUIZ_BANKS.length ? " (오답)" : ""}`
                            : "퀴즈 기록 없음"}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-xs">
                        {ai ? (
                          <div>
                            <span className="font-bold text-blue-700">{aiTotal}점</span>
                            <span className="text-slate-500 ml-1.5">
                              ({ai.tpoScore}/{ai.logicScore}/{ai.visualScore})
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={analyzingId === sub.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              runAiAnalysisForSubmission(sub);
                            }}
                            className="px-2.5 py-1 rounded-md border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            {analyzingId === sub.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Sparkles className="w-3 h-3" />
                            )}
                            <span>{analyzingId === sub.id ? "분석 중" : "AI 분석"}</span>
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-xs text-slate-600">
                        {reviews.length > 0 ? `${reviews.length}건 (★${peerAvg})` : "0건"}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-xs">
                        {sub.teacherGrade?.confirmed ? (
                          <div className="space-y-0.5">
                            <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              {sub.teacherGrade.specialStatus === "absent_regulation"
                                ? "미응시(규정)"
                                : sub.teacherGrade.specialStatus === "infectious_leave"
                                ? "결시(규정)"
                                : `${sub.teacherGrade.totalScore}점 확정`}
                            </span>
                            {sub.teacherGrade.specialStatus !== "absent_regulation" &&
                              sub.teacherGrade.specialStatus !== "infectious_leave" && (
                                <div className="text-[11px] text-slate-500">
                                  반영 {(sub.teacherGrade.weightedScore ?? Number((sub.teacherGrade.totalScore * 0.4).toFixed(1)))}점/40
                                </div>
                              )}
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              {sub.teacherGrade.classroomSynced && (
                                <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
                                  클래스룸
                                </span>
                              )}
                              {sub.teacherGrade.emailSent && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                                  메일발송
                                </span>
                              )}
                              {sub.teacherGrade.reportDocUrl && (
                                <a
                                  href={sub.teacherGrade.reportDocUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 hover:text-blue-700 font-semibold inline-flex items-center gap-0.5"
                                >
                                  <span>문서</span>
                                  <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">검토 대기</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openGradingModal(sub);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          상세·채점
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Student Grading Detail Modal */}
      {inspectingSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-6xl w-full max-h-[92vh] overflow-y-auto studio-scroll">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-blue-600" aria-hidden="true" />
                <div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    1학년 {inspectingSub.student.classNum}반 {inspectingSub.student.studentNum}번 · 제출:{" "}
                    {new Date(inspectingSub.submittedAt).toLocaleString("ko-KR")}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {inspectingSub.student.name} 학생 수행평가 채점 및 AI 분석
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingId(null)}
                className="w-10 h-10 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Visual, TPO, Q1/Q2/Q3, Teacher AI Pre-Grading Engine */}
              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-center">
                    {inspectingSub.visualImageDataUrl ? (
                      <img
                        src={inspectingSub.visualImageDataUrl}
                        alt="학생 코디 이미지"
                        referrerPolicy="no-referrer"
                        className="max-h-[250px] w-auto object-contain rounded bg-white"
                      />
                    ) : (
                      <div className="text-xs text-slate-400 py-12">시각 자료 없음</div>
                    )}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2 text-slate-700">
                    <div className="font-bold text-slate-900">Step 1 기획 요약</div>
                    <div><span className="font-semibold">시간:</span> {inspectingSub.tpoPlan.time || "-"}</div>
                    <div><span className="font-semibold">장소:</span> {inspectingSub.tpoPlan.place || "-"}</div>
                    <div><span className="font-semibold">목적:</span> {inspectingSub.tpoPlan.purpose || "-"}</div>
                    <div>
                      <span className="font-semibold">얼굴형:</span>{" "}
                      {inspectingSub.tpoPlan.faceShape || "미선택"}
                    </div>
                    <div>
                      <span className="font-semibold">체형:</span>{" "}
                      {[...inspectingSub.tpoPlan.bodyTraits, inspectingSub.tpoPlan.customBodyNote]
                        .filter(Boolean)
                        .join(", ") || "-"}
                    </div>
                    <div>
                      <span className="font-semibold">디자인:</span>{" "}
                      {[
                        ...inspectingSub.tpoPlan.designElements.line,
                        ...inspectingSub.tpoPlan.designElements.color,
                        ...inspectingSub.tpoPlan.designElements.pattern,
                        ...inspectingSub.tpoPlan.designElements.texture,
                        ...(inspectingSub.tpoPlan.designElements.neckline || []),
                      ].join(", ") || "-"}
                    </div>
                    <div className="pt-1.5 border-t border-slate-200 space-y-0.5 text-[11px]">
                      <div className="font-semibold text-slate-800">5요소 특징 서술 메모</div>
                      <div>· 선: {inspectingSub.tpoPlan.designElements.notes?.line || "미작성"}</div>
                      <div>· 색: {inspectingSub.tpoPlan.designElements.notes?.color || "미작성"}</div>
                      <div>· 무늬: {inspectingSub.tpoPlan.designElements.notes?.pattern || "미작성"}</div>
                      <div>· 재질: {inspectingSub.tpoPlan.designElements.notes?.texture || "미작성"}</div>
                      <div>· 네크라인: {inspectingSub.tpoPlan.designElements.notes?.neckline || "미작성"}</div>
                    </div>
                  </div>
                </div>

                {/* Deduction Check Summary: Design Notes & Formative Quiz */}
                {(() => {
                  const noteStats = getDesignNoteStats(inspectingSub);
                  const quiz = inspectingSub.formativeQuiz;
                  const quizTotal = FORMATIVE_QUIZ_BANKS.length;
                  const hasDeductionFlag =
                    noteStats.missingLabels.length > 0 || (quiz && quiz.firstAttemptScore < quizTotal);
                  return (
                    <div
                      className={`rounded-xl border p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs ${
                        hasDeductionFlag
                          ? "bg-amber-50/70 border-amber-300"
                          : "bg-emerald-50/50 border-emerald-200"
                      }`}
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          디자인 5요소 특징 ({noteStats.filledCount}/{noteStats.totalCount})
                        </div>
                        <div className={noteStats.missingLabels.length > 0 ? "text-amber-800 font-semibold mt-0.5" : "text-emerald-700 mt-0.5"}>
                          {noteStats.missingLabels.length > 0
                            ? `미작성: ${noteStats.missingLabels.join(", ")} (감점 대상)`
                            : "선·색·무늬·재질·네크라인 특징 모두 작성"}
                        </div>
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">
                          마무리 형성평가 1차 기록
                        </div>
                        {quiz ? (
                          <div className={quiz.firstAttemptScore < quizTotal ? "text-amber-800 font-semibold mt-0.5" : "text-emerald-700 mt-0.5"}>
                            1차 {quiz.firstAttemptScore}/{quizTotal}점
                            {quiz.firstAttemptWrongTopics.length > 0
                              ? ` · 오답: ${quiz.firstAttemptWrongTopics.join(", ")} (감점 참고)`
                              : " · 전 문항 통과"}
                          </div>
                        ) : (
                          <div className="text-slate-500 mt-0.5">형성평가 기록 없음</div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Q1, Neckline, Q2, Q3 Student Answers */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    Step 3 개념 이해도(Q1·네크라인·역질문) 및 통합 서술
                  </h3>
                  {inspectingSub.essayParts ? (
                    <div className="space-y-2.5 text-xs sm:text-sm">
                      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                        <div className="text-xs font-bold text-amber-900 mb-1">
                          Q1. [개념 원리 인출] 디자인 요소의 착시 효과·기능적 특징
                        </div>
                        <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                          {inspectingSub.essayParts.q1ConceptRecall || "(미작성)"}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                        <div className="text-xs font-bold text-amber-900 mb-1">
                          Q2. [얼굴형과 네크라인] 내 얼굴형에 맞는·피해야 할 네크라인 이유
                        </div>
                        <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                          {inspectingSub.essayParts.qNecklineFaceMatch || "(미작성)"}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                        <div className="text-xs font-bold text-amber-900 mb-1">
                          Q3. [역질문 추론] 반대 요소 선택 시 예상 문제점
                        </div>
                        <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                          {inspectingSub.essayParts.q2Counterfactual || "(미작성)"}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs font-bold text-slate-700 mb-1">
                          Q4. 코디 선정 이유 최종 통합 서술
                        </div>
                        <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                          {inspectingSub.essayParts.q3IntegratedEssay || "(미작성)"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                      {inspectingSub.essay || "(서술 내용 없음)"}
                    </div>
                  )}
                </div>

                {/* Teacher-only Gemini AI Pre-Check Panel */}
                <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-blue-900">
                      <Bot className="w-4 h-4 text-blue-700" aria-hidden="true" />
                      <span>교사용 Gemini AI 루브릭 사전 점검</span>
                    </div>
                    <button
                      type="button"
                      disabled={analyzingId === inspectingSub.id}
                      onClick={() => runAiAnalysisForSubmission(inspectingSub)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {analyzingId === inspectingSub.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {analyzingId === inspectingSub.id
                          ? "AI 분석 중..."
                          : inspectingSub.aiEvaluation
                          ? "AI 다시 분석"
                          : "AI 사전 점검 실행"}
                      </span>
                    </button>
                  </div>

                  {aiError && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                      {aiError}
                    </div>
                  )}

                  {inspectingSub.aiEvaluation ? (
                    <div className="space-y-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-blue-100 rounded-lg px-3 py-2">
                        <span className="font-semibold text-slate-700">
                          AI 추천 점수:{" "}
                          <strong className="font-mono-tabular text-blue-700">
                            {inspectingSub.aiEvaluation.teacherRecommendation.tpoScore +
                              inspectingSub.aiEvaluation.teacherRecommendation.logicScore +
                              inspectingSub.aiEvaluation.teacherRecommendation.visualScore}
                            점
                          </strong>{" "}
                          (TPO {inspectingSub.aiEvaluation.teacherRecommendation.tpoScore} / 논리{" "}
                          {inspectingSub.aiEvaluation.teacherRecommendation.logicScore} / 시각{" "}
                          {inspectingSub.aiEvaluation.teacherRecommendation.visualScore})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const rec = inspectingSub.aiEvaluation!.teacherRecommendation;
                            applyPreset(
                              "normal",
                              rec.tpoScore,
                              rec.logicScore,
                              rec.visualScore,
                              rec.suggestedTeacherComment
                            );
                          }}
                          className="text-blue-700 hover:text-blue-800 font-bold underline cursor-pointer"
                        >
                          추천 점수·총평 채점칸에 적용
                        </button>
                      </div>

                      <div className="bg-white border border-blue-100 rounded-lg p-3 space-y-1">
                        <div className="font-bold text-slate-900">Q1·Q2 개념 이해도 분석</div>
                        <p className="text-slate-700 leading-relaxed">
                          {inspectingSub.aiEvaluation.teacherRecommendation.conceptUnderstandingSummary}
                        </p>
                      </div>

                      <div className="bg-white border border-blue-100 rounded-lg p-3 space-y-1">
                        <div className="font-bold text-slate-900">루브릭 채점 근거</div>
                        <p className="text-slate-700 leading-relaxed">
                          {inspectingSub.aiEvaluation.teacherRecommendation.rationale}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { label: "TPO 고려", st: inspectingSub.aiEvaluation.checklist.tpoStatus, cm: inspectingSub.aiEvaluation.checklist.tpoComment },
                          { label: "디자인·Q1", st: inspectingSub.aiEvaluation.checklist.designStatus, cm: inspectingSub.aiEvaluation.checklist.designComment },
                          { label: "체형·건강", st: inspectingSub.aiEvaluation.checklist.bodyStatus, cm: inspectingSub.aiEvaluation.checklist.bodyComment },
                          { label: "시각화", st: inspectingSub.aiEvaluation.checklist.visualStatus, cm: inspectingSub.aiEvaluation.checklist.visualComment },
                        ].map((row) => {
                          const ok = row.st.includes("충족");
                          return (
                            <div key={row.label} className="bg-white border border-slate-200 rounded-lg p-2.5">
                              <div className="flex items-center justify-between font-bold mb-0.5">
                                <span className="text-slate-800">{row.label}</span>
                                <span className={ok ? "text-emerald-700 inline-flex items-center gap-0.5" : "text-amber-700 inline-flex items-center gap-0.5"}>
                                  {ok ? <CheckCircle2 className="w-3 h-3" /> : <CircleAlert className="w-3 h-3" />}
                                  {row.st}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600">{row.cm}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600">
                      오른쪽 위 <strong>[AI 사전 점검 실행]</strong> 버튼을 누르면 Q1·Q2 개념 인출 정확도, Q3 논리성, 시각 자료를 분석해 루브릭 추천 점수와 총평 초안을 생성합니다.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-slate-700">
                    받은 동료평가 ({peerReviews.filter((r) => r.submissionId === inspectingSub.id).length}건)
                  </h3>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto studio-scroll">
                    {peerReviews
                      .filter((r) => r.submissionId === inspectingSub.id)
                      .map((r) => (
                        <div key={r.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                          <span className="font-semibold text-slate-800">{r.reviewerName}: </span>
                          <span className="text-slate-700">{r.comment}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              {/* Right: Rubric Grading Controls */}
              <form onSubmit={handleSaveGrade} className="lg:col-span-5 border border-slate-200 rounded-xl p-5 space-y-5 bg-slate-50/50 self-start">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">교사 최종 루브릭 채점</h3>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      반영 비율 40% 환산: <strong className="text-slate-800">{currentWeightedScore}점</strong> / 40점
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xl font-bold text-blue-700 whitespace-nowrap">
                    {currentTotalScore} / 100점
                  </span>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyPreset("normal", 10, 10, 10, "")}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                      specialStatus === "normal" && currentTotalScore === 30
                        ? "border-blue-600 bg-blue-50 text-blue-800"
                        : "border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    기본점수 (30점)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        "blank_non_participation",
                        10,
                        0,
                        0,
                        "백지 활동지 제출·자발적 미참여 학생 (10점)"
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                      specialStatus === "blank_non_participation"
                        ? "border-amber-600 bg-amber-100 text-amber-900"
                        : "border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800"
                    }`}
                  >
                    백지·자발적 미참여 (10점)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        "absent_regulation",
                        0,
                        0,
                        0,
                        "학업성적관리규정에 의한 미응시자 처리"
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                      specialStatus === "absent_regulation"
                        ? "border-slate-800 bg-slate-800 text-white"
                        : "border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    미응시자(규정)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        "infectious_leave",
                        0,
                        0,
                        0,
                        "감염병 관련 등교중지 등으로 인한 결시생 규정 처리"
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                      specialStatus === "infectious_leave"
                        ? "border-slate-800 bg-slate-800 text-white"
                        : "border-slate-300 bg-white hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    감염병 등교중지 결시
                  </button>
                </div>

                {/* 1. TPO Application */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    1) TPO 적용 (40점 · TPO/디자인요소/체형보완 3조건)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {([40, 30, 20, 10] as const).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setSpecialStatus("normal");
                          setTpoScore(val);
                        }}
                        className={`min-h-[42px] rounded-lg font-mono-tabular text-sm font-bold cursor-pointer transition-colors ${
                          specialStatus === "normal" && tpoScore === val
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {val}점
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Logic */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    2) 선정 이유 및 논리성 (30점 · Q1·Q2 개념 이해 포함)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {([30, 20, 10] as const).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setSpecialStatus("normal");
                          setLogicScore(val);
                        }}
                        className={`min-h-[42px] rounded-lg font-mono-tabular text-sm font-bold cursor-pointer transition-colors ${
                          specialStatus === "normal" && logicScore === val
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {val}점
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Visual */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    3) 시각화 및 완성도 (30점)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {([30, 20, 10] as const).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setSpecialStatus("normal");
                          setVisualScore(val);
                        }}
                        className={`min-h-[42px] rounded-lg font-mono-tabular text-sm font-bold cursor-pointer transition-colors ${
                          specialStatus === "normal" && visualScore === val
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {val}점
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="teacher-comment" className="block text-xs font-bold text-slate-800 mb-1.5">
                    교사 관찰 및 총평 메모
                  </label>
                  <textarea
                    id="teacher-comment"
                    rows={3}
                    value={teacherComment}
                    onChange={(e) => setTeacherComment(e.target.value)}
                    placeholder="학생 생활기록부/포트폴리오 피드백용 관찰 내용을 기록하세요."
                    className="w-full p-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* Student Email & Automatic Report Delivery Options */}
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
                  <div>
                    <label htmlFor="grading-student-email" className="block text-xs font-bold text-slate-800 mb-1">
                      학생 구글 이메일 <span className="font-normal text-slate-500">(비우면 클래스룸 이름으로 자동 탐색)</span>
                    </label>
                    <input
                      id="grading-student-email"
                      type="email"
                      value={studentEmailInput}
                      onChange={(e) => setStudentEmailInput(e.target.value)}
                      placeholder="예: 10105@school.edu.kr (동명이인 시 직접 입력)"
                      className="w-full min-h-[38px] px-3 rounded-lg border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-700">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={syncClassroomOpt}
                        onChange={(e) => setSyncClassroomOpt(e.target.checked)}
                        className="rounded accent-blue-600 w-4 h-4"
                      />
                      <span>구글 클래스룸 과제 성적(총점) 자동 반영</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={createDocOpt}
                        onChange={(e) => setCreateDocOpt(e.target.checked)}
                        className="rounded accent-blue-600 w-4 h-4"
                      />
                      <span>구글 문서(Docs) 세부 채점표·코디 리포트 생성</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sendEmailOpt}
                        onChange={(e) => setSendEmailOpt(e.target.checked)}
                        className="rounded accent-blue-600 w-4 h-4"
                      />
                      <span>학생 구글 이메일로 채점기준표·결과 자동 발송</span>
                    </label>
                  </div>

                  {inspectingSub.teacherGrade?.confirmed && (
                    <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-600">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>
                          클래스룸:{" "}
                          <strong className={inspectingSub.teacherGrade.classroomSynced ? "text-emerald-700" : "text-slate-700"}>
                            {inspectingSub.teacherGrade.classroomSynced
                              ? "전송 완료"
                              : inspectingSub.teacherGrade.classroomMatchNote || "미반영"}
                          </strong>
                        </span>
                        <span>·</span>
                        <span>
                          메일:{" "}
                          <strong className={inspectingSub.teacherGrade.emailSent ? "text-emerald-700" : "text-slate-700"}>
                            {inspectingSub.teacherGrade.emailSent
                              ? `${inspectingSub.teacherGrade.emailRecipient || "발송 완료"}`
                              : "미발송"}
                          </strong>
                        </span>
                      </div>
                      {inspectingSub.teacherGrade.reportDocUrl && (
                        <a
                          href={inspectingSub.teacherGrade.reportDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-800 font-semibold underline"
                        >
                          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>생성된 구글 문서 결과 리포트 열기</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <button
                    type="submit"
                    disabled={savingGrade}
                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {savingGrade ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {savingGrade
                        ? "채점·리포트 생성 및 발송 중..."
                        : isValidGasUrl(gasSettings.webAppUrl)
                        ? "점수 확정 · 클래스룸/구글문서/메일 발송"
                        : "최종 점수 확정 저장"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyReportText}
                    className="w-full min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copiedReport ? "학생별 채점 결과표 복사됨!" : "채점기준표·총평 텍스트 복사"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
