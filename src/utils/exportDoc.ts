import {
  ORIENTATION_INFO,
  PHASE_LABELS,
  TEMPLATE_INFO,
  type LessonPlan,
} from '../types/lessonPlan.ts';

function escapeHtml(text: string): string {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatParagraphs(text: string): string {
  return escapeHtml(text)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p style="margin: 2pt 0; line-height: 1.4;">${line}</p>`)
    .join('');
}

function formatDateVi(isoDate: string): string {
  if (!isoDate) return 'Ngày ... tháng ... năm ...';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `Ngày ${parts[2]} tháng ${parts[1]} năm ${parts[0]}`;
}

function safeFileName(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'ke-hoach-bai-day-thpt'
  );
}

export function exportLessonPlanToWord(plan: LessonPlan): void {
  const templateMeta = TEMPLATE_INFO[plan.template] || TEMPLATE_INFO.cv5512;
  const orientationMeta = ORIENTATION_INFO[plan.orientation] || ORIENTATION_INFO.common;

  const yccdHtml =
    plan.yccdRef.length > 0
      ? `<p style="margin: 8pt 0 2pt 0;"><strong>Yêu cầu cần đạt (CTGDPT 2018):</strong></p>
         <ul>${plan.yccdRef.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
      : '';

  const nlsObjectivesHtml =
    plan.digitalCompetencies.length > 0
      ? `<p style="margin: 4pt 0 2pt 12pt;"><em>- Năng lực số phát triển (TT 02/2025/TT-BGDĐT — mức NC1):</em></p>
         <ul>${plan.digitalCompetencies
           .map(
             (item) =>
               `<li><strong>${escapeHtml(item.code)}:</strong> ${escapeHtml(item.description)}</li>`
           )
           .join('')}</ul>`
      : '';

  const aiNoteHtml = plan.aiIntegrationNote.trim()
    ? `<p style="margin: 6pt 0 2pt 0;"><strong>Gợi ý tích hợp giáo dục AI (Miền VI TT 02/2025):</strong> ${escapeHtml(plan.aiIntegrationNote)}</p>`
    : '';

  const activitiesHtml = plan.activities
    .map((act, idx) => {
      const metaBits = [
        plan.periods > 1 ? `Tiết ${act.periodNumber || 1}` : null,
        act.activityType || null,
        PHASE_LABELS[act.phase],
        `${act.durationMinutes} phút`,
        act.nlsCodes.length > 0 ? `NLS: ${act.nlsCodes.join(', ')}` : null,
      ]
        .filter(Boolean)
        .join(' · ');

      return `
      <div style="margin-top: 12pt;">
        <p style="font-weight: bold; font-size: 13pt; margin: 4pt 0;">
          ${idx + 1}. ${escapeHtml(act.title)}
        </p>
        <p style="margin: 0 0 4pt 0; font-size: 11.5pt; color: #333;"><em>${escapeHtml(metaBits)}</em></p>
        <p style="margin: 3pt 0;"><strong>a) Mục tiêu:</strong> ${escapeHtml(act.objective)}</p>
        <p style="margin: 3pt 0;"><strong>b) Nội dung:</strong> ${escapeHtml(act.content)}</p>
        <p style="margin: 3pt 0;"><strong>c) Sản phẩm:</strong> ${escapeHtml(act.expectedProduct)}</p>
        <p style="margin: 4pt 0 3pt 0;"><strong>d) Tổ chức thực hiện:</strong></p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 4pt; font-size: 12pt;">
          <thead>
            <tr>
              <th style="width: 24%; border: 1px solid #333; padding: 6pt; text-align: left; background-color: #f2f5f4;">Hoạt động</th>
              <th style="width: 76%; border: 1px solid #333; padding: 6pt; text-align: left; background-color: #f2f5f4;">Nội dung thực hiện</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;"><strong>Bước 1:</strong> Chuyển giao nhiệm vụ</td>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;">${formatParagraphs(act.steps.assignTask)}</td>
            </tr>
            <tr>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;"><strong>Bước 2:</strong> Thực hiện nhiệm vụ</td>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;">${formatParagraphs(act.steps.performTask)}</td>
            </tr>
            <tr>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;"><strong>Bước 3:</strong> Báo cáo, thảo luận</td>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;">${formatParagraphs(act.steps.reportDiscuss)}</td>
            </tr>
            <tr>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;"><strong>Bước 4:</strong> Kết luận, nhận định</td>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;">${formatParagraphs(act.steps.conclude)}</td>
            </tr>
          </tbody>
        </table>
        ${
          act.differentiationNote
            ? `<p style="margin: 4pt 0 0 0; font-style: italic; font-size: 11.5pt;">Lưu ý phân hóa / sư phạm: ${escapeHtml(act.differentiationNote)}</p>`
            : ''
        }
      </div>
    `;
    })
    .join('');

  const nlsMatrixHtml =
    plan.nlsAnalysisRows.length > 0
      ? `
      <h2 style="text-align: center; text-transform: uppercase; margin-top: 16pt;">
        PHÂN TÍCH PHÁT TRIỂN NĂNG LỰC SỐ CHO HỌC SINH
      </h2>
      <table style="width: 100%; border-collapse: collapse; margin-top: 6pt; font-size: 11.5pt;">
        <thead>
          <tr>
            <th style="width: 6%; border: 1px solid #333; padding: 6pt; text-align: center; background-color: #f2f5f4;">TT</th>
            <th style="width: 24%; border: 1px solid #333; padding: 6pt; text-align: left; background-color: #f2f5f4;">Tên hoạt động</th>
            <th style="width: 36%; border: 1px solid #333; padding: 6pt; text-align: left; background-color: #f2f5f4;">Tổ chức dạy học</th>
            <th style="width: 34%; border: 1px solid #333; padding: 6pt; text-align: left; background-color: #f2f5f4;">Năng lực số</th>
          </tr>
        </thead>
        <tbody>
          ${plan.nlsAnalysisRows
            .map(
              (row, i) => `
            <tr>
              <td style="border: 1px solid #333; padding: 6pt; text-align: center; vertical-align: top;">${i + 1}</td>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;">${escapeHtml(row.activityTitle)}</td>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;">${formatParagraphs(row.teachingOrg)}</td>
              <td style="border: 1px solid #333; padding: 6pt; vertical-align: top;">${formatParagraphs(row.nlsSummary)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `
      : '';

  const quickCheckHtml =
    plan.quickCheck.length > 0
      ? plan.quickCheck
          .map(
            (q, i) => `
        <p style="margin: 4pt 0;"><strong>Câu ${i + 1} (${escapeHtml(q.level)}):</strong> ${escapeHtml(q.question)}</p>
        <p style="margin: 2pt 0 6pt 14pt; font-style: italic;">Đáp án gợi ý: ${escapeHtml(q.answer)}</p>
      `
          )
          .join('')
      : '';

  const refsHtml =
    plan.referencesUsed.length > 0
      ? `<p style="margin: 12pt 0 2pt 0; font-size: 11.5pt;"><strong>Căn cứ đối chiếu:</strong> ${escapeHtml(plan.referencesUsed.join('; '))}.</p>`
      : '';

  const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(plan.lessonTitle)}</title>
  <style>
    @page { size: A4 portrait; margin: 2cm 1.8cm 2cm 2.2cm; }
    body { font-family: "Times New Roman", serif; font-size: 13pt; line-height: 1.45; color: #111; }
    h1 { font-size: 15pt; text-transform: uppercase; text-align: center; margin: 12pt 0 4pt 0; }
    h2 { font-size: 13pt; font-weight: bold; margin: 12pt 0 4pt 0; }
    ul { margin: 3pt 0 6pt 18pt; padding: 0; }
    li { margin: 2pt 0; }
  </style>
</head>
<body>
  <table style="width: 100%; border-collapse: collapse; margin-bottom: 10pt;">
    <tr>
      <td style="width: 50%; vertical-align: top; text-align: left;">
        <p style="margin: 0;">Trường: ${escapeHtml(plan.schoolName || '........................................')}</p>
        <p style="margin: 2pt 0 0 0;">Tổ chuyên môn: ${escapeHtml(plan.department || '............................')}</p>
      </td>
      <td style="width: 50%; vertical-align: top; text-align: right;">
        <p style="margin: 0;">Họ và tên GV: ${escapeHtml(plan.teacherName || '............................')}</p>
        <p style="margin: 2pt 0 0 0; font-style: italic;">${escapeHtml(formatDateVi(plan.date))}</p>
      </td>
    </tr>
  </table>

  <p style="text-align: center; font-size: 12pt; margin: 6pt 0 2pt 0;">
    <strong>KẾ HOẠCH BÀI DẠY THPT</strong> (${escapeHtml(templateMeta.name)})
  </p>
  <h1>${escapeHtml(plan.lessonTitle)}</h1>
  <p style="text-align: center; font-size: 12pt; margin: 2pt 0 10pt 0;">
    Môn học: <strong>${escapeHtml(plan.subject)}</strong> &nbsp;|&nbsp;
    ${escapeHtml(plan.grade)} &nbsp;|&nbsp;
    ${escapeHtml(orientationMeta.label)} &nbsp;|&nbsp;
    Bộ sách: ${escapeHtml(plan.bookSeries)} &nbsp;|&nbsp;
    Thời lượng: <strong>${plan.periods} tiết (${plan.totalMinutes} phút)</strong>
  </p>

  ${yccdHtml}

  <h2>I. MỤC TIÊU BÀI HỌC</h2>
  <p style="margin: 4pt 0 2pt 0;"><strong>1. Về kiến thức:</strong></p>
  <ul>${plan.objectives.knowledge.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
  <p style="margin: 4pt 0 2pt 0;"><strong>2. Về năng lực:</strong></p>
  <p style="margin: 2pt 0 2pt 12pt;"><em>- Năng lực chung:</em></p>
  <ul>${plan.objectives.generalCompetencies.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
  <p style="margin: 2pt 0 2pt 12pt;"><em>- Năng lực đặc thù:</em></p>
  <ul>${plan.objectives.specificCompetencies.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
  ${nlsObjectivesHtml}
  ${aiNoteHtml}
  <p style="margin: 4pt 0 2pt 0;"><strong>3. Về phẩm chất:</strong></p>
  <ul>${plan.objectives.qualities.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>

  <h2>II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU</h2>
  <p style="margin: 4pt 0 2pt 0;"><strong>1. Đối với giáo viên:</strong></p>
  <ul>${plan.materials.teacher.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
  <p style="margin: 4pt 0 2pt 0;"><strong>2. Đối với học sinh:</strong></p>
  <ul>${plan.materials.students.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>

  <h2>III. TIẾN TRÌNH DẠY HỌC</h2>
  ${activitiesHtml}

  ${nlsMatrixHtml}

  <h2>IV. GHI BẢNG, ĐÁNH GIÁ NHANH VÀ DẶN DÒ</h2>
  ${
    plan.boardOutline.length > 0
      ? `<p style="margin: 4pt 0 2pt 0;"><strong>1. Bố cục ghi bảng dự kiến:</strong></p><ul>${plan.boardOutline.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
      : ''
  }
  ${
    quickCheckHtml
      ? `<p style="margin: 8pt 0 2pt 0;"><strong>2. Câu hỏi kiểm tra, đánh giá nhanh:</strong></p>${quickCheckHtml}`
      : ''
  }
  ${
    plan.homework.length > 0
      ? `<p style="margin: 8pt 0 2pt 0;"><strong>3. Hướng dẫn tự học ở nhà:</strong></p><ul>${plan.homework.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
      : ''
  }

  <h2>V. RÚT KINH NGHIỆM SAU BÀI DẠY</h2>
  <p style="margin: 4pt 0;">${plan.postLessonNotes ? formatParagraphs(plan.postLessonNotes) : '........................................................................................................................................<br/>........................................................................................................................................'}</p>

  ${refsHtml}
</body>
</html>
  `.trim();

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeFileName(plan.lessonTitle)}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatLessonPlanMarkdown(plan: LessonPlan): string {
  const orientationMeta = ORIENTATION_INFO[plan.orientation] || ORIENTATION_INFO.common;
  const lines: string[] = [];
  lines.push(`# ${plan.lessonTitle}`);
  lines.push(
    `**Môn:** ${plan.subject} · **Lớp:** ${plan.grade} (THPT) · **Định hướng:** ${orientationMeta.label} · **Bộ sách:** ${plan.bookSeries} · **Thời lượng:** ${plan.periods} tiết (${plan.totalMinutes} phút)`
  );
  if (plan.schoolName || plan.teacherName) {
    lines.push(
      `Trường: ${plan.schoolName || '...'} | Tổ: ${plan.department || '...'} | GV: ${plan.teacherName || '...'}`
    );
  }
  lines.push('');
  if (plan.yccdRef.length > 0) {
    lines.push('**Yêu cầu cần đạt (CTGDPT 2018):**');
    plan.yccdRef.forEach((i) => lines.push(`- ${i}`));
    lines.push('');
  }
  lines.push('## I. Mục tiêu bài học');
  lines.push('**1. Kiến thức:**');
  plan.objectives.knowledge.forEach((i) => lines.push(`- ${i}`));
  lines.push('**2. Năng lực chung:**');
  plan.objectives.generalCompetencies.forEach((i) => lines.push(`- ${i}`));
  lines.push('**3. Năng lực đặc thù:**');
  plan.objectives.specificCompetencies.forEach((i) => lines.push(`- ${i}`));
  if (plan.digitalCompetencies.length > 0) {
    lines.push('**4. Năng lực số phát triển (TT 02/2025 — mức NC1):**');
    plan.digitalCompetencies.forEach((item) => lines.push(`- **${item.code}:** ${item.description}`));
  }
  if (plan.aiIntegrationNote.trim()) {
    lines.push(`- **Gợi ý tích hợp giáo dục AI:** ${plan.aiIntegrationNote.trim()}`);
  }
  lines.push('**5. Phẩm chất:**');
  plan.objectives.qualities.forEach((i) => lines.push(`- ${i}`));
  lines.push('');
  lines.push('## II. Thiết bị dạy học và học liệu');
  lines.push('**Giáo viên:**');
  plan.materials.teacher.forEach((i) => lines.push(`- ${i}`));
  lines.push('**Học sinh:**');
  plan.materials.students.forEach((i) => lines.push(`- ${i}`));
  lines.push('');
  lines.push('## III. Tiến trình dạy học');
  plan.activities.forEach((act, idx) => {
    const meta = [
      plan.periods > 1 ? `Tiết ${act.periodNumber || 1}` : null,
      act.activityType || null,
      PHASE_LABELS[act.phase],
      `${act.durationMinutes} phút`,
      act.nlsCodes.length > 0 ? `NLS: ${act.nlsCodes.join(', ')}` : null,
    ]
      .filter(Boolean)
      .join(' · ');
    lines.push(`### ${idx + 1}. ${act.title} (${meta})`);
    lines.push(`- **Mục tiêu:** ${act.objective}`);
    lines.push(`- **Nội dung:** ${act.content}`);
    lines.push(`- **Sản phẩm dự kiến:** ${act.expectedProduct}`);
    lines.push(`- **B1. Chuyển giao nhiệm vụ:** ${act.steps.assignTask}`);
    lines.push(`- **B2. Thực hiện nhiệm vụ:** ${act.steps.performTask}`);
    lines.push(`- **B3. Báo cáo, thảo luận:** ${act.steps.reportDiscuss}`);
    lines.push(`- **B4. Kết luận, nhận định:** ${act.steps.conclude}`);
    if (act.differentiationNote) {
      lines.push(`- *Lưu ý sư phạm:* ${act.differentiationNote}`);
    }
    lines.push('');
  });
  if (plan.nlsAnalysisRows.length > 0) {
    lines.push('## PHÂN TÍCH PHÁT TRIỂN NĂNG LỰC SỐ CHO HỌC SINH');
    lines.push('| TT | Tên hoạt động | Tổ chức dạy học | Năng lực số |');
    lines.push('| --- | --- | --- | --- |');
    plan.nlsAnalysisRows.forEach((row, idx) => {
      lines.push(
        `| ${idx + 1} | ${row.activityTitle.replace(/\n/g, ' ')} | ${row.teachingOrg.replace(/\n/g, ' ')} | ${row.nlsSummary.replace(/\n/g, ' ')} |`
      );
    });
    lines.push('');
  }
  if (plan.boardOutline.length > 0) {
    lines.push('## IV. Gợi ý ghi bảng');
    plan.boardOutline.forEach((i) => lines.push(`- ${i}`));
    lines.push('');
  }
  if (plan.quickCheck.length > 0) {
    lines.push('## V. Kiểm tra nhanh');
    plan.quickCheck.forEach((q, idx) => {
      lines.push(`${idx + 1}. **(${q.level})** ${q.question}`);
      lines.push(`   - *Đáp án:* ${q.answer}`);
    });
    lines.push('');
  }
  if (plan.homework.length > 0) {
    lines.push('## VI. Dặn dò về nhà');
    plan.homework.forEach((i) => lines.push(`- ${i}`));
    lines.push('');
  }
  if (plan.postLessonNotes.trim()) {
    lines.push('## VII. Rút kinh nghiệm sau bài dạy');
    lines.push(plan.postLessonNotes.trim());
    lines.push('');
  }
  if (plan.referencesUsed.length > 0) {
    lines.push(`*Căn cứ đối chiếu:* ${plan.referencesUsed.join('; ')}.`);
  }
  return lines.join('\n');
}
