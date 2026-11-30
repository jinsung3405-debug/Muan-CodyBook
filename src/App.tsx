import { useCallback, useEffect, useRef, useState } from "react";
import {
  AiEvaluation,
  AppMode,
  EssayParts,
  FormativeQuizResult,
  GasSettings,
  PeerReview,
  StudentProfile,
  StudentStep,
  StudioGarmentItem,
  Submission,
  TeacherGrade,
  TpoPlan,
  VisualMode,
} from "./types";
import { DEFAULT_STUDIO_ITEMS } from "./data/curriculumData";
import {
  combineEssayParts,
  createInitialEssayParts,
  createInitialTpoPlan,
  loadActiveStudent,
  loadGasSettings,
  loadPeerReviews,
  loadSubmissions,
  saveActiveStudent,
  saveGasSettings,
  savePeerReviews,
  saveSubmissions,
} from "./utils/storage";
import {
  fetchCloudSyncData,
  sendPeerReviewToGas,
  sendSubmissionToGas,
  sendTeacherGradeToGas,
  TeacherGradeDeliveryOptions,
} from "./utils/gasClient";
import TopBar from "./components/TopBar";
import LoginScreen from "./components/LoginScreen";
import Step1TpoPlanner from "./components/Step1TpoPlanner";
import Step2Visualizer from "./components/Step2Visualizer";
import Step3EssayAndAi from "./components/Step3EssayAndAi";
import Step4PeerGallery from "./components/Step4PeerGallery";
import TeacherDashboard from "./components/TeacherDashboard";
import IntegrationSettingsModal from "./components/IntegrationSettingsModal";
import AssessmentPlanModal from "./components/AssessmentPlanModal";

