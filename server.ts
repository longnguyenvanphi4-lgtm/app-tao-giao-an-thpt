import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL_NAME = 'gemini-helium';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const lessonActivitySchema = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'Unique short slug id, e.g. hd-1, hd-2' },
    phase: {
      type: 'string',
      enum: ['warmup', 'knowledge', 'practice', 'application'],
      description: 'Activity phase type',
    },
    periodNumber: {
      type: 'integer',
      description: 'Số thứ tự tiết học (1, 2, 3...) mà hoạt động này thuộc về',
    },
    activityType: {
      type: 'string',
      enum: ['Lý thuyết', 'Thực hành', 'Thảo luận / Dự án'],
      description: 'Hình thức tổ chức chính của hoạt động',
    },
    title: {
      type: 'string',
      description: 'Tiêu đề hoạt động rõ ràng, ví dụ: Hoạt động 1: Khởi động',
    },
    durationMinutes: {
      type: 'integer',
      description: 'Thời lượng hoạt động tính bằng phút',
    },
    objective: { type: 'string', description: 'Mục tiêu ngắn gọn của hoạt động' },
    content: { type: 'string', description: 'Nội dung nhiệm vụ giao cho học sinh' },
    expectedProduct: { type: 'string', description: 'Sản phẩm học tập dự kiến của học sinh' },
    nlsCodes: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Danh sách mã chỉ báo năng lực số mức NC1 (ví dụ: 1.1.NC1a, 3.4.NC1a) thực sự được rèn luyện trong hoạt động này. Để mảng rỗng nếu hoạt động không tích hợp NLS.',
    },
    steps: {
      type: 'object',
      properties: {
        assignTask: { type: 'string', description: 'Bước 1: Chuyển giao nhiệm vụ' },
        performTask: { type: 'string', description: 'Bước 2: Thực hiện nhiệm vụ' },
        reportDiscuss: { type: 'string', description: 'Bước 3: Báo cáo, thảo luận' },
        conclude: { type: 'string', description: 'Bước 4: Kết luận, nhận định' },
      },
      required: ['assignTask', 'performTask', 'reportDiscuss', 'conclude'],
    },
    differentiationNote: {
      type: 'string',
      description: 'Ghi chú phân hóa học sinh THPT hoặc lưu ý sư phạm ngắn gọn',
    },
  },
  required: [
    'id',
    'phase',
    'periodNumber',
    'activityType',
    'title',
    'durationMinutes',
    'objective',
    'content',
    'expectedProduct',
    'nlsCodes',
    'steps',
    'differentiationNote',
  ],
};

