import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  FileText,
  Printer,
  SlidersHorizontal,
} from 'lucide-react';

interface GuidePanelProps {
  onBackToStudio: () => void;
}

export function GuidePanel({ onBackToStudio }: GuidePanelProps) {
  const steps = [
    {
      num: '01',
      icon: BookOpen,
      title: 'Chọn bài trong Kho SGK / PPCT hoặc tải trang sách',
      description:
        'Bạn có thể chọn nhanh một bài trong 101 bài PPCT Tin học THPT để nạp sẵn định hướng, số tiết và mã năng lực số (NC1), hoặc dán văn bản/tải tối đa 6 ảnh chụp trang sách, tệp PDF.',
    },
    {
      num: '02',
      icon: SlidersHorizontal,
      title: 'Thiết lập khung CV 5512, định hướng ICT/CS và mã NLS',
      description:
        'Chọn khối lớp 10, 11 hoặc 12, định hướng Dùng chung / Tin học ứng dụng (ICT) / Khoa học máy tính (CS), cùng mẫu Công văn 5512 hoặc bản rút gọn. Gắn đúng mã chỉ báo NC1 theo TT 02/2025/TT-BGDĐT mà học sinh thực sự thực hiện trong bài.',
    },
    {
      num: '03',
      icon: FileText,
      title: 'Đối chiếu chuẩn văn bản và tinh chỉnh từng hoạt động',
      description:
        'Sau khi có bản nháp, rà soát mục Đối chiếu chuẩn văn bản (tổng số phút theo tiết, độ phủ mã NLS, bảng phân tích 4 cột và đáp án đánh giá nhanh). Chỉnh sửa trực tiếp trên trang A4 hoặc tinh chỉnh riêng từng hoạt động.',
    },
    {
      num: '04',
      icon: Printer,
      title: 'Lưu cục bộ hoặc đồng bộ đám mây, xuất Word / PDF A4',
      description:
        'Dùng ngay không cần đăng nhập trên thiết bị này, hoặc đăng nhập Google / Email để sao lưu, liên kết tài khoản và đồng bộ đa máy. Khi hoàn tất, xuất file Word (.doc) định dạng Times New Roman khổ A4 hoặc in PDF sắc nét.',
    },
  ];

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-[#332C25] bg-[#1C1916] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#F07C41]">
            Cẩm nang soạn giáo án THPT
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F5EFE8] sm:text-3xl">
            Quy trình soạn kế hoạch bài dạy lớp 10, 11, 12
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToStudio}
          className="inline-flex cursor-pointer items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-xl border border-[#3A322A] bg-[#24201C] px-4 py-2 text-sm font-medium text-[#F5EFE8] transition-colors hover:border-[#F07C41]/60 hover:text-[#F07C41] sm:self-auto"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại soạn</span>
        </button>
      </div>

      <div className="divide-y divide-[#2B251F] overflow-hidden rounded-2xl border border-[#332C25] bg-[#1C1916] px-6">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <section
              key={step.num}
              className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-[88px_1fr] sm:items-start"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-semibold tabular-nums text-[#F07C41]">
                  {step.num}.
                </span>
                <Icon className="h-5 w-5 text-[#9E9489]" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#F5EFE8] sm:text-lg">{step.title}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#C7BEB3]">
                  {step.description}
                </p>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-[#332C25] bg-[#1C1916] p-6">
        <h2 className="text-base font-semibold text-[#F5EFE8]">
          Các mẫu kế hoạch bài dạy cấp THPT
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#2E2720] text-xs font-semibold text-[#9E9489]">
                <th className="py-2.5 pr-4">Mẫu giáo án</th>
                <th className="py-2.5 pr-4">Phù hợp</th>
                <th className="py-2.5">Nội dung chính</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2B251F] text-[#C7BEB3]">
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#F5EFE8]">Công văn 5512</td>
                <td className="py-3 pr-4">Bài dạy mới, thao giảng, hồ sơ tổ chuyên môn</td>
                <td className="py-3">
                  Đầy đủ YCCĐ (CTGDPT 2018), mục tiêu NLS mức NC1, 4 bước tổ chức mỗi hoạt động và
                  bảng phân tích phát triển NLS 4 cột.
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-[#F5EFE8]">Bản rút gọn THPT</td>
                <td className="py-3 pr-4">Ôn tập, dạy bù, chuẩn bị nhanh</td>
                <td className="py-3">
                  Cô đọng trọng tâm, thời lượng từng tiết và mã NLS thực chất để dễ theo dõi trên
                  lớp.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-[#332C25] bg-[#1C1916] p-6">
        <h2 className="text-base font-semibold text-[#F5EFE8]">
          Nguyên tắc đối chiếu văn bản &amp; tích hợp năng lực số
        </h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#C7BEB3]">
          <li>
            • <strong className="font-semibold text-[#F5EFE8]">CTGDPT 2018 (TT 32/2018/TT-BGDĐT):</strong>{' '}
            Môn Tin học THPT phân hóa hai định hướng{' '}
            <span className="font-medium text-[#F5EFE8]">Tin học ứng dụng (ICT)</span> (~50% thực hành) và{' '}
            <span className="font-medium text-[#F5EFE8]">Khoa học máy tính (CS)</span> (~35% thực hành), với 5 năng lực đặc thù NLa–NLe.
          </li>
          <li>
            • <strong className="font-semibold text-[#F5EFE8]">Tài liệu tập huấn NLS 2025 &amp; TT 02/2025:</strong>{' '}
            Tránh lồng ghép hình thức; chỉ gán mã chỉ báo mức Nâng cao 1 (NC1) vào hoạt động học sinh
            thực sự thực hiện thao tác số và giải thích rõ trong bảng 4 cột.
          </li>
          <li>
            • <strong className="font-semibold text-[#F5EFE8]">Kho ghi chú riêng:</strong> Bạn có thể
            bổ sung quy định của Sở/trường tại mục{' '}
            <span className="font-medium text-[#F07C41]">Thông tư &amp; NL → Ghi chú riêng</span> để tự động đính kèm khi soạn.
          </li>
        </ul>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-amber-100">Lưu ý về QĐ 2422/QĐ-BGDĐT (18/08/2026):</strong> Tệp
            PDF hiện có chỉ gồm 01 trang Quyết định ký ban hành, chưa kèm phụ lục Khung nội dung giáo
            dục AI chi tiết. Do đó, khi bật gợi ý tích hợp giáo dục AI, ứng dụng đối chiếu theo Miền
            VI (6.1, 6.2, 6.3) trong Thông tư 02/2025/TT-BGDĐT và không tự suy diễn nội dung phụ lục.
          </span>
        </div>
      </div>
    </main>
  );
}
