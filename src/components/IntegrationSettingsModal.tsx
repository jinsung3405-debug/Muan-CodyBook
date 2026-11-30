import { useState } from "react";
import { GasSettings } from "../types";
import { GAS_CODE_GS } from "../data/gasCodeTemplate";
import { isValidGasUrl, pingGasWebApp } from "../utils/gasClient";
import { Check, Code2, Copy, Download, Link2, Loader2, X } from "lucide-react";

interface IntegrationSettingsModalProps {
  settings: GasSettings;
  onSave: (next: GasSettings) => void;
  onClose: () => void;
}

export default function IntegrationSettingsModal({
  settings,
  onSave,
  onClose,
}: IntegrationSettingsModalProps) {
  const [tab, setTab] = useState<"config" | "code">("config");
  const [webAppUrl, setWebAppUrl] = useState(settings.webAppUrl);
  const [courseId, setCourseId] = useState(settings.classroomCourseId);
  const [courseWorkId, setCourseWorkId] = useState(settings.classroomCourseWorkId);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    spreadsheetUrl?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await pingGasWebApp(webAppUrl);
    setTestResult(res);
    setTesting(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      webAppUrl: webAppUrl.trim(),
      classroomCourseId: courseId.trim(),
      classroomCourseWorkId: courseWorkId.trim(),
      explicitDemoMode: !webAppUrl.trim(),
      lastTestedAt: testResult ? new Date().toISOString() : settings.lastTestedAt,
      lastTestStatus: testResult ? (testResult.ok ? "ok" : "error") : settings.lastTestStatus,
    });
    onClose();
  };

  const handleResetDemo = () => {
    setWebAppUrl("");
    setCourseId("");
    setCourseWorkId("");
    setTestResult(null);
    onSave({
      webAppUrl: "",
      classroomCourseId: "",
      classroomCourseWorkId: "",
      explicitDemoMode: true,
    });
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(GAS_CODE_GS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const blob = new Blob([GAS_CODE_GS], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Code.gs";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto studio-scroll">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Google Sheets · Classroom 연동 설정
            </h2>
            <p className="text-xs text-slate-500">
              URL을 비워두면 브라우저 로컬 스토리지 데모 모드로 즉시 수업 테스트가 가능합니다.
            </p>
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

        <div className="px-6 pt-4">
          <div className="inline-flex p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setTab("config")}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                tab === "config" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"
              }`}
            >
              <Link2 className="w-4 h-4" aria-hidden="true" />
              <span>웹앱 URL 설정</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("code")}
              className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                tab === "code" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"
              }`}
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>Code.gs 백엔드 코드</span>
            </button>
          </div>
        </div>

        {tab === "config" ? (
          <form onSubmit={handleSave} className="p-6 space-y-5">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">
                현재 작동 모드:{" "}
                {isValidGasUrl(webAppUrl) ? "Google Apps Script 실시간 연동 모드" : "로컬 스토리지 데모 모드"}
              </div>
              <p>
                구글 시트 연동 시 학생 제출 이미지(Google Drive)와 '제출현황', '동료평가', '최종성적' 시트가 자동 기록됩니다.
              </p>
            </div>

            <div>
              <label htmlFor="gas-url" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Google Apps Script 웹 앱 URL (배포 후 .../exec 주소)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="gas-url"
                  type="url"
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  value={webAppUrl}
                  onChange={(e) => setWebAppUrl(e.target.value)}
                  className="flex-1 min-h-[44px] px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  disabled={testing || !webAppUrl.trim()}
                  onClick={handleTest}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>연결 테스트</span>
                </button>
              </div>
            </div>

            {testResult && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-medium space-y-1.5 ${
                  testResult.ok
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <div>{testResult.message}</div>
                {testResult.ok && testResult.spreadsheetUrl && (
                  <a
                    href={testResult.spreadsheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block underline font-bold text-emerald-900"
                  >
                    연결된 구글 스프레드시트 바로 열기 (하단 &apos;제출현황&apos;·&apos;최종성적&apos; 탭 확인)
                  </a>
                )}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="course-id" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Google Classroom 수업 ID (courseId · 선택)
                  </label>
                  <input
                    id="course-id"
                    type="text"
                    placeholder="예: 681234567890 또는 클래스룸 URL 붙여넣기"
                    value={courseId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const urlMatch = val.match(/\/c\/([A-Za-z0-9_-]+)/);
                      const candidate = urlMatch ? urlMatch[1] : val.trim();
                      if (/^\d+$/.test(candidate)) {
                        setCourseId(candidate);
                        return;
                      }
                      try {
                        const decoded = atob(candidate.replace(/-/g, "+").replace(/_/g, "/"));
                        if (/^\d{6,}$/.test(decoded)) {
                          setCourseId(decoded);
                          const workMatch = val.match(/\/a\/([A-Za-z0-9_-]+)/);
                          if (workMatch) {
                            const decodedWork = atob(workMatch[1].replace(/-/g, "+").replace(/_/g, "/"));
                            if (/^\d{6,}$/.test(decodedWork)) {
                              setCourseWorkId(decodedWork);
                            }
                          }
                          return;
                        }
                      } catch {
                        // keep raw input
                      }
                      setCourseId(val);
                    }}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="coursework-id" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Google Classroom 과제 ID (courseWorkId · 선택)
                  </label>
                  <input
                    id="coursework-id"
                    type="text"
                    placeholder="예: 719876543210 또는 과제 URL 붙여넣기"
                    value={courseWorkId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const workMatch = val.match(/\/a\/([A-Za-z0-9_-]+)/);
                      const candidate = workMatch ? workMatch[1] : val.trim();
                      if (/^\d+$/.test(candidate)) {
                        setCourseWorkId(candidate);
                        return;
                      }
                      try {
                        const decoded = atob(candidate.replace(/-/g, "+").replace(/_/g, "/"));
                        if (/^\d{6,}$/.test(decoded)) {
                          setCourseWorkId(decoded);
                          return;
                        }
                      } catch {
                        // keep raw input
                      }
                      setCourseWorkId(val);
                    }}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700 space-y-1 leading-relaxed">
                <div className="font-semibold text-blue-900">
                  클래스룸 이름 매칭 · 구글 문서 리포트 · 학생 메일 발송 안내
                </div>
                <p>
                  • <span className="font-semibold">ID 입력:</span> 구글 클래스룸 과제 URL(<code className="font-mono-tabular bg-white px-1 rounded border border-blue-200">.../c/.../a/.../details</code>)을 붙여넣으면 수업·과제 ID가 자동 입력됩니다.
                </p>
                <p>
                  • <span className="font-semibold">동작 방식:</span> 채점 확정 시 클래스룸 수강생 <strong>이름 기준</strong>으로 총점과 이메일을 찾고, <strong>구글 문서(Docs) 세부 채점표·코디 리포트</strong>를 생성해 학생 이메일로 발송합니다.
                </p>
                <p>
                  • <span className="font-semibold">주의:</span> <code className="font-mono-tabular">Code.gs</code> 탭 코드를 업데이트한 경우 Apps Script에서 <strong>[배포] → [배포 관리] → [새 버전]</strong>으로 재배포해야 Google Docs·메일 발송 권한이 적용됩니다.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleResetDemo}
                className="min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                URL 비우고 데모 모드로 전환
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white cursor-pointer"
                >
                  설정 저장
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-600">
                Google 스프레드시트 → 확장 프로그램 → Apps Script의 <code className="font-mono-tabular">Code.gs</code>에 그대로 붙여넣으세요.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "복사됨" : "코드 복사"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCode}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Code.gs 다운로드</span>
                </button>
              </div>
            </div>

            <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono-tabular overflow-x-auto max-h-[420px] leading-relaxed">
              <code>{GAS_CODE_GS}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
