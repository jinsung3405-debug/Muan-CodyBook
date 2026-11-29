import { useEffect, useRef, useState } from "react";
import { TpoPlan } from "../types";
import { BODY_TRAITS, DESIGN_ELEMENT_GROUPS, TPO_SCENARIOS } from "../data/curriculumData";
import {
  playRouletteTick,
  playRouletteWinChime,
  unlockRouletteAudio,
} from "../utils/soundEffects";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Disc, RotateCw, Volume2, VolumeX } from "lucide-react";

interface Step1TpoPlannerProps {
  tpoPlan: TpoPlan;
  onChange: (next: TpoPlan) => void;
  onBackToLogin: () => void;
  onNext: () => void;
}

export default function Step1TpoPlanner({ tpoPlan, onChange, onBackToLogin, onNext }: Step1TpoPlannerProps) {
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [landedScenario, setLandedScenario] = useState<(typeof TPO_SCENARIOS)[number] | null>(null);
  const spinRafRef = useRef<number | null>(null);
  const soundEnabledRef = useRef<boolean>(true);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (spinRafRef.current !== null) {
        cancelAnimationFrame(spinRafRef.current);
      }
    };
  }, []);

  const applyScenario = (scenario: (typeof TPO_SCENARIOS)[number]) => {
    onChange({
      ...tpoPlan,
      selectedTags: [scenario.tag],
      time: scenario.time,
      place: scenario.place,
      purpose: scenario.purpose,
    });
  };

  const handleSpinWheel = () => {
    if (isSpinning) return;
    if (soundEnabledRef.current) {
      unlockRouletteAudio();
    }

    setIsSpinning(true);
    setLandedScenario(null);

    const count = TPO_SCENARIOS.length;
    const sliceAngle = 360 / count;
    const targetIdx = Math.floor(Math.random() * count);

    const startRotation = wheelRotation;
    const desiredMod = (360 - (targetIdx + 0.5) * sliceAngle + 360) % 360;
    const currentMod = ((startRotation % 360) + 360) % 360;
    const delta = (desiredMod - currentMod + 360) % 360;
    const extraSpins = 360 * 5;
    const totalDelta = extraSpins + delta;
    const durationMs = 3100;
    const startTime = performance.now();

    let lastSliceIndex = Math.floor(startRotation / sliceAngle);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3.6);
      const currentRotation = startRotation + totalDelta * eased;

      setWheelRotation(currentRotation);

      const currentSliceIndex = Math.floor(currentRotation / sliceAngle);
      if (currentSliceIndex !== lastSliceIndex) {
        lastSliceIndex = currentSliceIndex;
        if (soundEnabledRef.current) {
          playRouletteTick(1 - progress * 0.65);
        }
      }

      if (progress < 1) {
        spinRafRef.current = requestAnimationFrame(step);
      } else {
        spinRafRef.current = null;
        const chosen = TPO_SCENARIOS[targetIdx];
        setIsSpinning(false);
        setLandedScenario(chosen);
        applyScenario(chosen);
        if (soundEnabledRef.current) {
          playRouletteWinChime();
        }
      }
    };

    spinRafRef.current = requestAnimationFrame(step);
  };

  const toggleBodyTrait = (trait: string) => {
    const exists = tpoPlan.bodyTraits.includes(trait);
    onChange({
      ...tpoPlan,
      bodyTraits: exists
        ? tpoPlan.bodyTraits.filter((t) => t !== trait)
        : [...tpoPlan.bodyTraits, trait],
    });
  };

  const toggleDesignElement = (groupKey: "line" | "color" | "pattern" | "texture", value: string) => {
    const current = tpoPlan.designElements[groupKey];
    const exists = current.includes(value);
    onChange({
      ...tpoPlan,
      designElements: {
        ...tpoPlan.designElements,
        [groupKey]: exists ? current.filter((v) => v !== value) : [...current, value],
      },
    });
  };

  const updateDesignNote = (groupKey: string, note: string) => {
    onChange({
      ...tpoPlan,
      designElements: {
        ...tpoPlan.designElements,
        notes: {
          ...tpoPlan.designElements.notes,
          [groupKey]: note,
        },
      },
    });
  };

  const isTpoReady = Boolean(tpoPlan.time.trim() && tpoPlan.place.trim() && tpoPlan.purpose.trim());
  const isBodyReady = tpoPlan.bodyTraits.length > 0 || tpoPlan.customBodyNote.trim().length > 0;
  const designCount =
    tpoPlan.designElements.line.length +
    tpoPlan.designElements.color.length +
    tpoPlan.designElements.pattern.length +
    tpoPlan.designElements.texture.length;
  const isDesignReady =
    tpoPlan.designElements.line.length > 0 &&
    tpoPlan.designElements.color.length > 0 &&
    tpoPlan.designElements.pattern.length > 0 &&
    tpoPlan.designElements.texture.length > 0;
  const noteKeys: Array<"line" | "color" | "pattern" | "texture"> = [
    "line",
    "color",
    "pattern",
    "texture",
  ];
  const filledNotesCount = noteKeys.filter(
    (k) => (tpoPlan.designElements.notes[k] || "").trim().length > 0
  ).length;
  const isNotesReady = filledNotesCount === 4;

  // Build SVG Wheel slices
  const sliceCount = TPO_SCENARIOS.length;
  const sliceAngle = 360 / sliceCount;
  const cx = 160;
  const cy = 160;
  const r = 148;

  const polarToCartesian = (angleDeg: number, radius: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-6">
        <div className="text-xs font-medium text-blue-700">Step 1 · TPO 적용 영역 (40점)</div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          조건 분석 및 TPO 기획
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          상황(TPO), 체형 특성, 디자인 4요소(선·색·무늬·재질)와 특징을 정리하세요.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Workspace */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: TPO Scenario + Roulette Wheel */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">1. 상황(TPO) 돌림판 및 입력</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                돌림판으로 상황을 뽑거나 아래 태그를 선택해 주세요.
              </p>
            </div>

            {/* Interactive TPO Roulette Wheel */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-6 flex flex-col items-center">
                <div className="relative w-[260px] h-[260px] sm:w-[290px] sm:h-[290px] flex items-center justify-center">
                  {/* Top Pointer */}
                  <div
                    className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-slate-900"
                    aria-hidden="true"
                  />
                  <svg
                    viewBox="0 0 320 320"
                    className="w-full h-full drop-shadow-sm"
                    style={{
                      transform: `rotate(${wheelRotation}deg)`,
                    }}
                  >
                    {TPO_SCENARIOS.map((sc, idx) => {
                      const startAngle = idx * sliceAngle;
                      const endAngle = (idx + 1) * sliceAngle;
                      const start = polarToCartesian(startAngle, r);
                      const end = polarToCartesian(endAngle, r);
                      const d = `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y} Z`;
                      const midAngle = startAngle + sliceAngle / 2;
                      const labelPos = polarToCartesian(midAngle, r * 0.63);
                      const shortTitle = sc.tag.split(" ")[0];
                      const subTitle = sc.tag.split(" ").slice(1).join(" ");

                      return (
                        <g key={sc.tag}>
                          <path d={d} fill={sc.wheelColor} stroke="#FFFFFF" strokeWidth="2.5" />
                          <text
                            x={labelPos.x}
                            y={labelPos.y}
                            fill="#FFFFFF"
                            fontSize="11"
                            fontWeight="700"
                            textAnchor="middle"
                            dominantBaseline="central"
                            transform={`rotate(${midAngle}, ${labelPos.x}, ${labelPos.y})`}
                          >
                            <tspan x={labelPos.x} dy={subTitle ? "-6" : "0"}>
                              {shortTitle}
                            </tspan>
                            {subTitle && (
                              <tspan x={labelPos.x} dy="14" fontSize="10" fontWeight="500">
                                {subTitle}
                              </tspan>
                            )}
                          </text>
                        </g>
                      );
                    })}
                    <circle cx={cx} cy={cy} r="24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
                  </svg>
                </div>
              </div>

              <div className="md:col-span-6 space-y-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                    <Disc className="w-4 h-4" aria-hidden="true" />
                    <span>랜덤 TPO 상황 뽑기</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {isSpinning
                      ? "돌림판이 돌아가고 있어요..."
                      : landedScenario
                      ? `선정된 상황: ${landedScenario.tag}`
                      : tpoPlan.selectedTags[0]
                      ? `현재 상황: ${tpoPlan.selectedTags[0]}`
                      : "버튼을 눌러 오늘의 TPO를 뽑아보세요"}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    추첨 후 시간·장소·목적이 자동 입력되며 직접 수정할 수 있습니다.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={handleSpinWheel}
                    className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <RotateCw className={`w-4 h-4 ${isSpinning ? "animate-spin" : ""}`} aria-hidden="true" />
                    <span>{isSpinning ? "상황 추첨 중..." : "TPO 돌림판 돌리기"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((prev) => !prev)}
                    title={soundEnabled ? "효과음 끄기" : "효과음 켜기"}
                    aria-label={soundEnabled ? "효과음 끄기" : "효과음 켜기"}
                    className={`min-h-[48px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                      soundEnabled
                        ? "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                        : "bg-slate-200 border-slate-300 text-slate-500"
                    }`}
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{soundEnabled ? "소리 켜짐" : "음소거"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Direct Tag Selection */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-600">또는 상황 직접 선택하기</div>
              <div className="flex flex-wrap gap-2">
                {TPO_SCENARIOS.map((sc) => {
                  const active = tpoPlan.selectedTags.includes(sc.tag);
                  return (
                    <button
                      key={sc.tag}
                      type="button"
                      onClick={() => applyScenario(sc)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? "bg-blue-600 text-white"
                          : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {sc.tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tpo-time" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  언제 (Time · 계절/시간/날씨)
                </label>
                <input
                  id="tpo-time"
                  type="text"
                  placeholder="예: 10월 평일 오전 9시~오후 4시, 일교차가 큰 날"
                  value={tpoPlan.time}
                  onChange={(e) => onChange({ ...tpoPlan, time: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label htmlFor="tpo-place" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  어디서 (Place · 실내/야외/공간 예절)
                </label>
                <input
                  id="tpo-place"
                  type="text"
                  placeholder="예: 야외 수목원 및 지역 역사 박물관"
                  value={tpoPlan.place}
                  onChange={(e) => onChange({ ...tpoPlan, place: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="tpo-purpose" className="block text-sm font-semibold text-slate-800 mb-1.5">
                무엇을 위해 (Occasion · 활동 목적과 타인에 대한 배려)
              </label>
              <input
                id="tpo-purpose"
                type="text"
                placeholder="예: 오래 걸어도 발과 관절이 편안하고, 박물관 관람 예절에 어울리는 단정한 복장"
                value={tpoPlan.purpose}
                onChange={(e) => onChange({ ...tpoPlan, purpose: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </section>

          {/* Section 2: Body Traits & Adolescent Health */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                2. 내 체형 및 성장기 특성
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                체형 보완 목표나 성장기 건강(신축성·흡습성·보온)에 필요한 조건을 고르세요.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BODY_TRAITS.map((trait) => {
                const active = tpoPlan.bodyTraits.includes(trait);
                return (
                  <button
                    key={trait}
                    type="button"
                    onClick={() => toggleBodyTrait(trait)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-lg text-left text-xs sm:text-sm font-medium transition-colors flex items-center gap-2.5 cursor-pointer ${
                      active
                        ? "bg-blue-50 text-blue-800 border border-blue-600"
                        : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${active ? "text-blue-600" : "text-slate-300"}`}
                      aria-hidden="true"
                    />
                    <span>{trait}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="custom-body-note" className="block text-sm font-semibold text-slate-800 mb-1.5">
                직접 추가할 나만의 특성 또는 보완 목표 (선택)
              </label>
              <input
                id="custom-body-note"
                type="text"
                placeholder="예: 피부 민감해서 목 부분이 까슬거리지 않는 부드러운 소재가 좋아요"
                value={tpoPlan.customBodyNote}
                onChange={(e) => onChange({ ...tpoPlan, customBodyNote: e.target.value })}
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </section>

          {/* Section 3: Design Elements */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3. 의복 디자인 4요소 선택 및 특징 적기
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  선·색·무늬·재질 각 요소의 특징과 적용 부위를 꼭 적어주세요.{" "}
                  <span className="font-semibold text-amber-700">(특징 미작성 시 감점)</span>
                </p>
              </div>
              <span
                className={`text-xs font-semibold tabular-nums ${
                  isNotesReady ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                특징 작성 {filledNotesCount}/4
              </span>
            </div>

            <div className="space-y-6 divide-y divide-slate-100">
              {DESIGN_ELEMENT_GROUPS.map((group) => {
                const selected = tpoPlan.designElements[group.key];
                const noteVal = tpoPlan.designElements.notes[group.key] || "";
                const hasNote = noteVal.trim().length > 0;
                return (
                  <div key={group.key} className="pt-5 first:pt-0 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{group.label}</h3>
                        <p className="text-xs text-slate-500">{group.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-medium tabular-nums">
                        <span className="text-blue-700">{selected.length}개 선택</span>
                        <span className={hasNote ? "text-emerald-700 font-semibold" : "text-amber-700 font-semibold"}>
                          {hasNote ? "특징 작성 완료" : "특징 미작성(감점)"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {group.options.map((opt) => {
                        const active = selected.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => toggleDesignElement(group.key, opt.value)}
                            title={opt.hint}
                            className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-colors cursor-pointer text-left ${
                              active
                                ? "bg-blue-600 text-white font-semibold"
                                : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            <span>{opt.value}</span>
                            <span
                              className={`ml-1.5 text-xs ${
                                active ? "text-blue-100" : "text-slate-400"
                              }`}
                            >
                              · {opt.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`note-${group.key}`}
                        className="block text-xs font-semibold text-slate-700"
                      >
                        {group.label} 특징 및 적용 부위 (필수)
                      </label>
                      <input
                        id={`note-${group.key}`}
                        type="text"
                        placeholder={group.placeholder}
                        value={noteVal}
                        onChange={(e) => updateDesignNote(group.key, e.target.value)}
                        className={`w-full min-h-[42px] px-3.5 rounded-lg border text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                          hasNote
                            ? "border-slate-300 bg-white"
                            : "border-amber-300 bg-amber-50/40"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Sticky Summary Deck */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">기획 조건 점검</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                감점 없이 만점을 받기 위한 필수 점검표입니다.
              </p>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
                {isTpoReady ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CircleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    ① 상황(TPO) · {isTpoReady ? "완료" : "입력 필요"}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {isTpoReady
                      ? `${tpoPlan.place} · ${tpoPlan.time}`
                      : "돌림판 또는 직접 입력을 완료하세요."}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
                {isBodyReady ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CircleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    ② 체형·건강 특성 · {isBodyReady ? "완료" : "선택 필요"}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5 tabular-nums">
                    {isBodyReady
                      ? `${tpoPlan.bodyTraits.length}개 선택됨`
                      : "체형·건강 특성을 1개 이상 고르세요."}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
                {isDesignReady && isNotesReady ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CircleAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    ③ 디자인 4요소 · {isDesignReady ? `${designCount}개 선택` : "선택 필요"}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5 tabular-nums">
                    특징 작성 {filledNotesCount}/4{" "}
                    {isNotesReady ? "완료" : "· 미작성 시 감점"}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2.5">
              <button
                type="button"
                onClick={onNext}
                className="w-full min-h-[48px] px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Step 2. 디지털 코디북 만들기</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onBackToLogin}
                className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>로그인 화면으로 (정보 수정)</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