const lessonPlanSchema = {
  type: 'object',
  properties: {
    lessonTitle: { type: 'string', description: 'Tên bài học chuẩn xác từ sách giáo khoa THPT' },
    summary: { type: 'string', description: 'Tóm tắt ngắn gọn 1-2 câu về trọng tâm bài dạy' },
    yccdRef: {
      type: 'array',
      items: { type: 'string' },
      description: 'Yêu cầu cần đạt cốt lõi đối chiếu từ Chương trình GDPT 2018',
    },
    objectives: {
      type: 'object',
      properties: {
        knowledge: {
          type: 'array',
          items: { type: 'string' },
          description: 'Mục tiêu kiến thức theo động từ Biết / Hiểu / Vận dụng',
        },
        generalCompetencies: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Năng lực chung (tự chủ và tự học, giao tiếp và hợp tác, giải quyết vấn đề và sáng tạo)',
        },
        specificCompetencies: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Năng lực đặc thù môn học (với môn Tin học THPT ghi rõ mã NLa–NLe tương ứng nếu phù hợp)',
        },
        qualities: {
          type: 'array',
          items: { type: 'string' },
          description: 'Phẩm chất chủ yếu (chăm chỉ, trách nhiệm, trung thực, nhân ái, yêu nước)',
        },
      },
      required: ['knowledge', 'generalCompetencies', 'specificCompetencies', 'qualities'],
    },
    digitalCompetencies: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          code: { type: 'string', description: 'Mã chỉ báo NLS mức NC1, ví dụ 1.1.NC1a' },
          description: {
            type: 'string',
            description: 'Mô tả biểu hiện cụ thể của học sinh trong bài học này (tránh chép chung chung)',
          },
        },
        required: ['code', 'description'],
      },
      description: 'Danh sách năng lực số (TT 02/2025/TT-BGDĐT, mức NC1) phát triển qua bài học',
    },
    aiIntegrationNote: {
      type: 'string',
      description:
        'Nếu bật tích hợp giáo dục AI: gợi ý ngắn gọn cách lồng ghép AI theo Miền VI (6.1, 6.2, 6.3) của TT 02/2025 và lưu ý đạo đức/kiểm chứng thông tin. Nếu không bật, để chuỗi rỗng.',
    },
    materials: {
      type: 'object',
      properties: {
        teacher: {
          type: 'array',
          items: { type: 'string' },
          description: 'Thiết bị dạy học và học liệu của giáo viên',
        },
        students: {
          type: 'array',
          items: { type: 'string' },
          description: 'Thiết bị dạy học và học liệu của học sinh',
        },
      },
      required: ['teacher', 'students'],
    },
    activities: {
      type: 'array',
      items: lessonActivitySchema,
      description: 'Danh sách hoạt động dạy học có tổng durationMinutes bằng đúng tổng số phút bài dạy',
    },
    nlsAnalysisRows: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          activityTitle: { type: 'string', description: 'Tên hoạt động' },
          teachingOrg: {
            type: 'string',
            description: 'Tóm tắt cách tổ chức dạy học của GV và nhiệm vụ cụ thể của HS',
          },
          nlsSummary: {
            type: 'string',
            description: 'Mã chỉ báo NC1 và biểu hiện năng lực số tương ứng được hình thành',
          },
        },
        required: ['activityTitle', 'teachingOrg', 'nlsSummary'],
      },
      description:
        'Bảng 4 cột PHÂN TÍCH PHÁT TRIỂN NĂNG LỰC SỐ CHO HỌC SINH theo đúng mẫu Tài liệu tập huấn NLS THPT 2025',
    },
    boardOutline: {
      type: 'array',
      items: { type: 'string' },
      description: 'Gợi ý bố cục ghi bảng / sơ đồ tóm tắt bài học',
    },
    quickCheck: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Câu hỏi hoặc bài tập kiểm tra nhanh cuối tiết' },
          answer: { type: 'string', description: 'Đáp án hoặc hướng dẫn chấm cụ thể' },
          level: { type: 'string', description: 'Mức độ: Biết, Hiểu hoặc Vận dụng' },
        },
        required: ['question', 'answer', 'level'],
      },
      description: '2-3 câu hỏi kiểm tra đánh giá nhanh theo mức độ Biết/Hiểu/Vận dụng',
    },
    homework: {
      type: 'array',
      items: { type: 'string' },
      description: 'Hướng dẫn tự học / nhiệm vụ về nhà ngắn gọn',
    },
    referencesUsed: {
      type: 'array',
      items: { type: 'string' },
      description: 'Danh mục văn bản/tài liệu đã đối chiếu (không tự bịa số hiệu hoặc nội dung phụ lục)',
    },
  },
  required: [
    'lessonTitle',
    'summary',
    'yccdRef',
    'objectives',
    'digitalCompetencies',
    'aiIntegrationNote',
    'materials',
    'activities',
    'nlsAnalysisRows',
    'boardOutline',
    'quickCheck',
    'homework',
    'referencesUsed',
  ],
};

function mapGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'Khóa API Gemini chưa hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra mục Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Hệ thống đang đạt giới hạn lượt gọi AI. Vui lòng thử lại sau ít giây.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 500,
      message: 'Không tìm thấy mô hình AI được cấu hình. Vui lòng thử lại sau.',
    };
  }
  return {
    status: 500,
    message: 'Không thể tạo kế hoạch dạy học lúc này. Vui lòng kiểm tra lại nội dung đầu vào và thử lại.',
  };
}

