export type LessonTemplateId = 'cv5512' | 'compact';
export type OrientationId = 'common' | 'ict' | 'cs';
export type ActivityType = 'Lý thuyết' | 'Thực hành' | 'Thảo luận / Dự án';

export interface UploadedTextbookFile {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
  previewUrl?: string;
}

export interface LessonSettings {
  schoolName: string;
  department: string;
  teacherName: string;
  date: string;
  grade: string;
  subject: string;
  bookSeries: string;
  template: LessonTemplateId;
  orientation: OrientationId;
  periods: number;
  minutesPerPeriod: number;
  focusMethods: string[];
  selectedLessonId: string;
  selectedNlsCodes: string[];
  integrateAI: boolean;
  extraNotes: string;
}

export interface ActivitySteps {
  assignTask: string;
  performTask: string;
  reportDiscuss: string;
  conclude: string;
}

export interface LessonActivity {
  id: string;
  phase: 'warmup' | 'knowledge' | 'practice' | 'application';
  periodNumber?: number;
  activityType?: ActivityType;
  title: string;
  durationMinutes: number;
  objective: string;
  content: string;
  expectedProduct: string;
  nlsCodes: string[];
  steps: ActivitySteps;
  differentiationNote: string;
}

export interface QuickCheckQuestion {
  question: string;
  answer: string;
  level: string;
}

export interface DigitalCompetencyItem {
  code: string;
  description: string;
}

export interface NlsAnalysisRow {
  activityTitle: string;
  teachingOrg: string;
  nlsSummary: string;
}

export interface LessonPlan {
  id: string;
  lessonTitle: string;
  grade: string;
  subject: string;
  bookSeries: string;
  template: LessonTemplateId;
  orientation: OrientationId;
  periods: number;
  minutesPerPeriod: number;
  totalMinutes: number;
  summary: string;
  schoolName: string;
  department: string;
  teacherName: string;
  date: string;
  yccdRef: string[];
  objectives: {
    knowledge: string[];
    generalCompetencies: string[];
    specificCompetencies: string[];
    qualities: string[];
  };
  digitalCompetencies: DigitalCompetencyItem[];
  integrateAI: boolean;
  aiIntegrationNote: string;
  materials: {
    teacher: string[];
    students: string[];
  };
  activities: LessonActivity[];
  nlsAnalysisRows: NlsAnalysisRow[];
  boardOutline: string[];
  quickCheck: QuickCheckQuestion[];
  homework: string[];
  referencesUsed: string[];
  postLessonNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedLessonPlanRecord {
  id: string;
  plan: LessonPlan;
  savedAt: string;
  sourceExcerpt: string;
}

export interface CustomReferenceNote {
  id: string;
  title: string;
  sourceRef: string;
  content: string;
  createdAt: string;
}

export interface TextbookSample {
  id: string;
  label: string;
  subject: string;
  grade: string;
  bookSeries: string;
  periods: number;
  minutesPerPeriod: number;
  template: LessonTemplateId;
  orientation: OrientationId;
  selectedLessonId?: string;
  suggestedNlsCodes?: string[];
  excerpt: string;
  content: string;
}

export const PHASE_LABELS: Record<LessonActivity['phase'], string> = {
  warmup: 'Khởi động',
  knowledge: 'Kiến thức mới',
  practice: 'Luyện tập',
  application: 'Vận dụng',
};

export const ORIENTATION_INFO: Record<
  OrientationId,
  { label: string; shortLabel: string; description: string }
> = {
  common: {
    label: 'Nội dung dùng chung',
    shortLabel: 'Dùng chung',
    description: 'Áp dụng cho cả lớp THPT, không phân nhánh chuyên sâu.',
  },
  ict: {
    label: 'Tin học ứng dụng (ICT)',
    shortLabel: 'ICT',
    description: 'Ưu tiên thực hành tạo sản phẩm số (~50% thời lượng thực hành).',
  },
  cs: {
    label: 'Khoa học máy tính (CS)',
    shortLabel: 'CS',
    description: 'Chú trọng nguyên lí, thuật toán, cấu trúc dữ liệu (~35% thực hành).',
  },
};

export const TEMPLATE_INFO: Record<
  LessonTemplateId,
  { name: string; shortLabel: string; description: string }
> = {
  cv5512: {
    name: 'Công văn 5512/BGDĐT-GDTrH (THPT)',
    shortLabel: 'CV 5512',
    description: 'Đầy đủ 4 hoạt động, 4 bước tổ chức và bảng phân tích phát triển năng lực số.',
  },
  compact: {
    name: 'Bản rút gọn (THPT)',
    shortLabel: 'Rút gọn',
    description: 'Cô đọng trọng tâm và mã NLS, tiện cầm theo lên lớp hoặc dùng cho tiết ôn tập.',
  },
};
