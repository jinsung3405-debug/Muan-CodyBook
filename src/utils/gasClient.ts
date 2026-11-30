import { GasSettings, PeerReview, Submission, TeacherGrade } from "../types";

export function isValidGasUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "script.google.com" || parsed.hostname.endsWith(".googleusercontent.com"))
    );
  } catch {
    return false;
  }
}

export function toDisplayableImageUrl(url?: string): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("data:image/")) return trimmed;
  const match = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
  }
  return trimmed;
}

async function callGasEndpoint<T = Record<string, unknown>>(
  url: string,
  method: "GET" | "POST",
  payload?: unknown
): Promise<T> {
  try {
    const proxyRes = await fetch("/api/gas-proxy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, method, payload }),
    });
    const data = (await proxyRes.json()) as T;
    if (proxyRes.ok || (data && typeof data === "object" && "status" in data)) {
      return data;
    }
  } catch {
    // Fallback to direct fetch if local Express proxy is unreachable
  }

  const directRes = await fetch(url, {
    method,
    headers:
      method === "POST" ? { "Content-Type": "text/plain;charset=utf-8" } : undefined,
    body: method === "POST" ? JSON.stringify(payload ?? {}) : undefined,
  });
  return (await directRes.json()) as T;
}

export async function pingGasWebApp(
  webAppUrl: string
): Promise<{ ok: boolean; message: string; spreadsheetUrl?: string }> {
  if (!isValidGasUrl(webAppUrl)) {
    return {
      ok: false,
      message: "올바른 Google Apps Script 웹 앱 URL(https://script.google.com/...)을 입력해 주세요.",
    };
  }

  try {
    const sep = webAppUrl.includes("?") ? "&" : "?";
    const data = await callGasEndpoint<{
      status?: string;
      message?: string;
      spreadsheetUrl?: string;
    }>(`${webAppUrl.trim()}${sep}action=ping`, "GET");

    if (data && data.status === "ok") {
      return {
        ok: true,
        message: data.message || "GAS 웹앱 연결이 정상 확인되었습니다.",
        spreadsheetUrl: data.spreadsheetUrl || undefined,
      };
    }
    return { ok: false, message: data?.message || "응답 형식이 올바르지 않습니다." };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? `연결 실패: ${err.message} (배포 시 액세스 권한을 '모든 사용자'로 설정했는지 확인해 주세요.)`
          : "GAS 연결에 실패했습니다.",
    };
  }
}

export async function sendSubmissionToGas(
  settings: GasSettings,
  submission: Submission
): Promise<{ synced: boolean; imageUrl?: string; message: string }> {
  // Always register to shared server sync so classmates' iPads immediately see it in Step 4
  fetch("/api/sync/submission", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(submission),
  }).catch(() => {});

  if (!isValidGasUrl(settings.webAppUrl)) {
    return { synced: false, message: "로컬 데모 모드로 저장되었습니다." };
  }

  try {
    const result = await callGasEndpoint<{
      status?: string;
      imageUrl?: string;
      message?: string;
    }>(settings.webAppUrl.trim(), "POST", {
      type: "submission",
      data: submission,
    });

    if (result && result.status === "ok") {
      if (result.imageUrl) {
        fetch("/api/sync/submission", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...submission,
            gasSynced: true,
            gasImageUrl: result.imageUrl,
          }),
        }).catch(() => {});
      }
      return {
        synced: true,
        imageUrl: result.imageUrl,
        message: "구글 시트 및 드라이브에 저장되었습니다.",
      };
    }
    return { synced: false, message: result?.message || "GAS 저장 응답 오류" };
  } catch (err) {
    return {
      synced: false,
      message: err instanceof Error ? `GAS 전송 실패(로컬 저장됨): ${err.message}` : "GAS 전송 실패",
    };
  }
}

export async function sendPeerReviewToGas(
  settings: GasSettings,
  review: PeerReview
): Promise<{ synced: boolean; message: string }> {
  fetch("/api/sync/peer-review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(review),
  }).catch(() => {});

  if (!isValidGasUrl(settings.webAppUrl)) {
    return { synced: false, message: "로컬 데모 모드로 기록되었습니다." };
  }

  try {
    const result = await callGasEndpoint<{ status?: string; message?: string }>(
      settings.webAppUrl.trim(),
      "POST",
      {
        type: "peer_review",
        data: review,
      }
    );
    return {
      synced: result?.status === "ok",
      message: result?.message || "동료평가 시트 기록 완료",
    };
  } catch (err) {
    return {
      synced: false,
      message: err instanceof Error ? err.message : "GAS 동료평가 전송 실패",
    };
  }
}

export interface TeacherGradeDeliveryOptions {
  syncClassroom: boolean;
  createDoc: boolean;
  sendEmail: boolean;
}

