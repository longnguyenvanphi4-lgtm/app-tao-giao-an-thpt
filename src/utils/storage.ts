import type {
  CustomReferenceNote,
  LessonPlan,
  LessonSettings,
  SavedLessonPlanRecord,
} from '../types/lessonPlan.ts';

const LIBRARY_KEY = 'sogiaoan_library_v1';
const PROFILE_KEY = 'sogiaoan_teacher_profile_v1';
const CUSTOM_REFS_KEY = 'sogiaoan_custom_refs_v1';

export interface TeacherProfileDefaults {
  schoolName: string;
  department: string;
  teacherName: string;
}

export function normalizeLegacyPlan(raw: Partial<LessonPlan> & Record<string, unknown>): LessonPlan {
  const rawTemplate = String(raw.template || 'cv5512');
  const template = rawTemplate === 'compact' ? 'compact' : 'cv5512';
  const rawOrientation = String(raw.orientation || 'common');
  const orientation =
    rawOrientation === 'ict' || rawOrientation === 'cs' ? rawOrientation : 'common';

  const activities = Array.isArray(raw.activities)
    ? raw.activities.map((act, idx) => ({
        id: act?.id || `hd-${idx + 1}`,
        phase: act?.phase || 'knowledge',
        periodNumber: Math.max(1, Number(act?.periodNumber) || 1),
        activityType: act?.activityType || 'Lý thuyết',
        title: act?.title || `Hoạt động ${idx + 1}`,
        durationMinutes: Math.max(1, Number(act?.durationMinutes) || 10),
        objective: act?.objective || '',
        content: act?.content || '',
        expectedProduct: act?.expectedProduct || '',
        nlsCodes: Array.isArray(act?.nlsCodes) ? act.nlsCodes.map(String) : [],
        steps: {
          assignTask: act?.steps?.assignTask || '',
          performTask: act?.steps?.performTask || '',
          reportDiscuss: act?.steps?.reportDiscuss || '',
          conclude: act?.steps?.conclude || '',
        },
        differentiationNote: act?.differentiationNote || '',
      }))
    : [];

  return {
    id: String(raw.id || `gp-${Date.now()}`),
    lessonTitle: String(raw.lessonTitle || 'Kế hoạch bài dạy THPT'),
    grade: String(raw.grade || 'Lớp 10'),
    subject: String(raw.subject || 'Tin học'),
    bookSeries: String(raw.bookSeries || 'Kết nối tri thức với cuộc sống'),
    template,
    orientation,
    periods: Math.max(1, Number(raw.periods) || 1),
    minutesPerPeriod: Math.max(35, Number(raw.minutesPerPeriod) || 45),
    totalMinutes: Math.max(
      1,
      Number(raw.totalMinutes) ||
        activities.reduce((sum, a) => sum + (Number(a.durationMinutes) || 0), 0)
    ),
    summary: String(raw.summary || ''),
    schoolName: String(raw.schoolName || ''),
    department: String(raw.department || ''),
    teacherName: String(raw.teacherName || ''),
    date: String(raw.date || new Date().toISOString().slice(0, 10)),
    yccdRef: Array.isArray(raw.yccdRef) ? raw.yccdRef.map(String) : [],
    objectives: {
      knowledge: Array.isArray(raw.objectives?.knowledge) ? raw.objectives.knowledge : [],
      generalCompetencies: Array.isArray(raw.objectives?.generalCompetencies)
        ? raw.objectives.generalCompetencies
        : [],
      specificCompetencies: Array.isArray(raw.objectives?.specificCompetencies)
        ? raw.objectives.specificCompetencies
        : [],
      qualities: Array.isArray(raw.objectives?.qualities) ? raw.objectives.qualities : [],
    },
    digitalCompetencies: Array.isArray(raw.digitalCompetencies) ? raw.digitalCompetencies : [],
    integrateAI: Boolean(raw.integrateAI),
    aiIntegrationNote: typeof raw.aiIntegrationNote === 'string' ? raw.aiIntegrationNote : '',
    materials: {
      teacher: Array.isArray(raw.materials?.teacher) ? raw.materials.teacher : [],
      students: Array.isArray(raw.materials?.students) ? raw.materials.students : [],
    },
    activities,
    nlsAnalysisRows: Array.isArray(raw.nlsAnalysisRows) ? raw.nlsAnalysisRows : [],
    boardOutline: Array.isArray(raw.boardOutline) ? raw.boardOutline : [],
    quickCheck: Array.isArray(raw.quickCheck) ? raw.quickCheck : [],
    homework: Array.isArray(raw.homework) ? raw.homework : [],
    referencesUsed: Array.isArray(raw.referencesUsed) ? raw.referencesUsed.map(String) : [],
    postLessonNotes: String(raw.postLessonNotes || ''),
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

export function loadSavedPlans(): SavedLessonPlanRecord[] {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === 'object' && item.plan)
      .map((item) => ({
        id: String(item.id || item.plan.id),
        savedAt: String(item.savedAt || new Date().toISOString()),
        sourceExcerpt: String(item.sourceExcerpt || ''),
        plan: normalizeLegacyPlan(item.plan),
      }));
  } catch {
    return [];
  }
}

export function savePlanToLibrary(plan: LessonPlan, sourceExcerpt = ''): SavedLessonPlanRecord[] {
  const existing = loadSavedPlans();
  const excerpt = (sourceExcerpt || plan.summary || '').trim().slice(0, 180);
  const record: SavedLessonPlanRecord = {
    id: plan.id,
    plan: { ...plan, updatedAt: new Date().toISOString() },
    savedAt: new Date().toISOString(),
    sourceExcerpt: excerpt,
  };
  const next = [record, ...existing.filter((item) => item.id !== plan.id)].slice(0, 60);
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function deletePlanFromLibrary(id: string): SavedLessonPlanRecord[] {
  const next = loadSavedPlans().filter((item) => item.id !== id);
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function replaceSavedPlans(records: SavedLessonPlanRecord[]): SavedLessonPlanRecord[] {
  const capped = [...records]
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .slice(0, 60);
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(capped));
  } catch {
    // Ignore storage errors
  }
  return capped;
}

export function loadTeacherProfile(): TeacherProfileDefaults {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { schoolName: '', department: '', teacherName: '' };
    const parsed = JSON.parse(raw);
    return {
      schoolName: typeof parsed?.schoolName === 'string' ? parsed.schoolName : '',
      department: typeof parsed?.department === 'string' ? parsed.department : '',
      teacherName: typeof parsed?.teacherName === 'string' ? parsed.teacherName : '',
    };
  } catch {
    return { schoolName: '', department: '', teacherName: '' };
  }
}

export function saveTeacherProfile(
  settings: Pick<LessonSettings, 'schoolName' | 'department' | 'teacherName'>
): void {
  try {
    localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({
        schoolName: settings.schoolName,
        department: settings.department,
        teacherName: settings.teacherName,
      })
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomRefNotes(): CustomReferenceNote[] {
  try {
    const raw = localStorage.getItem(CUSTOM_REFS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomRefNotes(notes: CustomReferenceNote[]): void {
  try {
    localStorage.setItem(CUSTOM_REFS_KEY, JSON.stringify(notes.slice(0, 30)));
  } catch {
    // Ignore storage errors
  }
}
