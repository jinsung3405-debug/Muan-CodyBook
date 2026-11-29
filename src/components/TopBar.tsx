import { AppMode, StudentProfile, StudentStep } from "../types";
import { ArrowLeft, BookOpen, Check, Settings, UserCheck } from "lucide-react";

interface TopBarProps {
  mode: AppMode;
  student: StudentProfile | null;
  currentStep: StudentStep;
  maxReachedStep: StudentStep;
  onSelectStep: (step: StudentStep) => void;
  onGoBack: () => void;
  onSwitchToTeacher: () => void;
  onSwitchToStudentOrLogin: () => void;
  onOpenSettings: () => void;
  onOpenAssessmentPlan: () => void;
}

const STEPS: Array<{ step: StudentStep; label: string }> = [
  { step: 1, label: "1. TPO 기획" },
  { step: 2, label: "2. 코디북 시각화" },
  { step: 3, label: "3. 개념·서술·퀴즈" },
  { step: 4, label: "4. 동료평가" },
];

export default function TopBar({
  mode,
  student,
  currentStep,
  maxReachedStep,
  onSelectStep,
  onGoBack,
  onSwitchToTeacher,
  onSwitchToStudentOrLogin,
  onOpenSettings,
  onOpenAssessmentPlan,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Back Button + Brand Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          {mode !== "login" && (
            <button
              type="button"
              onClick={onGoBack}
              aria-label="뒤로가기"
              className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>뒤로가기</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSwitchToStudentOrLogin}
            className="text-left text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-700 transition-colors cursor-pointer"
          >
            나만의 코디북 수행평가
          </button>
        </div>

        {/* Zone 2: Stepper or Contextual Nav */}
        {mode === "student" ? (
          <nav
            aria-label="수행평가 진행 단계"
            className="hidden md:flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg overflow-x-auto"
          >
            {STEPS.map((s) => {
              const isActive = currentStep === s.step;
              const isCompleted = s.step < currentStep;
              const isReachable = s.step <= maxReachedStep || s.step === 4;
              return (
                <button
                  key={s.step}
                  type="button"
                  disabled={!isReachable}
                  onClick={() => onSelectStep(s.step)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                    isActive
                      ? "bg-white text-blue-700 shadow-sm"
                      : isReachable
                      ? "text-slate-700 hover:text-slate-900 cursor-pointer"
                      : "text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {isCompleted && <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />}
                  <span>{s.label}</span>
                </button>
              );
            })}
          </nav>
        ) : mode === "teacher" ? (
          <div className="hidden md:flex items-center gap-3 text-sm text-slate-600 whitespace-nowrap shrink-0">
            <span className="font-medium text-slate-900">교사용 대시보드</span>
            <span aria-hidden="true">·</span>
            <span>제출 현황 · 채점</span>
          </div>
        ) : (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#standards" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              성취기준
            </a>
            <a href="#rubric" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              채점 기준
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              진행 단계
            </a>
          </nav>
        )}

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {mode === "student" && student && (
            <span className="hidden xl:inline-flex items-center gap-1.5 text-xs text-slate-600 whitespace-nowrap mr-1">
              <UserCheck className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span className="tabular-nums">
                {student.grade ?? 1}학년 {student.classNum}반 {student.studentNum}번
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-900">{student.name}</span>
            </span>
          )}

          <button
            type="button"
            onClick={onOpenAssessmentPlan}
            className="px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer min-h-[40px]"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>평가계획</span>
          </button>

          {mode === "teacher" ? (
            <button
              type="button"
              onClick={onOpenSettings}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer min-h-[40px]"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              <span>연동 설정</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSwitchToTeacher}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              교사용
            </button>
          )}
        </div>
      </div>

      {/* Tablet Portrait / Mobile Compact Stepper for Student Mode */}
      {mode === "student" && (
        <div className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-1 overflow-x-auto bg-slate-50">
          {STEPS.map((s) => {
            const isActive = currentStep === s.step;
            const isReachable = s.step <= maxReachedStep || s.step === 4;
            return (
              <button
                key={s.step}
                type="button"
                disabled={!isReachable}
                onClick={() => onSelectStep(s.step)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : isReachable
                    ? "bg-white text-slate-700 border border-slate-200"
                    : "text-slate-400"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