export async function sendTeacherGradeToGas(
  settings: GasSettings,
  submission: Submission,
  teacherGrade: TeacherGrade,
  studentEmail?: string,
  options: TeacherGradeDeliveryOptions = {
    syncClassroom: true,
    createDoc: true,
    sendEmail: true,
  }
): Promise<{
  synced: boolean;
  classroomSynced: boolean;
  classroomMatchNote?: string;
  resolvedEmail?: string;
  reportDocUrl?: string;
  emailSent?: boolean;
  emailError?: string;
  message: string;
}> {
  fetch("/api/sync/grade", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ submissionId: submission.id, teacherGrade }),
  }).catch(() => {});

  if (!isValidGasUrl(settings.webAppUrl)) {
    return {
      synced: false,
      classroomSynced: false,
      message: "로컬 데모 모드에 최종 성적이 저장되었습니다.",
    };
  }

  const effectiveEmail = (studentEmail ?? submission.student.email ?? "").trim();

  try {
    const result = await callGasEndpoint<{
      status?: string;
      classroomSynced?: boolean;
      classroomMatchNote?: string;
      resolvedEmail?: string;
      reportDocUrl?: string;
      emailSent?: boolean;
      emailError?: string;
      message?: string;
    }>(settings.webAppUrl.trim(), "POST", {
      type: "teacher_grade",
      data: {
        submissionId: submission.id,
        student: {
          ...submission.student,
          email: effectiveEmail || undefined,
        },
        teacherGrade,
        submission: {
          tpoPlan: submission.tpoPlan,
          essayParts: submission.essayParts,
          formativeQuiz: submission.formativeQuiz,
          gasImageUrl: submission.gasImageUrl || "",
          visualImageDataUrl: submission.gasImageUrl
            ? ""
            : submission.visualImageDataUrl || "",
        },
        options,
      },
      classroom: {
        courseId: settings.classroomCourseId.trim(),
        courseWorkId: settings.classroomCourseWorkId.trim(),
      },
    });
    return {
      synced: result?.status === "ok",
      classroomSynced: Boolean(result?.classroomSynced),
      classroomMatchNote: result?.classroomMatchNote || undefined,
      resolvedEmail: result?.resolvedEmail || effectiveEmail || undefined,
      reportDocUrl: result?.reportDocUrl || undefined,
      emailSent: Boolean(result?.emailSent),
      emailError: result?.emailError || undefined,
      message: result?.message || "최종 성적 반영 완료",
    };
  } catch (err) {
    return {
      synced: false,
      classroomSynced: false,
      message: err instanceof Error ? err.message : "GAS 성적 전송 실패",
    };
  }
}

function normalizeSyncedSubmission(raw: Record<string, unknown>): Submission | null {
  if (!raw || typeof raw.id !== "string" || !raw.id) return null;

  // Support both full Submission shape (new Code.gs / /api/sync) and legacy minimal list items
  const studentRaw = (raw.student as Record<string, unknown> | undefined) || {};
  const classNum = Number(studentRaw.classNum ?? raw.classNum ?? 1);
  const studentNum = Number(studentRaw.studentNum ?? raw.studentNum ?? 1);
  const name = String(studentRaw.name ?? raw.name ?? "").trim();
  if (!name) return null;

  const rawTpoSummary = typeof raw.tpoSummary === "string" ? raw.tpoSummary : "";
  const tpoParts = rawTpoSummary ? rawTpoSummary.split(" / ") : [];
  const rawTpo = raw.tpoPlan as Submission["tpoPlan"] | undefined;
  const tpoPlan: Submission["tpoPlan"] = rawTpo
    ? {
        ...rawTpo,
        faceShape: rawTpo.faceShape || "",
        designElements: {
          line: Array.isArray(rawTpo.designElements?.line) ? rawTpo.designElements.line : [],
          color: Array.isArray(rawTpo.designElements?.color) ? rawTpo.designElements.color : [],
          pattern: Array.isArray(rawTpo.designElements?.pattern) ? rawTpo.designElements.pattern : [],
          texture: Array.isArray(rawTpo.designElements?.texture) ? rawTpo.designElements.texture : [],
          neckline: Array.isArray(rawTpo.designElements?.neckline) ? rawTpo.designElements.neckline : [],
          notes: rawTpo.designElements?.notes || {},
        },
      }
    : {
        time: tpoParts[0] || "",
        place: tpoParts[1] || "",
        purpose: tpoParts[2] || "",
        selectedTags: [],
        faceShape: "",
        bodyTraits: [],
        customBodyNote: "",
        designElements: { line: [], color: [], pattern: [], texture: [], neckline: [], notes: {} },
      };

  const rawEssayParts = raw.essayParts as Submission["essayParts"] | undefined;
  const essayParts: Submission["essayParts"] = rawEssayParts
    ? {
        q1ConceptRecall: rawEssayParts.q1ConceptRecall || "",
        qNecklineFaceMatch: rawEssayParts.qNecklineFaceMatch || "",
        q2Counterfactual: rawEssayParts.q2Counterfactual || "",
        q3IntegratedEssay: rawEssayParts.q3IntegratedEssay || (typeof raw.essay === "string" ? raw.essay : ""),
      }
    : {
        q1ConceptRecall: "",
        qNecklineFaceMatch: "",
        q2Counterfactual: "",
        q3IntegratedEssay: typeof raw.essay === "string" ? raw.essay : "",
      };

  const rawImg =
    (typeof raw.visualImageDataUrl === "string" && raw.visualImageDataUrl) ||
    (typeof raw.gasImageUrl === "string" && raw.gasImageUrl) ||
    (typeof raw.imageUrl === "string" && raw.imageUrl) ||
    "";

  return {
    id: raw.id,
    student: {
      grade: Number(studentRaw.grade ?? 1),
      classNum,
      studentNum,
      name,
      email: typeof studentRaw.email === "string" ? studentRaw.email : undefined,
    },
    tpoPlan,
    visualMode: (raw.visualMode as Submission["visualMode"]) || "studio",
    studioItems: Array.isArray(raw.studioItems)
      ? (raw.studioItems as Submission["studioItems"])
      : undefined,
    visualImageDataUrl: toDisplayableImageUrl(rawImg),
    essayParts,
    essay: typeof raw.essay === "string" ? raw.essay : essayParts.q3IntegratedEssay || "",
    formativeQuiz: raw.formativeQuiz as Submission["formativeQuiz"],
    aiEvaluation: raw.aiEvaluation as Submission["aiEvaluation"],
    teacherGrade: raw.teacherGrade as Submission["teacherGrade"],
    submittedAt: String(raw.submittedAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || raw.submittedAt || new Date().toISOString()),
    gasSynced: Boolean(raw.gasSynced ?? true),
    gasImageUrl:
      (typeof raw.gasImageUrl === "string" && raw.gasImageUrl) ||
      (typeof raw.imageUrl === "string" && raw.imageUrl) ||
      undefined,
  };
}