function normalizeActivitiesDuration(
  activities: Array<Record<string, unknown>>,
  totalMinutes: number,
  periods: number
) {
  const cleaned = activities.map((act, idx) => {
    const rawPeriod = Math.round(Number(act.periodNumber) || 1);
    const periodNumber = Math.min(periods, Math.max(1, rawPeriod));
    const rawType = String(act.activityType || '');
    const activityType = ['Lý thuyết', 'Thực hành', 'Thảo luận / Dự án'].includes(rawType)
      ? rawType
      : 'Lý thuyết';
    const nlsCodes = Array.isArray(act.nlsCodes)
      ? Array.from(new Set(act.nlsCodes.map((c) => String(c).trim()).filter(Boolean)))
      : [];
    return {
      ...act,
      id: typeof act.id === 'string' && act.id.trim() ? act.id.trim() : `hd-${idx + 1}`,
      periodNumber,
      activityType,
      nlsCodes,
      durationMinutes: Math.max(1, Math.round(Number(act.durationMinutes) || 5)),
    };
  });

  if (cleaned.length === 0) return cleaned;

  const currentSum = cleaned.reduce((acc, act) => acc + act.durationMinutes, 0);
  const diff = totalMinutes - currentSum;
  if (diff !== 0) {
    let targetIndex = 0;
    let maxDur = -1;
    cleaned.forEach((act, idx) => {
      if (act.durationMinutes > maxDur) {
        maxDur = act.durationMinutes;
        targetIndex = idx;
      }
    });
    cleaned[targetIndex].durationMinutes = Math.max(3, cleaned[targetIndex].durationMinutes + diff);
  }
  return cleaned;
}

function extractJsonText(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    throw new Error('Phản hồi từ AI rỗng.');
  }
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }
  return trimmed;
}

async function runWithRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    const isRetryable =
      msg.includes('503') || msg.includes('500') || msg.includes('timeout') || msg.includes('fetch');
    if (!isRetryable) throw err;
    await new Promise((r) => setTimeout(r, 900));
    return await fn();
  }
}

