import { useState } from "react";
import { PeerReview, StudentProfile, Submission } from "../types";
import { PEER_PRAISE_CHIPS } from "../data/curriculumData";
import { ArrowLeft, CheckCircle2, MessageSquarePlus, RefreshCw, Search, Star, X } from "lucide-react";

interface Step4PeerGalleryProps {
  currentStudent: StudentProfile;
  submissions: Submission[];
  peerReviews: PeerReview[];
  isSyncing?: boolean;
  onRefreshSync: () => Promise<void>;
  onPrev: () => void;
  onSubmitPeerReview: (review: PeerReview) => Promise<void>;
}

export default function Step4PeerGallery({
  currentStudent,
  submissions,
  peerReviews,
  isSyncing,
  onRefreshSync,
  onPrev,
  onSubmitPeerReview,
}: Step4PeerGalleryProps) {
  const [classFilter, setClassFilter] = useState<number | "all">(currentStudent.classNum);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);

  // Peer review form state
  const [tpoFitRating, setTpoFitRating] = useState(5);
  const [designRating, setDesignRating] = useState(5);
  const [visualRating, setVisualRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmittedMsg, setReviewSubmittedMsg] = useState("");

  const filteredSubmissions = submissions.filter((sub) => {
    const matchClass = classFilter === "all" || sub.student.classNum === classFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      sub.student.name.toLowerCase().includes(q) ||
      sub.tpoPlan.place.toLowerCase().includes(q) ||
      sub.tpoPlan.purpose.toLowerCase().includes(q);
    return matchClass && matchQuery;
  });

  const openModal = (sub: Submission) => {
    setSelectedSub(sub);
    setTpoFitRating(5);
    setDesignRating(5);
    setVisualRating(5);
    setComment("");
    setReviewSubmittedMsg("");
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub || !comment.trim()) return;

    const newReview: PeerReview = {
      id: `pr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      submissionId: selectedSub.id,
      targetClassNum: selectedSub.student.classNum,
      targetStudentName: selectedSub.student.name,
      reviewerClassNum: currentStudent.classNum,
      reviewerStudentNum: currentStudent.studentNum,
      reviewerName: currentStudent.name,
      tpoFitRating,
      designElementRating: designRating,
      visualQualityRating: visualRating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };

    await onSubmitPeerReview(newReview);
    setComment("");
    setReviewSubmittedMsg("동료평가가 등록되었습니다.");
  };

  const renderRatingButtons = (
    label: string,
    value: number,
    onChange: (n: number) => void
  ) => (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-xs sm:text-sm font-medium text-slate-800">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              n <= value
                ? "bg-amber-50 text-amber-500 border border-amber-300"
                : "bg-slate-50 text-slate-300 border border-slate-200"
            }`}
            aria-label={`${label} ${n}점`}
          >
            <Star className={`w-4 h-4 ${n <= value ? "fill-amber-400" : ""}`} />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-medium text-blue-700">Step 4 · 동료평가 영역</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            우리 반 코디북 갤러리 & 동료평가
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            친구 작품을 눌러 선정 이유를 확인하고 별점과 응원을 남겨주세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPrev}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>이전 단계</span>
          </button>

          <button
            type="button"
            disabled={isSyncing}
            onClick={() => onRefreshSync()}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs sm:text-sm font-semibold text-blue-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>{isSyncing ? "친구 작품 불러오는 중..." : "친구 작품 새로고침"}</span>
          </button>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              placeholder="친구 이름 또는 장소 검색"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-[42px] pl-9 pr-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) =>
              setClassFilter(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            className="min-h-[42px] px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value={currentStudent.classNum}>우리 반 ({currentStudent.classNum}반)</option>
            <option value="all">전체 반 보기</option>
            {[1, 2, 3, 4, 5, 6, 7].map((c) => (
              <option key={c} value={c}>
                {c}반
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredSubmissions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          아직 이 반에 제출된 코디북이 없습니다. Step 3에서 먼저 제출하거나 전체 반 보기를 선택해 보세요.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredSubmissions.map((sub) => {
            const reviews = peerReviews.filter((r) => r.submissionId === sub.id);
            const isMine =
              sub.student.classNum === currentStudent.classNum &&
              sub.student.studentNum === currentStudent.studentNum &&
              sub.student.name === currentStudent.name;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => openModal(sub)}
                className="bg-white border border-slate-200 hover:border-blue-400 rounded-xl overflow-hidden text-left transition-colors flex flex-col cursor-pointer"
              >
                <div className="aspect-[4/4.3] w-full bg-slate-50 border-b border-slate-100 flex items-center justify-center p-3">
                  {sub.visualImageDataUrl ? (
                    <img
                      src={sub.visualImageDataUrl}
                      alt={`${sub.student.name} 학생 코디북`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-xs text-slate-400">코디 이미지 없음</div>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      1학년 {sub.student.classNum}반 · {sub.student.studentNum}번
                      {isMine ? " · 내 작품" : ""}
                    </div>
                    <h2 className="text-base font-bold text-slate-900 mt-0.5">
                      {sub.student.name}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {sub.tpoPlan.selectedTags[0] || sub.tpoPlan.place || "TPO 코디 기획"}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 tabular-nums">
                      동료평가 {reviews.length}건
                    </span>
                    <span className="font-semibold text-blue-600 inline-flex items-center gap-1">
                      <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>자세히·평가하기</span>
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Peer Evaluation Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto studio-scroll">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <div className="text-xs text-slate-500 tabular-nums">
                  1학년 {selectedSub.student.classNum}반 · {selectedSub.student.studentNum}번
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  {selectedSub.student.name} 학생의 코디북
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSub(null)}
                className="w-10 h-10 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left: Lookbook Image & Details */}
              <div className="md:col-span-6 space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-center">
                  {selectedSub.visualImageDataUrl ? (
                    <img
                      src={selectedSub.visualImageDataUrl}
                      alt={`${selectedSub.student.name} 코디북`}
                      referrerPolicy="no-referrer"
                      className="max-h-[380px] w-auto object-contain rounded-lg bg-white"
                    />
                  ) : (
                    <div className="py-16 text-xs text-slate-400">이미지 없음</div>
                  )}
                </div>

                <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-xs text-slate-700">
                  <div className="font-bold text-slate-900">TPO · 얼굴형 · 디자인 요소 요약</div>
                  <div><span className="font-semibold">상황:</span> {selectedSub.tpoPlan.time} · {selectedSub.tpoPlan.place}</div>
                  <div><span className="font-semibold">목적:</span> {selectedSub.tpoPlan.purpose}</div>
                  {selectedSub.tpoPlan.faceShape && (
                    <div><span className="font-semibold">얼굴형:</span> {selectedSub.tpoPlan.faceShape}</div>
                  )}
                  <div>
                    <span className="font-semibold">디자인 요소:</span>{" "}
                    {[
                      ...selectedSub.tpoPlan.designElements.line,
                      ...selectedSub.tpoPlan.designElements.color,
                      ...selectedSub.tpoPlan.designElements.pattern,
                      ...selectedSub.tpoPlan.designElements.texture,
                      ...(selectedSub.tpoPlan.designElements.neckline || []),
                    ].join(", ") || "미입력"}
                  </div>
                </div>
              </div>

              {/* Right: Essay & Peer Review Form */}
              <div className="md:col-span-6 space-y-5">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">친구의 개념 설명 및 선정 이유</h3>
                  {selectedSub.essayParts ? (
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                        <div className="text-xs font-bold text-amber-900 mb-1">Q1. 개념 원리 인출</div>
                        <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                          {selectedSub.essayParts.q1ConceptRecall || "(미작성)"}
                        </p>
                      </div>
                      {selectedSub.essayParts.qNecklineFaceMatch && (
                        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                          <div className="text-xs font-bold text-amber-900 mb-1">Q2. 얼굴형과 네크라인</div>
                          <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                            {selectedSub.essayParts.qNecklineFaceMatch}
                          </p>
                        </div>
                      )}
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                        <div className="text-xs font-bold text-amber-900 mb-1">역질문 추론</div>
                        <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                          {selectedSub.essayParts.q2Counterfactual || "(미작성)"}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-xs font-bold text-slate-700 mb-1">최종 통합 서술</div>
                        <p className="text-slate-800 leading-relaxed whitespace-pre-line">
                          {selectedSub.essayParts.q3IntegratedEssay || "(미작성)"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                      {selectedSub.essay || "(서술 내용이 없습니다.)"}
                    </div>
                  )}
                </div>

                {/* Peer Evaluation Form */}
                <form onSubmit={handleSaveReview} className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">동료평가 작성하기</h3>
                  <div className="divide-y divide-slate-100">
                    {renderRatingButtons("① TPO 적합성 (상황·목적)", tpoFitRating, setTpoFitRating)}
                    {renderRatingButtons("② 디자인 요소·체형 연결", designRating, setDesignRating)}
                    {renderRatingButtons("③ 시각화 깔끔함·정성", visualRating, setVisualRating)}
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="text-xs font-semibold text-slate-700">
                      긍정적 피드백 한 줄 (추천 문구 누르기 또는 직접 입력)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PEER_PRAISE_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => setComment(chip)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-[11px] text-slate-700 text-left cursor-pointer transition-colors"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                    <textarea
                      required
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="친구의 코디에서 배울 점이나 칭찬하고 싶은 부분을 구체적으로 적어주세요."
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  {reviewSubmittedMsg && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>{reviewSubmittedMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    동료평가 제출하기
                  </button>
                </form>

                {/* Existing Peer Reviews */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-700">
                    등록된 동료평가 ({peerReviews.filter((r) => r.submissionId === selectedSub.id).length}건)
                  </h3>
                  <div className="space-y-2 max-h-44 overflow-y-auto studio-scroll">
                    {peerReviews
                      .filter((r) => r.submissionId === selectedSub.id)
                      .map((r) => (
                        <div key={r.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                          <div className="flex items-center justify-between text-slate-500">
                            <span className="font-semibold text-slate-800">
                              {r.reviewerClassNum}반 {r.reviewerName}
                            </span>
                            <span className="tabular-nums">
                              TPO {r.tpoFitRating} · 디자인 {r.designElementRating} · 시각화 {r.visualQualityRating}
                            </span>
                          </div>
                          <p className="text-slate-700">{r.comment}</p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
