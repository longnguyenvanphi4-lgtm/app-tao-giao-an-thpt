import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { LessonPlan, SavedLessonPlanRecord } from '../types/lessonPlan.ts';
import { normalizeLegacyPlan } from '../utils/storage.ts';
import { db, handleFirestoreError, OperationType } from './firebase.ts';

export interface CloudUserProfile {
  uid: string;
  email: string;
  displayName: string;
  teacherName: string;
  schoolName: string;
  department: string;
  linkedProviders: string[];
}

export function sanitizeDocId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `plan-${Date.now()}`;
}

function clamp(str: string | undefined | null, maxLen: number): string {
  return String(str || '').trim().slice(0, maxLen);
}

function sanitizePlanForCloud(plan: LessonPlan): LessonPlan {
  const safeId = sanitizeDocId(plan.id);
  const periods = Math.min(20, Math.max(1, Number(plan.periods) || 1));
  const minutesPerPeriod = Math.min(180, Math.max(15, Number(plan.minutesPerPeriod) || 45));
  const totalMinutes = Math.min(
    2000,
    Math.max(1, Number(plan.totalMinutes) || periods * minutesPerPeriod)
  );
  const template = plan.template === 'compact' ? 'compact' : 'cv5512';
  const orientation =
    plan.orientation === 'ict' || plan.orientation === 'cs' ? plan.orientation : 'common';

  return {
    id: safeId,
    lessonTitle: clamp(plan.lessonTitle || 'Kế hoạch bài dạy THPT', 240),
    grade: clamp(plan.grade || 'Lớp 10', 40),
    subject: clamp(plan.subject || 'Tin học', 80),
    bookSeries: clamp(plan.bookSeries || 'Kết nối tri thức với cuộc sống', 120),
    template,
    orientation,
    periods,
    minutesPerPeriod,
    totalMinutes,
    summary: clamp(plan.summary, 1500),
    schoolName: clamp(plan.schoolName, 200),
    department: clamp(plan.department, 160),
    teacherName: clamp(plan.teacherName, 120),
    date: clamp(plan.date || new Date().toISOString().slice(0, 10), 40),
    yccdRef: (plan.yccdRef || []).slice(0, 40).map((s) => clamp(s, 600)),
    objectives: {
      knowledge: (plan.objectives?.knowledge || []).slice(0, 20).map((s) => clamp(s, 600)),
      generalCompetencies: (plan.objectives?.generalCompetencies || [])
        .slice(0, 20)
        .map((s) => clamp(s, 600)),
      specificCompetencies: (plan.objectives?.specificCompetencies || [])
        .slice(0, 20)
        .map((s) => clamp(s, 600)),
      qualities: (plan.objectives?.qualities || []).slice(0, 20).map((s) => clamp(s, 600)),
    },
    digitalCompetencies: (plan.digitalCompetencies || []).slice(0, 40).map((item) => ({
      code: clamp(item.code, 40),
      description: clamp(item.description, 500),
    })),
    integrateAI: Boolean(plan.integrateAI),
    aiIntegrationNote: clamp(plan.aiIntegrationNote, 2000),
    materials: {
      teacher: (plan.materials?.teacher || []).slice(0, 20).map((s) => clamp(s, 300)),
      students: (plan.materials?.students || []).slice(0, 20).map((s) => clamp(s, 300)),
    },
    activities: (plan.activities || []).slice(0, 20).map((act, idx) => ({
      id: clamp(act.id || `hd-${idx + 1}`, 60),
      phase: act.phase || 'knowledge',
      periodNumber: Math.min(20, Math.max(1, Number(act.periodNumber) || 1)),
      activityType: act.activityType || 'Lý thuyết',
      title: clamp(act.title || `Hoạt động ${idx + 1}`, 240),
      durationMinutes: Math.min(240, Math.max(1, Number(act.durationMinutes) || 10)),
      objective: clamp(act.objective, 1200),
      content: clamp(act.content, 2000),
      expectedProduct: clamp(act.expectedProduct, 1500),
      nlsCodes: (act.nlsCodes || []).slice(0, 20).map((c) => clamp(c, 40)),
      steps: {
        assignTask: clamp(act.steps?.assignTask, 2000),
        performTask: clamp(act.steps?.performTask, 2000),
        reportDiscuss: clamp(act.steps?.reportDiscuss, 2000),
        conclude: clamp(act.steps?.conclude, 2000),
      },
      differentiationNote: clamp(act.differentiationNote, 1000),
    })),
    nlsAnalysisRows: (plan.nlsAnalysisRows || []).slice(0, 25).map((row) => ({
      activityTitle: clamp(row.activityTitle, 240),
      teachingOrg: clamp(row.teachingOrg, 1500),
      nlsSummary: clamp(row.nlsSummary, 1500),
    })),
    boardOutline: (plan.boardOutline || []).slice(0, 60).map((s) => clamp(s, 400)),
    quickCheck: (plan.quickCheck || []).slice(0, 25).map((q) => ({
      question: clamp(q.question, 800),
      answer: clamp(q.answer, 1200),
      level: clamp(q.level, 80),
    })),
    homework: (plan.homework || []).slice(0, 30).map((s) => clamp(s, 500)),
    referencesUsed: (plan.referencesUsed || []).slice(0, 30).map((s) => clamp(s, 300)),
    postLessonNotes: clamp(plan.postLessonNotes, 4000),
    createdAt: clamp(plan.createdAt || new Date().toISOString(), 64),
    updatedAt: clamp(plan.updatedAt || new Date().toISOString(), 64),
  };
}