app.post('/api/generate-lesson-plan', async (req, res) => {
  try {
    const { text, files, settings, referenceNotes } = req.body ?? {};
    const safeText = typeof text === 'string' ? text.trim() : '';
    const safeFiles = Array.isArray(files) ? files : [];

    if (!safeText && safeFiles.length === 0) {
      res.status(400).json({
        error: 'Vui lòng dán nội dung bài giảng sách giáo khoa hoặc tải lên ít nhất 1 ảnh/PDF trang sách.',
      });
      return;
    }

    if (safeFiles.length > 6) {
      res.status(400).json({
        error: 'Mỗi lần chỉ hỗ trợ tối đa 6 tệp ảnh hoặc PDF để đảm bảo chất lượng đọc.',
      });
      return;
    }

    const grade = ['Lớp 10', 'Lớp 11', 'Lớp 12'].includes(String(settings?.grade))
      ? String(settings.grade)
      : 'Lớp 10';
    const subject = String(settings?.subject || 'Tin học').slice(0, 80);
    const bookSeries = String(settings?.bookSeries || 'Kết nối tri thức với cuộc sống').slice(0, 100);
    const template = settings?.template === 'compact' ? 'compact' : 'cv5512';
    const orientation = ['common', 'ict', 'cs'].includes(String(settings?.orientation))
      ? String(settings.orientation)
      : 'common';
    const periods = Math.min(6, Math.max(1, Math.round(Number(settings?.periods) || 2)));
    const minutesPerPeriod = Math.min(60, Math.max(35, Math.round(Number(settings?.minutesPerPeriod) || 45)));
    const totalMinutes = periods * minutesPerPeriod;
    const focusMethods = Array.isArray(settings?.focusMethods)
      ? settings.focusMethods.map((m: unknown) => String(m).slice(0, 80)).slice(0, 8)
      : [];
    const selectedNlsCodes = Array.isArray(settings?.selectedNlsCodes)
      ? settings.selectedNlsCodes.map((c: unknown) => String(c).trim().slice(0, 24)).filter(Boolean).slice(0, 12)
      : [];
    const integrateAI = Boolean(settings?.integrateAI);
    const extraNotes = typeof settings?.extraNotes === 'string' ? settings.extraNotes.trim().slice(0, 1200) : '';
    const customRefText = typeof referenceNotes === 'string' ? referenceNotes.trim().slice(0, 3000) : '';

    const orientationLabel =
      orientation === 'ict'
        ? 'Tin học ứng dụng (ICT) — ưu tiên thực hành tạo sản phẩm số (~50% thời lượng thực hành)'
        : orientation === 'cs'
          ? 'Khoa học máy tính (CS) — chú trọng nguyên lí, thuật toán, cấu trúc dữ liệu (~35% thực hành)'
          : 'Nội dung dùng chung cấp THPT';

    const templateGuide =
      template === 'compact'
        ? 'Soạn bản rút gọn chuẩn THPT: cô đọng trọng tâm, rõ mục tiêu, mã NLS và 4 bước tổ chức thực hiện súc tích theo gạch đầu dòng để giáo viên dễ đứng lớp.'
        : 'Soạn đầy đủ theo cấu trúc Công văn 5512/BGDĐT-GDTrH cấp THPT: Mục tiêu (YCCĐ, Kiến thức, Năng lực chung, Năng lực đặc thù, Năng lực số mức NC1, Phẩm chất), Thiết bị & học liệu, Tiến trình dạy học (Mục tiêu, Nội dung, Sản phẩm dự kiến và 4 bước Chuyển giao, Thực hiện, Báo cáo thảo luận, Kết luận nhận định) và Bảng phân tích phát triển năng lực số 4 cột.';

    const systemInstruction = `Bạn là chuyên gia sư phạm cấp Trung học phổ thông (THPT — Lớp 10, 11, 12) tại Việt Nam, am hiểu sâu Chương trình GDPT 2018 (TT 32/2018/TT-BGDĐT), Công văn 5512/BGDĐT-GDTrH, Thông tư 02/2025/TT-BGDĐT (Khung năng lực số mức NC1 cho THPT), Tài liệu tập huấn phát triển NLS THPT 2025 và Quyết định 2422/QĐ-BGDĐT (18/08/2026).

Nguyên tắc bắt buộc:
1. Chỉ phục vụ cấp THPT (Lớp 10, 11, 12), trình bày hoàn toàn bằng tiếng Việt hành chính sư phạm chuẩn mực, không dùng từ sáo rỗng, không nhắc đến chatbot/trợ lý AI của hệ thống.
2. ${templateGuide}
3. Phân bổ thời lượng: Tổng durationMinutes của TẤT CẢ các hoạt động PHẢI đúng bằng ${totalMinutes} phút (${periods} tiết × ${minutesPerPeriod} phút). Khi có từ 2 tiết trở lên, gán trường periodNumber rõ ràng (Tiết 1, Tiết 2...) để giáo viên dễ tổ chức theo từng tiết.
4. Sắp xếp mạch lạc theo 4 phase: warmup (Khởi động), knowledge (Kiến thức mới), practice (Luyện tập), application (Vận dụng). Gắn activityType (Lý thuyết / Thực hành / Thảo luận / Dự án) sát thực tế.
5. Động từ mục tiêu và đánh giá (quickCheck) dùng chuẩn 3 mức độ của CTGDPT 2018: Biết, Hiểu, Vận dụng. Với môn Tin học THPT, đối chiếu 5 năng lực đặc thù NLa–NLe và định hướng ${orientationLabel}.
6. Tích hợp Năng lực số (TT 02/2025/TT-BGDĐT, mức NC1 — Nâng cao 1):
   - TUYỆT ĐỐI tránh lồng ghép hình thức: chỉ gắn mã chỉ báo NC1 vào những hoạt động mà học sinh THỰC SỰ thực hiện thao tác số đó.
   - Mọi mã NLS trong digitalCompetencies phải xuất hiện ít nhất ở một hoạt động cụ thể (activity.nlsCodes) và được giải thích rõ biểu hiện trong nlsAnalysisRows (bảng 4 cột theo mẫu Tài liệu tập huấn NLS 2025).
7. Giáo dục Trí tuệ nhân tạo (AI):
   - Lưu ý trung thực: tệp QĐ 2422/QĐ-BGDĐT (18/08/2026) được cung cấp chỉ gồm 01 trang Quyết định ban hành, chưa có phụ lục Khung nội dung chi tiết. TUYỆT ĐỐI KHÔNG tự bịa điều khoản hay nội dung phụ lục của QĐ 2422.
   - ${
     integrateAI
       ? 'Giáo viên ĐÃ BẬT gợi ý tích hợp giáo dục AI: hãy viết aiIntegrationNote ngắn gọn, thiết thực và gắn chỉ báo phù hợp thuộc Miền VI (6.1 Hiểu biết về AI, 6.2 Sử dụng AI có đạo đức và trách nhiệm, 6.3 Đánh giá các công cụ AI) mức NC1 của TT 02/2025/TT-BGDĐT.'
       : 'Giáo viên chưa bật tích hợp giáo dục AI riêng: chỉ để aiIntegrationNote là chuỗi rỗng "" trừ khi chính bài học SGK là bài học về Trí tuệ nhân tạo (ví dụ Tin học 12 Chủ đề A).'
   }
8. Bám sát chính xác kiến thức, công thức, ví dụ, bài tập trong nội dung SGK được cung cấp. Với SGK Tin học 11 KNTT (ICT, bản mẫu 11/2022), phần mềm chuẩn là MySQL/HeidiSQL, GIMP 2.10.24 và VideoPad (không trộn lẫn với Microsoft Access/Animiz của Cánh Diều nếu GV chọn KNTT). Với SGK Tin học 12 KNTT (ICT), tệp tham khảo hiện có chỉ gồm Bài 1–14 (tr. 1–78); TUYỆT ĐỐI không tự bịa số trang hay chi tiết chưa có trong nội dung đầu vào cho Bài 15–28 (tr. 79–156).
9. Ở quickCheck, tạo 2–3 câu hỏi cụ thể gắn mức độ Biết / Hiểu / Vận dụng kèm đáp án rõ ràng.
10. Chỉ xuất JSON đúng schema đã khai báo, tuyệt đối không thêm markdown ngoài JSON.`;

    const contentBlocks: Array<
      | { type: 'text'; text: string }
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'document'; mime_type: string; data: string }
    > = [];

    for (const file of safeFiles) {
      const mimeType = typeof file?.mimeType === 'string' ? file.mimeType : '';
      const dataBase64 = typeof file?.dataBase64 === 'string' ? file.dataBase64 : '';
      if (!ALLOWED_MIME_TYPES.has(mimeType) || !dataBase64) {
        res.status(400).json({
          error: `Định dạng tệp "${String(file?.name || 'không rõ')}" không được hỗ trợ. Vui lòng dùng JPG, PNG, WebP hoặc PDF.`,
        });
        return;
      }
      if (mimeType === 'application/pdf') {
        contentBlocks.push({
          type: 'document',
          mime_type: mimeType,
          data: dataBase64,
        });
      } else {
        contentBlocks.push({
          type: 'image',
          mime_type: mimeType,
          data: dataBase64,
        });
      }
    }

    const promptText = `Hãy chuyển nội dung sách giáo khoa THPT sau thành Kế hoạch bài dạy hoàn chỉnh.

Thông tin giảng dạy:
- Môn học: ${subject}
- Khối lớp: ${grade} (THPT)
- Định hướng: ${orientationLabel}
- Bộ sách: ${bookSeries}
- Số tiết: ${periods} tiết (${minutesPerPeriod} phút/tiết, tổng ${totalMinutes} phút)
- Mẫu giáo án: ${template === 'compact' ? 'Bản rút gọn THPT' : 'Công văn 5512/BGDĐT-GDTrH'}
${selectedNlsCodes.length > 0 ? `- Mã chỉ báo NLS mức NC1 giáo viên lựa chọn: ${selectedNlsCodes.join(', ')}` : '- Mã chỉ báo NLS mức NC1: tự đề xuất 1–3 mã phù hợp nhất từ TT 02/2025/TT-BGDĐT (tránh gán hình thức).'}
- Tích hợp gợi ý giáo dục AI (Miền VI TT 02/2025): ${integrateAI ? 'Có' : 'Không'}
${focusMethods.length > 0 ? `- Phương pháp ưu tiên: ${focusMethods.join(', ')}` : ''}
${extraNotes ? `- Ghi chú lớp học của giáo viên: ${extraNotes}` : ''}
${customRefText ? `\nTài liệu / ghi chú tham khảo riêng do giáo viên bổ sung:\n"""\n${customRefText}\n"""` : ''}

${safeText ? `\nNội dung sách giáo khoa do giáo viên cung cấp:\n"""\n${safeText.slice(0, 30000)}\n"""` : '\nHãy đọc toàn bộ nội dung từ ảnh/tài liệu sách giáo khoa đính kèm ở trên.'}

Lưu ý kiểm tra cuối trước khi trả JSON:
- Tổng durationMinutes = ${totalMinutes} phút.
- Mọi mã trong digitalCompetencies đều phải được thể hiện cụ thể trong ít nhất một hoạt động và trong nlsAnalysisRows.
- referencesUsed chỉ liệt kê đúng các văn bản/tài liệu đã dùng (TT 32/2018/TT-BGDĐT, CV 5512/BGDĐT-GDTrH, TT 02/2025/TT-BGDĐT mức NC1, Tài liệu tập huấn NLS THPT 2025, SGK tương ứng; nếu bật AI có thể nêu QĐ 2422/QĐ-BGDĐT kèm chú thích đối chiếu Miền VI TT 02/2025).`;

    contentBlocks.push({ type: 'text', text: promptText });

    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: systemInstruction,
        input: contentBlocks,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: lessonPlanSchema,
        },
        store: false,
      })
    );

    const parsed = JSON.parse(extractJsonText(interaction.output_text));
    const normalizedActivities = normalizeActivitiesDuration(
      Array.isArray(parsed.activities) ? parsed.activities : [],
      totalMinutes,
      periods
    );

    const now = new Date().toISOString();
    const plan = {
      id: `gp-${Date.now()}`,
      lessonTitle: String(parsed.lessonTitle || 'Kế hoạch bài dạy THPT mới'),
      grade,
      subject,
      bookSeries,
      template,
      orientation,
      periods,
      minutesPerPeriod,
      totalMinutes,
      summary: String(parsed.summary || ''),
      schoolName: typeof settings?.schoolName === 'string' ? settings.schoolName.trim() : '',
      department: typeof settings?.department === 'string' ? settings.department.trim() : '',
      teacherName: typeof settings?.teacherName === 'string' ? settings.teacherName.trim() : '',
      date: typeof settings?.date === 'string' ? settings.date.trim() : now.slice(0, 10),
      yccdRef: Array.isArray(parsed.yccdRef) ? parsed.yccdRef.map(String) : [],
      objectives: {
        knowledge: Array.isArray(parsed.objectives?.knowledge) ? parsed.objectives.knowledge : [],
        generalCompetencies: Array.isArray(parsed.objectives?.generalCompetencies)
          ? parsed.objectives.generalCompetencies
          : [],
        specificCompetencies: Array.isArray(parsed.objectives?.specificCompetencies)
          ? parsed.objectives.specificCompetencies
          : [],
        qualities: Array.isArray(parsed.objectives?.qualities) ? parsed.objectives.qualities : [],
      },
      digitalCompetencies: Array.isArray(parsed.digitalCompetencies)
        ? parsed.digitalCompetencies
            .filter((item: unknown) => item && typeof item === 'object')
            .map((item: { code?: unknown; description?: unknown }) => ({
              code: String(item.code || '').trim(),
              description: String(item.description || '').trim(),
            }))
            .filter((item: { code: string }) => Boolean(item.code))
        : [],
      integrateAI,
      aiIntegrationNote: typeof parsed.aiIntegrationNote === 'string' ? parsed.aiIntegrationNote.trim() : '',
      materials: {
        teacher: Array.isArray(parsed.materials?.teacher) ? parsed.materials.teacher : [],
        students: Array.isArray(parsed.materials?.students) ? parsed.materials.students : [],
      },
      activities: normalizedActivities,
      nlsAnalysisRows: Array.isArray(parsed.nlsAnalysisRows)
        ? parsed.nlsAnalysisRows.map(
            (row: { activityTitle?: unknown; teachingOrg?: unknown; nlsSummary?: unknown }) => ({
              activityTitle: String(row?.activityTitle || '').trim(),
              teachingOrg: String(row?.teachingOrg || '').trim(),
              nlsSummary: String(row?.nlsSummary || '').trim(),
            })
          )
        : [],
      boardOutline: Array.isArray(parsed.boardOutline) ? parsed.boardOutline : [],
      quickCheck: Array.isArray(parsed.quickCheck) ? parsed.quickCheck : [],
      homework: Array.isArray(parsed.homework) ? parsed.homework : [],
      referencesUsed: Array.isArray(parsed.referencesUsed)
        ? parsed.referencesUsed.map(String)
        : ['TT 32/2018/TT-BGDĐT (CTGDPT 2018)', 'CV 5512/BGDĐT-GDTrH', 'TT 02/2025/TT-BGDĐT (mức NC1)'],
      postLessonNotes: '',
      createdAt: now,
      updatedAt: now,
    };

    res.json({ plan });
  } catch (err) {
    console.error('[generate-lesson-plan] error:', err);
    const { status, message } = mapGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/refine-activity', async (req, res) => {
  try {
    const { activity, instruction, context } = req.body ?? {};
    if (!activity || !instruction || typeof instruction !== 'string' || !instruction.trim()) {
      res.status(400).json({ error: 'Vui lòng nhập yêu cầu chỉnh sửa cho hoạt động này.' });
      return;
    }

    const systemInstruction = `Bạn là chuyên gia sư phạm THPT Việt Nam (am hiểu CV 5512, CTGDPT 2018 và TT 02/2025 mức NC1). Hãy chỉnh sửa một hoạt động trong Kế hoạch bài dạy theo đúng yêu cầu của giáo viên, giữ nguyên cấu trúc JSON, bảo đảm ngôn từ chuẩn mực sư phạm và không lồng ghép mã NLS một cách hình thức.`;

    const promptText = `Bối cảnh bài học THPT:
- Bài: ${String(context?.lessonTitle || '')}
- Môn: ${String(context?.subject || '')} — ${String(context?.grade || '')}
- Định hướng: ${String(context?.orientation || 'common')}
- Bộ sách: ${String(context?.bookSeries || '')}
- Mẫu: ${String(context?.template || 'cv5512')}
${Array.isArray(context?.selectedNlsCodes) && context.selectedNlsCodes.length > 0 ? `- Mã NLS bài học: ${context.selectedNlsCodes.join(', ')}` : ''}
${context?.integrateAI ? '- Có định hướng tích hợp giáo dục AI (Miền VI TT 02/2025).' : ''}

Hoạt động hiện tại (JSON):
${JSON.stringify(activity, null, 2)}

Yêu cầu chỉnh sửa của giáo viên:
"${instruction.trim().slice(0, 1000)}"

Hãy trả về hoạt động đã cải thiện đúng schema JSON (giữ nguyên id, phase, periodNumber sát thực tế trừ khi giáo viên yêu cầu đổi).`;

    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: systemInstruction,
        input: promptText,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: lessonActivitySchema,
        },
        store: false,
      })
    );

    const updated = JSON.parse(extractJsonText(interaction.output_text));
    updated.id = activity.id;
    updated.durationMinutes = Math.max(
      1,
      Math.round(Number(updated.durationMinutes) || Number(activity.durationMinutes) || 5)
    );
    updated.periodNumber = Math.max(
      1,
      Math.round(Number(updated.periodNumber) || Number(activity.periodNumber) || 1)
    );
    updated.nlsCodes = Array.isArray(updated.nlsCodes)
      ? Array.from(new Set(updated.nlsCodes.map((c: unknown) => String(c).trim()).filter(Boolean)))
      : [];

    res.json({ activity: updated });
  } catch (err) {
    console.error('[refine-activity] error:', err);
    const { status, message } = mapGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/assistant-chat', async (req, res) => {
  try {
    const { messages, context } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi của bạn.' });
      return;
    }

    const cleanMessages = messages
      .filter(
        (m: unknown): m is { role: 'user' | 'assistant'; content: string } =>
          Boolean(m) &&
          typeof m === 'object' &&
          ((m as { role?: string }).role === 'user' ||
            (m as { role?: string }).role === 'assistant') &&
          typeof (m as { content?: unknown }).content === 'string' &&
          (m as { content: string }).content.trim().length > 0
      )
      .slice(-12)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 2500),
      }));

    const lastMessage = cleanMessages[cleanMessages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi mới nhất của bạn.' });
      return;
    }

    const ctxGrade = String(context?.grade || 'Lớp 10').slice(0, 40);
    const ctxSubject = String(context?.subject || 'Tin học').slice(0, 80);
    const ctxBookSeries = String(context?.bookSeries || '').slice(0, 100);
    const ctxOrientation = String(context?.orientation || 'common').slice(0, 30);
    const ctxLessonTitle = String(context?.lessonTitle || '').slice(0, 200);
    const ctxSourceText = String(context?.sourceText || '').trim().slice(0, 6000);
    const ctxPlanSummary = String(context?.activePlanSummary || '').trim().slice(0, 4000);
    const ctxRefNotes = String(context?.referenceNotes || '').trim().slice(0, 2000);
    const ctxNlsCodes = Array.isArray(context?.selectedNlsCodes)
      ? context.selectedNlsCodes
          .map((c: unknown) => String(c).trim())
          .filter(Boolean)
          .slice(0, 20)
      : [];

    const orientationLabel =
      ctxOrientation === 'ict'
        ? 'Tin học ứng dụng (ICT)'
        : ctxOrientation === 'cs'
          ? 'Khoa học máy tính (CS)'
          : 'Dùng chung';

    const systemInstruction = `Bạn là trợ lý học tập và sư phạm THPT Việt Nam (lớp 10, 11, 12), tích hợp trong ứng dụng soạn kế hoạch dạy học "Sổ Giáo Án".
Nhiệm vụ của bạn:
1. Giải đáp dễ hiểu, chính xác, súc tích bằng tiếng Việt tự nhiên cho cả giáo viên và học sinh về: kiến thức bài học THPT (đặc biệt môn Tin học: Python, SQL/MySQL/HeidiSQL, GIMP, VideoPad, MS Access, HTML/CSS, mạng TCP/IP, AI, đạo đức số...), cách giải thích khái niệm khó, ví dụ minh họa gần gũi, bài tập/câu hỏi kiểm tra nhanh (Biết/Hiểu/Vận dụng), cũng như nghiệp vụ soạn giáo án theo Công văn 5512/BGDĐT-GDTrH, CTGDPT 2018 (TT 32/2018/TT-BGDĐT), Khung năng lực số TT 02/2025/TT-BGDĐT (mức NC1 cho THPT) và Tài liệu tập huấn phát triển NLS 2025.
2. Khi có ngữ cảnh bài học hoặc giáo án đang mở, hãy ưu tiên bám sát trực tiếp nội dung đó để trả lời cụ thể, tránh trả lời chung chung.
3. Khi gặp câu hỏi khó, hãy chia nhỏ từng bước rõ ràng, kèm ví dụ thực tế hoặc đoạn mã minh họa ngắn gọn (nếu là bài lập trình/SQL/HTML).
4. Quy tắc trung thực bắt buộc về tài liệu đối chiếu:
   - Quyết định 2422/QĐ-BGDĐT (18/8/2026) trong kho hiện chỉ có 1 trang quyết định ban hành, chưa kèm phụ lục chi tiết — không tự suy diễn nội dung phụ lục.
   - SGK Tin học 12 KNTT (ICT) bản mẫu trong kho chỉ có trang 1–78 (Bài 1–14), chưa có trang 79–156 (Bài 15–28) — tuyệt đối không bịa số trang hoặc trích dẫn nguyên văn chưa được cung cấp của Bài 15–28.
   - SGK Tin học 11 KNTT (ICT) sử dụng MySQL/HeidiSQL, GIMP, VideoPad; khác với ví dụ bộ Cánh Diều trong TLTH NLS 2025 (MS Access, Animiz). Hãy nói rõ khi người dùng hỏi đến phần mềm cụ thể.
5. Trình bày gọn gàng bằng đoạn ngắn, gạch đầu dòng, **in đậm** ý chính và khối mã \`\`\` khi cần. Không dùng bảng Markdown quá rộng, không lan man.`;

    const contextBlocks: string[] = [
      `Thông tin đang chọn trên màn hình:`,
      `- Môn / Khối: ${ctxSubject} — ${ctxGrade}${ctxBookSeries ? ` (${ctxBookSeries})` : ''}`,
      `- Định hướng: ${orientationLabel}`,
    ];
    if (ctxLessonTitle) contextBlocks.push(`- Bài đang mở: ${ctxLessonTitle}`);
    if (ctxNlsCodes.length > 0) contextBlocks.push(`- Mã NLS đang chọn: ${ctxNlsCodes.join(', ')}`);
    if (ctxSourceText) {
      contextBlocks.push(`\nNội dung bài giảng / nguồn SGK người dùng đang nhập:\n${ctxSourceText}`);
    }
    if (ctxPlanSummary) {
      contextBlocks.push(`\nTóm tắt kế hoạch dạy học đang hiển thị:\n${ctxPlanSummary}`);
    }
    if (ctxRefNotes) {
      contextBlocks.push(`\nGhi chú đối chiếu riêng của giáo viên:\n${ctxRefNotes}`);
    }

    const historyMessages = cleanMessages.slice(0, -1);
    const historyBlock =
      historyMessages.length > 0
        ? `\nLịch sử hội thoại gần nhất:\n${historyMessages
            .map((m) => `${m.role === 'user' ? 'Người dùng' : 'Trợ lý'}: ${m.content}`)
            .join('\n\n')}\n`
        : '';

    const promptText = `${contextBlocks.join('\n')}${historyBlock}
Câu hỏi hiện tại của người dùng:
${lastMessage.content}

Hãy trả lời trực tiếp, rõ ràng, dễ hiểu và hữu ích.`;

    const interaction = await runWithRetry(() =>
      ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: systemInstruction,
        input: promptText,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      })
    );

    const reply = String(interaction.output_text || '').trim();
    if (!reply) {
      res.status(502).json({
        error: 'Trợ lý chưa tạo được câu trả lời. Vui lòng thử diễn đạt lại câu hỏi.',
      });
      return;
    }

    res.json({ reply });
  } catch (err) {
    console.error('[assistant-chat] error:', err);
    const { status, message } = mapGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
