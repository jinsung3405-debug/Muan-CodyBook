import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "12mb" }));

interface AiFeedbackPayload {
  student: {
    classNum: number;
    studentNum: number;
    name: string;
  };
  tpoPlan: {
    time: string;
    place: string;
    purpose: string;
    selectedTags: string[];
    bodyTraits: string[];
    customBodyNote: string;
    designElements: {
      line: string[];
      color: string[];
      pattern: string[];
      texture: string[];
      notes: Record<string, string>;
    };
  };
  visualMode: string;
  visualImageDataUrl: string;
  essayParts?: {
    q1ConceptRecall?: string;
    q2Counterfactual?: string;
    q3IntegratedEssay?: string;
  };
  essay: string;
  formativeQuiz?: {
    firstAttemptScore: number;
    firstAttemptWrongTopics: string[];
    passed: boolean;
  };
}

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function parseBase64Image(dataUrl: string): { mimeType: string; data: string } | null {
  if (!dataUrl || typeof dataUrl !== "string") return null;
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  return {
    mimeType: match[1],
    data: match[2],
  };
}

const GAS_CONFIG_PATH = path.resolve(__dirname, "src/data/gasConfig.json");

interface ServerGasSettings {
  webAppUrl: string;
  classroomCourseId: string;
  classroomCourseWorkId: string;
}

function readServerGasSettings(): ServerGasSettings {
  try {
    if (fs.existsSync(GAS_CONFIG_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(GAS_CONFIG_PATH, "utf-8"));
      return {
        webAppUrl: typeof parsed.webAppUrl === "string" ? parsed.webAppUrl : "",
        classroomCourseId:
          typeof parsed.classroomCourseId === "string" ? parsed.classroomCourseId : "",
        classroomCourseWorkId:
          typeof parsed.classroomCourseWorkId === "string" ? parsed.classroomCourseWorkId : "",
      };
    }
  } catch {
    // ignore read error
  }
  return { webAppUrl: "", classroomCourseId: "", classroomCourseWorkId: "" };
}

let cachedGasSettings: ServerGasSettings = readServerGasSettings();

app.get("/api/gas-settings", (_req, res) => {
  res.json(cachedGasSettings);
});

app.post("/api/gas-settings", (req, res) => {
  try {
    const webAppUrl = typeof req.body?.webAppUrl === "string" ? req.body.webAppUrl.trim() : "";
    const classroomCourseId =
      typeof req.body?.classroomCourseId === "string" ? req.body.classroomCourseId.trim() : "";
    const classroomCourseWorkId =
      typeof req.body?.classroomCourseWorkId === "string"
        ? req.body.classroomCourseWorkId.trim()
        : "";

    if (webAppUrl) {
      let valid = false;
      try {
        const u = new URL(webAppUrl);
        valid =
          u.protocol === "https:" &&
          (u.hostname === "script.google.com" || u.hostname.endsWith(".googleusercontent.com"));
      } catch {
        valid = false;
      }
      if (!valid) {
        return res.status(400).json({ error: "올바른 Google Apps Script 웹앱 URL이 아닙니다." });
      }
    }

    cachedGasSettings = { webAppUrl, classroomCourseId, classroomCourseWorkId };
    try {
      fs.writeFileSync(GAS_CONFIG_PATH, JSON.stringify(cachedGasSettings, null, 2) + "\n", "utf-8");
    } catch {
      // read-only container fallback uses in-memory cachedGasSettings
    }
    return res.json({ ok: true, settings: cachedGasSettings });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : "설정 저장 오류" });
  }
});