export async function loadCloudUserProfile(uid: string): Promise<CloudUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid || uid),
      email: String(data.email || ''),
      displayName: String(data.displayName || ''),
      teacherName: String(data.teacherName || ''),
      schoolName: String(data.schoolName || ''),
      department: String(data.department || ''),
      linkedProviders: Array.isArray(data.linkedProviders)
        ? data.linkedProviders.map(String).slice(0, 5)
        : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertCloudUserProfile(profile: CloudUserProfile): Promise<void> {
  const path = `users/${profile.uid}`;
  const ref = doc(db, 'users', profile.uid);
  const safePayload = {
    email: clamp(profile.email, 200),
    displayName: clamp(profile.displayName, 120),
    teacherName: clamp(profile.teacherName, 120),
    schoolName: clamp(profile.schoolName, 200),
    department: clamp(profile.department, 160),
    linkedProviders: (profile.linkedProviders || []).slice(0, 5).map((p) => clamp(p, 40)),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        ...safePayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: profile.uid,
        ...safePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCloudPlans(uid: string): Promise<SavedLessonPlanRecord[]> {
  const path = `users/${uid}/lessonPlans`;
  try {
    const q = query(
      collection(db, 'users', uid, 'lessonPlans'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const records: SavedLessonPlanRecord[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data && data.plan && typeof data.plan === 'object') {
        const plan = normalizeLegacyPlan(data.plan as Record<string, unknown>);
        records.push({
          id: String(data.planId || docSnap.id),
          savedAt: String(data.savedAt || new Date().toISOString()),
          sourceExcerpt: String(data.sourceExcerpt || ''),
          plan,
        });
      }
    });
    records.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudPlan(
  uid: string,
  plan: LessonPlan,
  sourceExcerpt = ''
): Promise<void> {
  const planId = sanitizeDocId(plan.id);
  const path = `users/${uid}/lessonPlans/${planId}`;
  const ref = doc(db, 'users', uid, 'lessonPlans', planId);
  const cleanPlan = sanitizePlanForCloud({ ...plan, id: planId });
  const savedAt = new Date().toISOString();
  const excerpt = clamp(sourceExcerpt || cleanPlan.summary || '', 250);

  const mutableFields = {
    lessonTitle: cleanPlan.lessonTitle,
    grade: cleanPlan.grade,
    subject: cleanPlan.subject,
    sourceExcerpt: excerpt,
    savedAt,
    plan: cleanPlan,
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        planId,
        ...mutableFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudPlan(uid: string, planId: string): Promise<void> {
  const safeId = sanitizeDocId(planId);
  const path = `users/${uid}/lessonPlans/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'lessonPlans', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
