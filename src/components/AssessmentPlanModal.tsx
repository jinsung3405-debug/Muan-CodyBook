import {
  ACHIEVEMENT_LEVELS,
  ACHIEVEMENT_STANDARDS,
  ASSESSMENT_OVERVIEW,
  RUBRIC_CRITERIA,
} from "../data/curriculumData";
import { BookOpen, X } from "lucide-react";

interface AssessmentPlanModalProps {
  onClose: () => void;
}

export default function AssessmentPlanModal({ onClose }: AssessmentPlanModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto studio-scroll">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                1학년 기술·가정 수행평가 계획서 · {ASSESSMENT_OVERVIEW.taskTitle}
              </h2>
              <p className="text-xs text-slate-500">
                반영 비율 {ASSESSMENT_OVERVIEW.weightPercent}% · 평가 유형:{" "}
                {ASSESSMENT_OVERVIEW.evaluationTypes.join(", ")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs sm:text-sm">
          {/* Achievement Standards */}
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">1. 성취기준</h3>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs text-slate-700 leading-relaxed">
              {ACHIEVEMENT_STANDARDS.map((std) => (
                <p key={std.code}>{std.description}</p>
              ))}
            </div>
          </section>

          {/* Achievement Levels A~E */}
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">2. 성취기준별 성취수준</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
              {ACHIEVEMENT_LEVELS.map((lvl) => (
                <div key={lvl.level} className="flex items-stretch text-xs">
                  <div className="w-12 shrink-0 bg-slate-50 border-r border-slate-200 font-mono-tabular font-bold text-blue-700 flex items-center justify-center">
                    {lvl.level}
                  </div>
                  <div className="p-3 text-slate-700 leading-relaxed">{lvl.desc}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Grading Rubric Table */}
          <section className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                3. 평가 요소 및 채점 기준 (100% / 반영 비율 {ASSESSMENT_OVERVIEW.weightPercent}%)
              </h3>
              <span className="text-xs font-semibold text-blue-700 tabular-nums">
                기본점수 {ASSESSMENT_OVERVIEW.baseScore}점 · 백지·자발적 미참여 {ASSESSMENT_OVERVIEW.blankScore}점
              </span>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <th className="py-2.5 px-3.5 font-bold w-36">평가 요소</th>
                    <th className="py-2.5 px-3.5 font-bold">채점 기준</th>
                    <th className="py-2.5 px-3.5 font-bold text-center w-16">배점</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {RUBRIC_CRITERIA.map((criterion) =>
                    criterion.levels.map((lv, idx) => (
                      <tr key={`${criterion.id}-${lv.score}`} className="bg-white">
                        {idx === 0 && (
                          <td
                            rowSpan={criterion.levels.length}
                            className="py-3 px-3.5 font-bold text-slate-900 bg-slate-50/70 border-r border-slate-200 align-middle"
                          >
                            {criterion.name}
                          </td>
                        )}
                        <td className="py-2.5 px-3.5 text-slate-700 leading-relaxed">{lv.desc}</td>
                        <td className="py-2.5 px-3.5 text-center font-mono-tabular font-bold text-blue-700">
                          {lv.score}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-1">
              <div className="font-semibold text-amber-900">
                감점·유의사항: 1단계 디자인 5요소(선·색·무늬·재질·네크라인) 특징 및 얼굴형 보완 미작성 또는 마무리 형성평가 오답 시 해당 기준에 반영됩니다.
              </div>
              {ASSESSMENT_OVERVIEW.regulationNotes.map((note) => (
                <div key={note}>○ {note}</div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