export default function App() {
  const [mode, setMode] = useState<AppMode>("login");
  const [activeStudent, setActiveStudent] = useState<StudentProfile | null>(() =>
    loadActiveStudent()
  );
  const [currentStep, setCurrentStep] = useState<StudentStep>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<StudentStep>(1);

  const [submissions, setSubmissions] = useState<Submission[]>(() => loadSubmissions());
  const [peerReviews, setPeerReviews] = useState<PeerReview[]>(() => loadPeerReviews());
  const [gasSettings, setGasSettings] = useState<GasSettings>(() => loadGasSettings());

  // Active Student Workspace Draft State
  const [tpoPlan, setTpoPlan] = useState<TpoPlan>(() => createInitialTpoPlan());
  const [visualMode, setVisualMode] = useState<VisualMode>("studio");
  const [studioItems, setStudioItems] = useState<StudioGarmentItem[]>(DEFAULT_STUDIO_ITEMS);
  const [visualImageDataUrl, setVisualImageDataUrl] = useState<string>("");
  const [essayParts, setEssayParts] = useState<EssayParts>(() => createInitialEssayParts());
  const [formativeQuiz, setFormativeQuiz] = useState<FormativeQuizResult | undefined>(undefined);
  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);
  const [activeGasSynced, setActiveGasSynced] = useState<boolean>(false);

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAssessmentPlan, setShowAssessmentPlan] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastGasError, setLastGasError] = useState("");

  const activeStudentRef = useRef<StudentProfile | null>(activeStudent);
  const lastNonTeacherRef = useRef<{ mode: "login" | "student"; step: StudentStep }>({
    mode: "login",
    step: 1,
  });

  useEffect(() => {
    activeStudentRef.current = activeStudent;
  }, [activeStudent]);

  useEffect(() => {
    const state = window.history.state;
    if (!state || typeof state.mode !== "string") {
      window.history.replaceState({ mode: "login", step: 1 }, "");
    }

    const handlePopState = (event: PopStateEvent) => {
      const nextState = event.state as { mode?: AppMode; step?: StudentStep } | null;
      if (!nextState || typeof nextState.mode !== "string") {
        setMode("login");
        setCurrentStep(1);
        return;
      }
      if (nextState.mode === "student" && !activeStudentRef.current) {
        setMode("login");
        setCurrentStep(1);
        return;
      }
      setMode(nextState.mode);
      if (
        typeof nextState.step === "number" &&
        nextState.step >= 1 &&
        nextState.step <= 4
      ) {
        const validStep = nextState.step as StudentStep;
        setCurrentStep(validStep);
        if (nextState.mode === "student") {
          setMaxReachedStep((prev) => (validStep > prev ? validStep : prev));
        }
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const gasSettingsRef = useRef<GasSettings>(gasSettings);
  useEffect(() => {
    gasSettingsRef.current = gasSettings;
  }, [gasSettings]);

  const syncFromCloud = useCallback(async (overrideSettings?: GasSettings) => {
    setIsSyncing(true);
    try {
      const targetSettings = overrideSettings ?? gasSettingsRef.current;
      const cloud = await fetchCloudSyncData(targetSettings);

      if (cloud.submissions.length > 0) {
        setSubmissions((prev) => {
          const map = new Map<string, Submission>();
          for (const item of prev) {
            map.set(item.id, item);
          }
          for (const remote of cloud.submissions) {
            const local = map.get(remote.id);
            if (!local) {
              map.set(remote.id, remote);
            } else {
              map.set(remote.id, {
                ...local,
                ...remote,
                tpoPlan:
                  remote.tpoPlan.designElements.line.length > 0 ||
                  remote.tpoPlan.time ||
                  remote.tpoPlan.place
                    ? remote.tpoPlan
                    : local.tpoPlan,
                essayParts:
                  remote.essayParts.q1ConceptRecall || remote.essayParts.q3IntegratedEssay
                    ? remote.essayParts
                    : local.essayParts,
                visualImageDataUrl: local.visualImageDataUrl?.startsWith("data:image/")
                  ? local.visualImageDataUrl
                  : remote.visualImageDataUrl || local.visualImageDataUrl,
                aiEvaluation: remote.aiEvaluation || local.aiEvaluation,
                teacherGrade: remote.teacherGrade || local.teacherGrade,
              });
            }
          }
          return Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
          );
        });
      }

      if (cloud.peerReviews.length > 0) {
        setPeerReviews((prev) => {
          const map = new Map<string, PeerReview>();
          for (const r of prev) map.set(r.id, r);
          for (const r of cloud.peerReviews) map.set(r.id, r);
          return Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/gas-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((serverCfg) => {
        if (!active) return;
        let nextSettings = gasSettingsRef.current;
        if (serverCfg && typeof serverCfg.webAppUrl === "string") {
          setGasSettings((prev) => {
            if (prev.explicitDemoMode) return prev;
            if (!serverCfg.webAppUrl && prev.webAppUrl) return prev;
            const merged: GasSettings = {
              ...prev,
              webAppUrl: serverCfg.webAppUrl || prev.webAppUrl,
              classroomCourseId: serverCfg.classroomCourseId || prev.classroomCourseId,
              classroomCourseWorkId: serverCfg.classroomCourseWorkId || prev.classroomCourseWorkId,
            };
            saveGasSettings(merged);
            nextSettings = merged;
            return merged;
          });
        }
        syncFromCloud(nextSettings);
      })
      .catch(() => {
        syncFromCloud();
      });
    return () => {
      active = false;
    };
  }, [syncFromCloud]);

  // Auto-sync classmates' works & peer reviews when viewing Step 4 or Teacher Dashboard
  useEffect(() => {
    const needsLiveSync = mode === "teacher" || (mode === "student" && currentStep === 4);
    if (!needsLiveSync) return;
    syncFromCloud();
    const timer = window.setInterval(() => {
      syncFromCloud();
    }, 12000);
    return () => window.clearInterval(timer);
  }, [mode, currentStep, syncFromCloud]);

  useEffect(() => {
    saveSubmissions(submissions);
  }, [submissions]);

  useEffect(() => {
    savePeerReviews(peerReviews);
  }, [peerReviews]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? "" : cur));
    }, 3500);
  };

  const navigateTo = (nextMode: AppMode, nextStep: StudentStep = currentStep) => {
    if (nextMode === "teacher" && mode !== "teacher") {
      lastNonTeacherRef.current = {
        mode: mode === "student" ? "student" : "login",
        step: currentStep,
      };
    }

    setMode(nextMode);
    setCurrentStep(nextStep);
    if (nextMode === "student") {
      setMaxReachedStep((prev) => (nextStep > prev ? nextStep : prev));
    }

    const cur = window.history.state as { mode?: AppMode; step?: StudentStep } | null;
    if (!cur || cur.mode !== nextMode || cur.step !== nextStep) {
      window.history.pushState({ mode: nextMode, step: nextStep }, "");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGoBack = () => {
    if (mode === "teacher") {
      const prev = lastNonTeacherRef.current;
      if (prev.mode === "student" && activeStudent) {
        navigateTo("student", prev.step);
      } else {
        navigateTo("login", 1);
      }
      return;
    }

    if (mode === "student") {
      if (currentStep > 1) {
        navigateTo("student", (currentStep - 1) as StudentStep);
      } else {
        navigateTo("login", 1);
      }
    }
  };

  const handleStartStudent = (profile: StudentProfile) => {
    setActiveStudent(profile);
    activeStudentRef.current = profile;
    saveActiveStudent(profile);

    const existing = submissions.find(
      (s) =>
        s.student.classNum === profile.classNum &&
        s.student.studentNum === profile.studentNum &&
        s.student.name === profile.name
    );

    if (existing) {
      setTpoPlan({
        ...existing.tpoPlan,
        designElements: {
          ...existing.tpoPlan.designElements,
          neckline: existing.tpoPlan.designElements?.neckline || [],
        },
      });
      setVisualMode(existing.visualMode);
      setStudioItems(existing.studioItems || DEFAULT_STUDIO_ITEMS);
      setVisualImageDataUrl(existing.visualImageDataUrl);
      setEssayParts(
        existing.essayParts || {
          q1ConceptRecall: "",
          qNecklineFaceMatch: "",
          q2Counterfactual: "",
          q3IntegratedEssay: existing.essay || "",
        }
      );
      setFormativeQuiz(existing.formativeQuiz);
      setActiveSubmissionId(existing.id);
      setActiveGasSynced(Boolean(existing.gasSynced));
      setMaxReachedStep(4);
    } else {
      setTpoPlan(createInitialTpoPlan());
      setVisualMode("studio");
      setStudioItems(DEFAULT_STUDIO_ITEMS);
      setVisualImageDataUrl("");
      setEssayParts(createInitialEssayParts());
      setFormativeQuiz(undefined);
      setActiveSubmissionId(null);
      setActiveGasSynced(false);
      setMaxReachedStep(1);
    }

    navigateTo("student", 1);
  };

  const goToStep = (step: StudentStep) => {
    navigateTo("student", step);
  };

  const handleFinalSubmit = async () => {
    if (!activeStudent) return;
    const now = new Date().toISOString();
    const id =
      activeSubmissionId ||
      `sub-${activeStudent.classNum}-${activeStudent.studentNum}-${Date.now()}`;

    const existingSub = submissions.find((s) => s.id === id);

    const baseSubmission: Submission = {
      id,
      student: activeStudent,
      tpoPlan,
      visualMode,
      studioItems: visualMode === "studio" ? studioItems : undefined,
      visualImageDataUrl,
      essayParts,
      essay: combineEssayParts(essayParts),
      formativeQuiz,
      aiEvaluation: existingSub?.aiEvaluation,
      teacherGrade: existingSub?.teacherGrade,
      submittedAt: existingSub?.submittedAt || now,
      updatedAt: now,
    };

    const gasRes = await sendSubmissionToGas(gasSettings, baseSubmission);
    const finalized: Submission = {
      ...baseSubmission,
      gasSynced: gasRes.synced,
      gasImageUrl: gasRes.imageUrl,
    };

    setSubmissions((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...prev[idx], ...finalized };
        return next;
      }
      return [finalized, ...prev];
    });

    setActiveSubmissionId(id);
    setActiveGasSynced(gasRes.synced);
    setLastGasError(gasRes.synced ? "" : gasRes.message);
    setMaxReachedStep(4);
    showToast(gasRes.message);
  };

  const handleSaveAiEvaluation = (submissionId: string, evaluation: AiEvaluation) => {
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId ? { ...s, aiEvaluation: evaluation } : s
      )
    );
    showToast("AI 사전 점검 결과가 교사 대시보드에 저장되었습니다.");
  };

  const handleSubmitPeerReview = async (review: PeerReview) => {
    setPeerReviews((prev) => [review, ...prev]);
    const gasRes = await sendPeerReviewToGas(gasSettings, review);
    if (gasRes.synced) {
      showToast("동료평가가 구글 시트에 기록되었습니다.");
    }
  };

  const handleConfirmTeacherGrade = async (
    submissionId: string,
    grade: TeacherGrade,
    studentEmail?: string,
    options?: TeacherGradeDeliveryOptions
  ) => {
    const targetSub = submissions.find((s) => s.id === submissionId);
    if (!targetSub) return;

    const gasRes = await sendTeacherGradeToGas(
      gasSettings,
      targetSub,
      grade,
      studentEmail,
      options
    );

    const updatedGrade: TeacherGrade = {
      ...grade,
      studentEmail: studentEmail || grade.studentEmail,
      classroomSynced: gasRes.classroomSynced,
      classroomMatchNote: gasRes.classroomMatchNote,
      reportDocUrl: gasRes.reportDocUrl ?? grade.reportDocUrl,
      emailSent: gasRes.emailSent ?? grade.emailSent,
      emailRecipient: gasRes.resolvedEmail || studentEmail || grade.emailRecipient,
    };

    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId ? { ...s, teacherGrade: updatedGrade } : s
      )
    );
    showToast(gasRes.emailError ? `${gasRes.message} (${gasRes.emailError})` : gasRes.message);
  };

  const handleSaveGasSettings = (next: GasSettings) => {
    setGasSettings(next);
    saveGasSettings(next);
    fetch("/api/gas-settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        webAppUrl: next.webAppUrl,
        classroomCourseId: next.classroomCourseId,
        classroomCourseWorkId: next.classroomCourseWorkId,
      }),
    }).catch(() => {
      // ignore server sync failure
    });
    showToast(
      next.webAppUrl
        ? "Google Apps Script 연동 설정이 저장되었습니다. (배포·학생 기기에도 공유)"
        : "로컬 스토리지 데모 모드로 전환되었습니다."
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        mode={mode}
        student={activeStudent}
        currentStep={currentStep}
        maxReachedStep={maxReachedStep}
        onSelectStep={goToStep}
        onGoBack={handleGoBack}
        onSwitchToTeacher={() => navigateTo("teacher", currentStep)}
        onSwitchToStudentOrLogin={() =>
          navigateTo(activeStudent ? "student" : "login", activeStudent ? currentStep : 1)
        }
        onOpenSettings={() => setShowSettingsModal(true)}
        onOpenAssessmentPlan={() => setShowAssessmentPlan(true)}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg border border-slate-700"
        >
          {toastMessage}
        </div>
      )}

      <div className="flex-1">
        {mode === "login" && (
          <LoginScreen
            initialStudent={activeStudent}
            onStartStudent={handleStartStudent}
            onEnterTeacherMode={() => navigateTo("teacher", currentStep)}
            onOpenAssessmentPlan={() => setShowAssessmentPlan(true)}
          />
        )}

        {mode === "student" && activeStudent && (
          <>
            {currentStep === 1 && (
              <Step1TpoPlanner
                tpoPlan={tpoPlan}
                onChange={setTpoPlan}
                onBackToLogin={() => navigateTo("login", 1)}
                onNext={() => goToStep(2)}
              />
            )}

            {currentStep === 2 && (
              <Step2Visualizer
                visualMode={visualMode}
                studioItems={studioItems}
                visualImageDataUrl={visualImageDataUrl}
                faceShape={tpoPlan.faceShape}
                onChangeFaceShape={(faceShape) =>
                  setTpoPlan((prev) => ({ ...prev, faceShape }))
                }
                onChangeMode={setVisualMode}
                onChangeStudioItems={setStudioItems}
                onSaveVisualImage={setVisualImageDataUrl}
                onPrev={() => goToStep(1)}
                onNext={() => goToStep(3)}
              />
            )}

            {currentStep === 3 && (
              <Step3EssayAndAi
                student={activeStudent}
                tpoPlan={tpoPlan}
                visualImageDataUrl={visualImageDataUrl}
                essayParts={essayParts}
                formativeQuiz={formativeQuiz}
                isSubmitted={Boolean(activeSubmissionId)}
                gasSynced={activeGasSynced}
                gasStatusMessage={lastGasError}
                onChangeTpoPlan={setTpoPlan}
                onChangeEssayParts={setEssayParts}
                onChangeFormativeQuiz={setFormativeQuiz}
                onFinalSubmit={handleFinalSubmit}
                onGoStep1={() => goToStep(1)}
                onPrev={() => goToStep(2)}
                onGoGallery={() => goToStep(4)}
              />
            )}

            {currentStep === 4 && (
              <Step4PeerGallery
                currentStudent={activeStudent}
                submissions={submissions}
                peerReviews={peerReviews}
                isSyncing={isSyncing}
                onRefreshSync={() => syncFromCloud()}
                onPrev={() => goToStep(3)}
                onSubmitPeerReview={handleSubmitPeerReview}
              />
            )}
          </>
        )}

        {mode === "teacher" && (
          <TeacherDashboard
            submissions={submissions}
            peerReviews={peerReviews}
            gasSettings={gasSettings}
            isSyncing={isSyncing}
            onRefreshSync={() => syncFromCloud()}
            onSaveAiEvaluation={handleSaveAiEvaluation}
            onConfirmGrade={handleConfirmTeacherGrade}
            onOpenSettings={() => setShowSettingsModal(true)}
            onBackToStudent={() =>
              navigateTo(activeStudent ? "student" : "login", activeStudent ? currentStep : 1)
            }
          />
        )}
      </div>

      {showSettingsModal && (
        <IntegrationSettingsModal
          settings={gasSettings}
          onSave={handleSaveGasSettings}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {showAssessmentPlan && (
        <AssessmentPlanModal onClose={() => setShowAssessmentPlan(false)} />
      )}
    </div>
  );
}
