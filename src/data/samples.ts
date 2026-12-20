import type { LessonSettings, TextbookSample } from '../types/lessonPlan.ts';
import { VERIFIED_TEXTBOOK_SAMPLES } from './thptFramework.ts';

export const SUBJECTS = [
  'Tin học',
  'Công nghệ',
  'Toán',
  'Ngữ văn',
  'Tiếng Anh',
  'Vật lí',
  'Hóa học',
  'Sinh học',
  'Lịch sử',
  'Địa lí',
  'Giáo dục kinh tế và pháp luật',
  'Giáo dục quốc phòng và an ninh',
  'Hoạt động trải nghiệm, hướng nghiệp',
];

export const GRADES = ['Lớp 10', 'Lớp 11', 'Lớp 12'];

export const BOOK_SERIES = [
  'Kết nối tri thức với cuộc sống',
  'Chân trời sáng tạo',
  'Cánh Diều',
  'Bộ sách khác / Tài liệu riêng',
];

export const FOCUS_METHODS = [
  'Dạy học hợp tác nhóm',
  'Giải quyết vấn đề',
  'Dạy học thực hành / dự án',
  'Phân hóa học sinh THPT',
  'Liên hệ thực tiễn & hướng nghiệp',
  'Tích hợp học liệu số',
];

export const DEFAULT_SETTINGS: LessonSettings = {
  schoolName: '',
  department: 'Tổ Tin học',
  teacherName: '',
  date: new Date().toISOString().slice(0, 10),
  grade: 'Lớp 10',
  subject: 'Tin học',
  bookSeries: 'Kết nối tri thức với cuộc sống',
  template: 'cv5512',
  orientation: 'common',
  periods: 2,
  minutesPerPeriod: 45,
  focusMethods: ['Giải quyết vấn đề', 'Tích hợp học liệu số'],
  selectedLessonId: '',
  selectedNlsCodes: ['1.1.NC1a'],
  integrateAI: false,
  extraNotes: '',
};

export const TEXTBOOK_SAMPLES: TextbookSample[] = VERIFIED_TEXTBOOK_SAMPLES;
