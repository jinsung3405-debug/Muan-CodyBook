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
    const res = await fetch(`${webAppUrl.trim()}${sep}action=ping`, {
      method: "GET",
    });
    const data = await res.json();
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
  if (!isValidGasUrl(settings.webAppUrl)) {
    return { synced: false, message: "로컬 데모 모드로 저장되었습니다." };
  }

  try {
    const res = await fetch(settings.webAppUrl.trim(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        type: "submission",
        data: submission,
      }),
    });
    const result = await res.json();
    if (result && result.status === "ok") {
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
  if (!isValidGasUrl(settings.webAppUrl)) {
    return { synced: false, message: "로컬 데모 모드로 기록되었습니다." };
  }

  try {
    const res = await fetch(settings.webAppUrl.trim(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        type: "peer_review",
        data: review,
      }),
    });
    const result = await res.json();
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
  if (!isValidGasUrl(settings.webAppUrl)) {
    return {
      synced: false,
      classroomSynced: false,
      message: "로컬 데모 모드에 최종 성적이 저장되었습니다.",
    };
  }

  const effectiveEmail = (studentEmail ?? submission.student.email ?? "").trim();

  try {
    const res = await fetch(settings.webAppUrl.trim(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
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
      }),
    });
    const result = await res.json();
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