export async function fetchCloudSyncData(settings: GasSettings): Promise<{
  submissions: Submission[];
  peerReviews: PeerReview[];
  gasConnected: boolean;
}> {
  const mergedSubMap = new Map<string, Submission>();
  const mergedReviewMap = new Map<string, PeerReview>();
  let gasConnected = false;

  // 1) Fetch shared server sync store (instant cross-iPad sync)
  try {
    const syncRes = await fetch("/api/sync");
    if (syncRes.ok) {
      const syncData = (await syncRes.json()) as {
        submissions?: Record<string, unknown>[];
        peerReviews?: PeerReview[];
      };
      if (Array.isArray(syncData.submissions)) {
        for (const item of syncData.submissions) {
          const norm = normalizeSyncedSubmission(item);
          if (norm) mergedSubMap.set(norm.id, norm);
        }
      }
      if (Array.isArray(syncData.peerReviews)) {
        for (const r of syncData.peerReviews) {
          if (r && r.id) mergedReviewMap.set(r.id, r);
        }
      }
    }
  } catch {
    // ignore server sync error
  }

  // 2) Fetch Google Sheets / Apps Script action=list
  if (isValidGasUrl(settings.webAppUrl)) {
    try {
      const sep = settings.webAppUrl.includes("?") ? "&" : "?";
      const gasData = await callGasEndpoint<{
        status?: string;
        submissions?: Record<string, unknown>[];
        peerReviews?: PeerReview[];
      }>(`${settings.webAppUrl.trim()}${sep}action=list`, "GET");

      if (gasData && gasData.status === "ok") {
        gasConnected = true;
        if (Array.isArray(gasData.submissions)) {
          for (const item of gasData.submissions) {
            const norm = normalizeSyncedSubmission(item);
            if (!norm) continue;
            const existing = mergedSubMap.get(norm.id);
            if (!existing) {
              mergedSubMap.set(norm.id, norm);
            } else {
              // Merge: keep richer local/server image or fields if GAS row is legacy minimal
              mergedSubMap.set(norm.id, {
                ...existing,
                ...norm,
                tpoPlan:
                  norm.tpoPlan.designElements.line.length > 0 ||
                  (norm.tpoPlan.designElements.neckline?.length ?? 0) > 0 ||
                  Boolean(norm.tpoPlan.faceShape) ||
                  norm.tpoPlan.time ||
                  norm.tpoPlan.place
                    ? norm.tpoPlan
                    : existing.tpoPlan,
                essayParts:
                  norm.essayParts.q1ConceptRecall ||
                  norm.essayParts.qNecklineFaceMatch ||
                  norm.essayParts.q3IntegratedEssay
                    ? norm.essayParts
                    : existing.essayParts,
                visualImageDataUrl: existing.visualImageDataUrl?.startsWith("data:image/")
                  ? existing.visualImageDataUrl
                  : norm.visualImageDataUrl || existing.visualImageDataUrl,
                teacherGrade: norm.teacherGrade || existing.teacherGrade,
              });
            }
          }
        }
        if (Array.isArray(gasData.peerReviews)) {
          for (const r of gasData.peerReviews) {
            if (r && r.id) mergedReviewMap.set(r.id, r);
          }
        }
      }
    } catch {
      // ignore GAS list error
    }
  }

  return {
    submissions: Array.from(mergedSubMap.values()),
    peerReviews: Array.from(mergedReviewMap.values()),
    gasConnected,
  };
}
