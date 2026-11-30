export type AppMode = 'login' | 'student' | 'teacher';
export type StudentStep = 1 | 2 | 3 | 4;
export type VisualMode = 'studio' | 'drawing' | 'upload';
export type GarmentPattern = 'solid' | 'vstripe' | 'hstripe' | 'check';

export interface StudentProfile {
  grade?: number;
  classNum: number;
  studentNum: number;
  name: string;
  email?: string;
}

export interface DesignElements {
  line: string[];
  color: string[];
  pattern: string[];
  texture: string[];
  neckline?: string[];
  notes: Record<string, string>;
}

export interface TpoPlan {
  time: string;
  place: string;
  purpose: string;
  selectedTags: string[];
  faceShape?: string;
  bodyTraits: string[];
  customBodyNote: string;
  designElements: DesignElements;
}

export interface StudioGarmentItem {
  id: string;
  templateId: string;
  name: string;
  category: '상의' | '아우터' | '하의' | '신발' | '소품';
  x: number;
  y: number;
  scale: number;
  color: string;
  pattern?: GarmentPattern;
  zIndex: number;
}

export interface EssayParts {
  q1ConceptRecall: string;
  qNecklineFaceMatch?: string;
  q2Counterfactual: string;
  q3IntegratedEssay: string;
}

export interface FormativeQuizResult {
  firstAttemptScore: number;
  firstAttemptWrongTopics: string[];
  passed: boolean;
  answers: Record<string, number>;
  completedAt?: string;
}

export interface AiChecklistItem {
  tpoStatus: string;
  tpoComment: string;
  designStatus: string;
  designComment: string;
  bodyStatus: string;
  bodyComment: string;
  visualStatus: string;
  visualComment: string;
}

export interface AiRecommendation {
  tpoScore: 40 | 30 | 20 | 10;
  logicScore: 30 | 20 | 10;
  visualScore: 30 | 20 | 10;
  conceptUnderstandingSummary: string;
  rationale: string;
  suggestedTeacherComment: string;
}

export interface AiEvaluation {
  checkedAt: string;
  checklist: AiChecklistItem;
  teacherRecommendation: AiRecommendation;
}

export type GradeSpecialStatus =
  | 'normal'
  | 'blank_non_participation'
  | 'absent_regulation'
  | 'infectious_leave';

export interface TeacherGrade {
  tpoScore: 40 | 30 | 20 | 10 | 0;
  logicScore: 30 | 20 | 10 | 0;
  visualScore: 30 | 20 | 10 | 0;
  totalScore: number;
  weightedScore?: number;
  specialStatus?: GradeSpecialStatus;
  teacherComment: string;
  confirmed: boolean;
  confirmedAt?: string;
  classroomSynced?: boolean;
  classroomMatchNote?: string;
  studentEmail?: string;
  reportDocUrl?: string;
  emailSent?: boolean;
  emailRecipient?: string;
}

export interface Submission {
  id: string;
  student: StudentProfile;
  tpoPlan: TpoPlan;
  visualMode: VisualMode;
  studioItems?: StudioGarmentItem[];
  visualImageDataUrl: string;
  essayParts: EssayParts;
  essay: string;
  formativeQuiz?: FormativeQuizResult;
  aiEvaluation?: AiEvaluation;
  teacherGrade?: TeacherGrade;
  submittedAt: string;
  updatedAt: string;
  gasSynced?: boolean;
  gasImageUrl?: string;
}

export interface PeerReview {
  id: string;
  submissionId: string;
  targetClassNum: number;
  targetStudentName: string;
  reviewerClassNum: number;
  reviewerStudentNum: number;
  reviewerName: string;
  tpoFitRating: number;
  designElementRating: number;
  visualQualityRating: number;
  comment: string;
  createdAt: string;
}

export interface GasSettings {
  webAppUrl: string;
  classroomCourseId: string;
  classroomCourseWorkId: string;
  explicitDemoMode?: boolean;
  lastTestedAt?: string;
  lastTestStatus?: 'ok' | 'error';
}

export interface RosterStudent {
  classNum: number;
  studentNum: number;
  name: string;
  email?: string;
}