app.post("/api/ai-feedback", async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY가 설정되지 않았습니다. AI Studio의 Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.",
      });
    }

    const body = req.body as AiFeedbackPayload;
    if (!body || !body.student || !body.tpoPlan) {
      return res.status(400).json({ error: "분석에 필요한 코디북 데이터가 올바르지 않습니다." });
    }

    const q1 = (body.essayParts?.q1ConceptRecall || "").trim().slice(0, 1500);
    const q2 = (body.essayParts?.q2Counterfactual || "").trim().slice(0, 1500);
    const q3 = (body.essayParts?.q3IntegratedEssay || body.essay || "").trim().slice(0, 2500);
    const parsedImage = parseBase64Image(body.visualImageDataUrl);

    const noteSpecs: Array<{ key: "line" | "color" | "pattern" | "texture"; label: string }> = [
      { key: "line", label: "선" },
      { key: "color", label: "색" },
      { key: "pattern", label: "무늬" },
      { key: "texture", label: "재질" },
    ];
    const missingNotes = noteSpecs
      .filter((s) => !(body.tpoPlan.designElements?.notes?.[s.key] || "").trim())
      .map((s) => s.label);
    const filledNoteCount = 4 - missingNotes.length;

    const systemInstruction = `당신은 대한민국 중학교 1학년 기술·가정(가정 영역) 교사입니다.
교사가 수행평가 '나만의 코디북 만들기'(반영 비율 40%) 채점을 진행할 때 활용할 수 있도록 학생 제출물을 공식 루브릭 기준으로 사전 분석해 주세요.

성취기준:
- [9기가01-02] 의생활이 청소년기 성장과 건강에 미치는 영향을 탐색하고 성장과 건강을 위해 바람직한 의생활 실천 방안을 탐색하여 실천한다.
- [9기가01-04] 의복 디자인의 요소(선·색·무늬·재질)를 적용한 개성 있는 옷차림을 통해 자신을 긍정적으로 표현하고 때와 장소·시간(TPO)을 고려한 옷차림을 탐색하여 타인을 배려하는 의생활을 실천한다.

채점 기준 (만점 100점 / 기본점수 30점 / 백지·자발적 미참여 10점):
1) TPO 적용 (40점): 3가지 조건(① TPO 고려, ② 의복 디자인 요소[선·색·무늬·재질], ③ 체형 보완) 반영 정도에 따라
   - 40점: 3가지 조건 모두 우수하게 표현함
   - 30점: 3가지 조건 중 2가지만 적절히 반영하고 1가지 미흡함
   - 20점: 3가지 조건 중 1가지만 적절히 반영하고 2가지 미흡함
   - 10점: 3가지 조건 모두 반영되지 않거나 미완성됨
2) 선정 이유 및 논리성 (30점): Q1(개념 원리 인출), Q2(반대 상황 역추론), Q3(TPO·체형·개념 통합 서술)를 통해 개념을 정확히 이해하고 논리적으로 연결했는지 평가
   - 30점: 선택한 이유를 자신의 체형과 배운 개념(의복 디자인 요소)에 연결하여 구체적이고 논리적으로 서술함 (Q1/Q2 개념 이해 우수)
   - 20점: 선택 이유를 서술하였으나, 자신의 특성이나 배운 개념과의 연결고리가 다소 부족하고 단순한 취향 위주로 서술함
   - 10점: 선택 이유에 대한 서술이 거의 없거나, 논리적 근거 없는 단답형으로 작성함
3) 시각화 및 완성도 (30점):
   - 30점: 기획한 옷차림을 그림, 사진 등을 활용해 알아보기 쉽고 깔끔하게 시각화함
   - 20점: 기획한 옷차림을 시각화하였으나 다소 알아보기 어렵거나 정성이 부족함
   - 10점: 시각 자료가 없거나 형태를 알아보기 힘들 정도로 성의가 없음

추가 감점 규칙 및 교사 지원 지침:
- 1단계에서 선·색·무늬·재질 각 요소의 특징 메모를 작성하지 않은 경우 감점 요인입니다. 누락된 요소가 있으면 'designComment'와 'rationale'에 감점 사유를 명시하고 TPO 적용 또는 논리성 점수에 반영하세요.
- 마무리 형성평가 5문항의 1차 시도에서 오답이 있는 경우(5점 미만), 해당 영역의 개념 이해 부족 여부를 'conceptUnderstandingSummary'에 반영하고 필요 시 감점 사유로 안내하세요.
- Q1·Q2 분석을 'conceptUnderstandingSummary'에 정리하고, 'suggestedTeacherComment'에는 교사가 피드백에 바로 쓸 1~2문장 총평을 작성하세요.`;

    const quizText = body.formativeQuiz
      ? `1차 시도 ${body.formativeQuiz.firstAttemptScore}/5점 (${
          body.formativeQuiz.firstAttemptWrongTopics?.length
            ? `1차 오답 영역: ${body.formativeQuiz.firstAttemptWrongTopics.join(", ")}`
            : "1차 전 문항 정답"
        })`
      : "형성평가 기록 없음";

    const promptText = `다음 중학교 1학년 학생의 코디북 제출물을 채점 기준에 따라 교사용으로 사전 분석해 주세요.

[학생 정보]
${body.student.classNum}반 ${body.student.studentNum}번 ${body.student.name}

[1단계. 조건 분석 및 TPO 기획]
- 시간(Time): ${body.tpoPlan.time || "(미입력)"}
- 장소(Place): ${body.tpoPlan.place || "(미입력)"}
- 활동 목적(Occasion): ${body.tpoPlan.purpose || "(미입력)"}
- 내 체형 및 특성: ${[...(body.tpoPlan.bodyTraits || []), body.tpoPlan.customBodyNote].filter(Boolean).join(", ") || "(미입력)"}
- 의복 디자인 요소:
  · 선: ${body.tpoPlan.designElements?.line?.join(", ") || "(미선택)"} | 특징 메모: ${body.tpoPlan.designElements?.notes?.line || "(미작성)"}
  · 색: ${body.tpoPlan.designElements?.color?.join(", ") || "(미선택)"} | 특징 메모: ${body.tpoPlan.designElements?.notes?.color || "(미작성)"}
  · 무늬: ${body.tpoPlan.designElements?.pattern?.join(", ") || "(미선택)"} | 특징 메모: ${body.tpoPlan.designElements?.notes?.pattern || "(미작성)"}
  · 재질: ${body.tpoPlan.designElements?.texture?.join(", ") || "(미선택)"} | 특징 메모: ${body.tpoPlan.designElements?.notes?.texture || "(미작성)"}
  · 디자인 특징 작성 현황: ${filledNoteCount}/4 완료${missingNotes.length > 0 ? ` (미작성 감점 대상: ${missingNotes.join(", ")})` : ""}

[2단계. 디지털 코디북 시각화]
- 제작 방식: ${body.visualMode || "미선택"}
- 시각 자료 첨부 여부: ${parsedImage ? "이미지 첨부됨 (첨부 이미지 함께 평가)" : "이미지 없음"}

[3단계. 개념 원리 인출 · 선정 이유 · 형성평가]
- Q1 [개념 원리 인출 - 착시 효과·기능적 특징]: ${q1 || "(미작성)"}
- Q2 [역질문 추론 - 반대 디자인 요소 선택 시 문제점]: ${q2 || "(미작성)"}
- Q3 [코디 선정 이유 최종 통합 서술]: ${q3 || "(미작성)"}
- 마무리 형성평가 5문항: ${quizText}`;

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: promptText },
    ];
    if (parsedImage) {
      parts.push({ inlineData: parsedImage });
    }

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            checklist: {
              type: Type.OBJECT,
              properties: {
                tpoStatus: { type: Type.STRING, description: "충족 또는 보완 필요" },
                tpoComment: { type: Type.STRING, description: "TPO 고려 여부 평가" },
                designStatus: { type: Type.STRING, description: "충족 또는 보완 필요" },
                designComment: { type: Type.STRING, description: "의복 디자인 요소 적용 및 Q1 개념 인출 평가" },
                bodyStatus: { type: Type.STRING, description: "충족 또는 보완 필요" },
                bodyComment: { type: Type.STRING, description: "체형 보완·성장 건강 연결 여부 평가" },
                visualStatus: { type: Type.STRING, description: "충족 또는 보완 필요" },
                visualComment: { type: Type.STRING, description: "시각화 완성도 평가" },
              },
              required: [
                "tpoStatus",
                "tpoComment",
                "designStatus",
                "designComment",
                "bodyStatus",
                "bodyComment",
                "visualStatus",
                "visualComment",
              ],
            },
            teacherRecommendation: {
              type: Type.OBJECT,
              properties: {
                tpoScore: { type: Type.INTEGER, description: "40, 30, 20, 10 중 하나" },
                logicScore: { type: Type.INTEGER, description: "30, 20, 10 중 하나" },
                visualScore: { type: Type.INTEGER, description: "30, 20, 10 중 하나" },
                conceptUnderstandingSummary: {
                  type: Type.STRING,
                  description: "Q1(개념 인출)과 Q2(역질문 추론)를 바탕으로 한 학생 개념 이해도 분석",
                },
                rationale: {
                  type: Type.STRING,
                  description: "영역별(TPO/논리성/시각화) 추천 점수 근거 요약",
                },
                suggestedTeacherComment: {
                  type: Type.STRING,
                  description: "교사 총평/관찰 메모 초안",
                },
              },
              required: [
                "tpoScore",
                "logicScore",
                "visualScore",
                "conceptUnderstandingSummary",
                "rationale",
                "suggestedTeacherComment",
              ],
            },
          },
          required: ["checklist", "teacherRecommendation"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      return res.status(502).json({ error: "AI 응답이 비어 있습니다. 잠시 후 다시 시도해 주세요." });
    }

    const parsed = JSON.parse(jsonText);
    return res.json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI 분석 중 오류가 발생했습니다.";
    console.error("AI feedback error:", error);
    return res.status(500).json({ error: message });
  }
});

async function startServer() {
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
