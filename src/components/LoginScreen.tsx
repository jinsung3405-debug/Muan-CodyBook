import { useState } from "react";
import { StudentProfile } from "../types";
import {
  ACHIEVEMENT_LEVELS,
  ACHIEVEMENT_STANDARDS,
  ASSESSMENT_OVERVIEW,
  RUBRIC_CRITERIA,
} from "../data/curriculumData";
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronUp, GraduationCap, Users } from "lucide-react";

interface LoginScreenProps {
  initialStudent: StudentProfile | null;
  onStartStudent: (profile: StudentProfile) => void;
  onEnterTeacherMode: () => void;
  onOpenAssessmentPlan: () => void;
}

export default function LoginScreen({
  initialStudent,
  onStartStudent,
  onEnterTeacherMode,
  onOpenAssessmentPlan,
}: LoginScreenProps) {
  const [grade, setGrade] = useState<number | null>(
    initialStudent ? (initialStudent.grade ?? 1) : null
  );
  const [classNum, setClassNum] = useState<number | null>(
    initialStudent?.classNum ?? null
  );
  const [studentNum, setStudentNum] = useState<string>(
    initialStudent?.studentNum ? String(initialStudent.studentNum) : ""
  );
  const [name, setName] = useState<string>(initialStudent?.name ?? "");
  const [email, setEmail] = useState<string>(initialStudent?.email ?? "");
  const [error, setError] = useState<string>("");
  const [showLevels, setShowLevels] = useState<boolean>(false);

  const validateAndGetProfile = (): StudentProfile | null => {
    if (grade === null) {
      setError("학년을 먼저 선택해 주세요.");
      return null;
    }
    if (grade !== 1) {
      setError("이 수행평가는 1학년 전용입니다. 1학년을 선택해 주세요.");
      return null;
    }
    if (classNum === null || classNum < 1 || classNum > 7) {
      setError("반(1~7반)을 선택해 주세요.");
      return null;
    }

    const trimmedNum = studentNum.trim();
    if (!/^\d+$/.test(trimmedNum)) {
      setError("번호는 숫자만 입력해 주세요.");
      return null;
    }
    const num = parseInt(trimmedNum, 10);
    if (num < 1 || num > 40) {
      setError("번호를 1번부터 40번 사이로 정확히 입력해 주세요.");
      return null;
    }

    const trimmedName = name.trim();
    const isValidKoreanName = /^[가-힣]{2,6}$/.test(trimmedName);
    const isValidEnglishName = /^[A-Za-z]{2,20}(?:\s[A-Za-z]{1,20})*$/.test(trimmedName);
    const hasRepeatedSameChar = /^(.)\1+$/.test(trimmedName.replace(/\s+/g, ""));
    const blockedNames = ["학생", "이름", "없음", "미입력", "익명", "아무개", "사용자", "본인"];

    if (!isValidKoreanName && !isValidEnglishName) {
      setError("이름은 초성·숫자·기호 없이 완성된 한글(2~6자) 또는 영문으로 정확히 입력해 주세요.");
      return null;
    }
    if (hasRepeatedSameChar || blockedNames.includes(trimmedName)) {
      setError("본인의 실제 이름을 정확히 입력해 주세요.");
      return null;
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("이메일을 입력할 경우 올바른 이메일 형식(예: student@school.kr)으로 입력해 주세요.");
      return null;
    }

    return {
      grade,
      classNum,
      studentNum: num,
      name: trimmedName,
      email: trimmedEmail || undefined,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profile = validateAndGetProfile();
    if (!profile) return;
    setError("");
    onStartStudent(profile);
  };

  const handleQuickDemo = () => {
    onStartStudent({ grade: 1, classNum: 1, studentNum: 5, name: "정지우" });
  };

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left Column: Concise Official Assessment Plan */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="text-xs sm:text-sm font-medium text-slate-500 flex flex-wrap items-center gap-2">
              <span>중1 기술·가정</span>
              <span aria-hidden="true">·</span>
              <span>반영 비율 {ASSESSMENT_OVERVIEW.weightPercent}%</span>
              <span aria-hidden="true">·</span>
              <span>{ASSESSMENT_OVERVIEW.evaluationTypes.join(" · ")}</span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                {ASSESSMENT_OVERVIEW.taskTitle}
              </h1>
              <button
                type="button"
                onClick={onOpenAssessmentPlan}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 hover:bg-blue-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>평가계획서 전체 보기</span>
              </button>
            </div>

            <p className="text-sm text-slate-600">
              상황(TPO) · 성장기 건강 · 의복 디자인 요소(선·색·무늬·재질)를 연결해 나만의 코디북을 완성합니다.
            </p>
          </div>

          {/* Achievement Standards */}
          <div id="standards" className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <span>성취기준 및 성취수준(A~E)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowLevels((v) => !v)}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{showLevels ? "성취수준 접기" : "성취수준(A~E) 펼치기"}</span>
                {showLevels ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-700 leading-relaxed bg-slate-50 rounded-lg p-3.5">
              {ACHIEVEMENT_STANDARDS.map((std) => (
                <p key={std.code}>{std.description}</p>
              ))}
            </div>

            {showLevels && (
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                {ACHIEVEMENT_LEVELS.map((item) => (
                  <div key={item.level} className="flex items-start gap-2.5 text-xs bg-slate-50 rounded-lg p-2.5">
                    <span className="font-mono-tabular font-bold text-blue-700 shrink-0 w-4">
                      {item.level}
                    </span>
                    <p className="text-slate-700 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Evaluation Rubric Summary */}
          <div id="rubric" className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                채점 기준 (100점 만점 · 반영 {ASSESSMENT_OVERVIEW.weightPercent}%)
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                기본점수 {ASSESSMENT_OVERVIEW.baseScore}점 · 백지/미참여 {ASSESSMENT_OVERVIEW.blankScore}점
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {RUBRIC_CRITERIA.map((item) => (
                <div key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-600">{item.conditionText}</div>
                  </div>
                  <div className="font-mono-tabular text-sm font-semibold text-blue-700 whitespace-nowrap shrink-0">
                    {item.levels.map((l) => l.score).join(" / ")}점
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-0.5">
              {ASSESSMENT_OVERVIEW.regulationNotes.map((note) => (
                <span key={note}>○ {note}</span>
              ))}
            </div>
          </div>

          {/* 4-step workflow strip */}
          <div id="workflow" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { no: "01", title: "TPO·디자인 기획", desc: "상황·체형·4요소 특징" },
              { no: "02", title: "디지털 코디북", desc: "피팅·드로잉·업로드" },
              { no: "03", title: "서술·형성평가", desc: "Q1~Q3·확인 5문항" },
              { no: "04", title: "동료평가", desc: "친구 작품 감상·평가" },
            ].map((step) => (
              <div key={step.no} className="bg-white border border-slate-200 rounded-xl p-3">
                <div className="font-mono-tabular text-xs font-semibold text-blue-600">{step.no}</div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">{step.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{step.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Student Login Card & Teacher Switch */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">학생 시작하기</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  학년·반·번호·실명을 모두 정확히 입력해야 입장할 수 있습니다.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    학년 선택 <span className="text-xs font-normal text-slate-500">(1학년 대상)</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setGrade(g);
                          setError("");
                        }}
                        className={`min-h-[42px] rounded-lg text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                          grade === g
                            ? g === 1
                              ? "bg-blue-600 text-white"
                              : "bg-red-600 text-white"
                            : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {g}학년
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    반 선택 (1~7반)
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setClassNum(num);
                          setError("");
                        }}
                        className={`min-h-[44px] rounded-lg text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                          classNum === num
                            ? "bg-blue-600 text-white"
                            : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {num}반
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="studentNum" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      번호 (1~40)
                    </label>
                    <input
                      id="studentNum"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={40}
                      placeholder="예: 12"
                      value={studentNum}
                      onChange={(e) => {
                        setStudentNum(e.target.value);
                        setError("");
                      }}
                      className="w-full min-h-[46px] px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="studentName" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      이름 (실명)
                    </label>
                    <input
                      id="studentName"
                      type="text"
                      placeholder="예: 김서연"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setError("");
                      }}
                      className="w-full min-h-[46px] px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="studentEmail" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    구글 클래스룸 이메일 <span className="font-normal text-slate-500">(선택 · 미입력 시 이름으로 매칭)</span>
                  </label>
                  <input
                    id="studentEmail"
                    type="email"
                    placeholder="예: 10105@school.edu.kr (채점 결과표 메일 수신용)"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    className="w-full min-h-[42px] px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[50px] px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer text-base"
                >
                  <span>코디북 만들기 시작</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleQuickDemo}
                  className="w-full min-h-[44px] px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  <span>체험 학생으로 바로 시작 (1학년 1반 5번 정지우)</span>
                </button>
              </div>
            </div>

            {/* Teacher Mode Entry Box */}
            <div className="pt-5 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <GraduationCap className="w-4 h-4 text-slate-700" aria-hidden="true" />
                  <span>수업 운영 교사이신가요?</span>
                </div>
                <span className="text-xs text-slate-500">구글 시트 · 클래스룸 연동</span>
              </div>
              <button
                type="button"
                onClick={onEnterTeacherMode}
                className="w-full min-h-[46px] px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>교사용 관리자 대시보드 열기</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
