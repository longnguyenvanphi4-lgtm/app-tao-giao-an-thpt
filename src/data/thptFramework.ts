import type { OrientationId, TextbookSample } from '../types/lessonPlan.ts';

export interface ReferenceDocumentMeta {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  issuer: string;
  issuedDate: string;
  pages: number;
  category: 'legal' | 'curriculum' | 'training' | 'textbook';
  url: string;
  summary: string;
  note?: string;
}

export interface NlsIndicator {
  code: string;
  domainId: string;
  componentId: string;
  componentName: string;
  description: string;
}

export interface NlsComponent {
  id: string;
  domainId: string;
  name: string;
  indicators: NlsIndicator[];
}

export interface NlsDomain {
  id: string;
  roman: string;
  name: string;
  summary: string;
  components: NlsComponent[];
}

export interface InformaticsCompetency {
  code: string;
  name: string;
  thptGeneral: string;
  ictNote?: string;
  csNote?: string;
}

export interface ThptCurriculumLesson {
  id: string;
  grade: 'Lớp 10' | 'Lớp 11' | 'Lớp 12';
  subject: string;
  bookSeries: string;
  topic: string;
  lessonNumber: string;
  title: string;
  periodsText: string;
  periods: number;
  lessonKind: 'LT' | 'TH' | 'LT+TH';
  orientation: OrientationId;
  yccd: string[];
  suggestedNlsCodes: string[];
  nlsNote?: string;
  sampleContent?: string;
}

export const REFERENCE_DOCUMENTS: ReferenceDocumentMeta[] = [
  {
    id: 'tt32-tin-hoc',
    code: 'TT 32/2018/TT-BGDĐT',
    title: 'Chương trình giáo dục phổ thông môn Tin học',
    shortTitle: 'CTGDPT 2018 — Tin học',
    issuer: 'Bộ Giáo dục và Đào tạo',
    issuedDate: '26/12/2018',
    pages: 85,
    category: 'curriculum',
    url: '/assets/aistudio/Mon_Tin_hoc_0cde1d10.pdf',
    summary:
      'Quy định mục tiêu, 5 thành phần năng lực tin học (NLa–NLe), 3 mạch kiến thức (DL, ICT, CS), 7 chủ đề A–G, thời lượng 70 tiết/năm học và 35 tiết chuyên đề ở cấp THPT.',
  },
  {
    id: 'tt02-nls',
    code: 'TT 02/2025/TT-BGDĐT',
    title: 'Khung năng lực số cho người học',
    shortTitle: 'Khung năng lực số (TT 02/2025)',
    issuer: 'Bộ Giáo dục và Đào tạo',
    issuedDate: '24/01/2025',
    pages: 43,
    category: 'legal',
    url: '/assets/aistudio/TT_02_Q__khung_n_ng_l_c_s__cho_ng__i_h_c_6909d8f4.pdf',
    summary:
      'Văn bản pháp quy xác lập 6 miền năng lực, 24 năng lực thành phần và các bậc trình độ cho người học trong hệ thống giáo dục quốc dân; cấp THPT đối chiếu mức Nâng cao 1 (NC1).',
  },
  {
    id: 'qd2422-ai',
    code: 'QĐ 2422/QĐ-BGDĐT',
    title: 'Quyết định ban hành Khung nội dung giáo dục trí tuệ nhân tạo cho học sinh phổ thông',
    shortTitle: 'Giáo dục AI (QĐ 2422/QĐ-BGDĐT)',
    issuer: 'Bộ Giáo dục và Đào tạo',
    issuedDate: '18/08/2026',
    pages: 1,
    category: 'legal',
    url: '/assets/aistudio/2422_QD_BGDDT.signed_26ab6_57d7991c.pdf',
    summary:
      'Quyết định do Thứ trưởng thường trực Phạm Ngọc Thưởng ký ban hành Khung nội dung giáo dục AI cho học sinh phổ thông (căn cứ NQ 57-NQ/TW, NQ 71-NQ/TW và NQ 281/NQ-CP).',
    note: 'Tệp PDF đính kèm chỉ gồm 01 trang Quyết định ký ban hành, chưa có phụ lục Khung nội dung chi tiết. Khi bật gợi ý tích hợp AI, hệ thống căn cứ Miền VI (6.1, 6.2, 6.3) trong TT 02/2025/TT-BGDĐT và không tự suy diễn nội dung phụ lục chưa đính kèm.',
  },
  {
    id: 'tap-huan-nls-thpt',
    code: 'TLTH THPT 2025',
    title: 'Tài liệu tập huấn giáo viên: Hướng dẫn phát triển năng lực số cho học sinh THPT',
    shortTitle: 'Tài liệu tập huấn NLS THPT',
    issuer: 'Bộ Giáo dục và Đào tạo (lưu hành nội bộ)',
    issuedDate: '2025',
    pages: 174,
    category: 'training',
    url: '/assets/aistudio/THPT_Tai_lieu_tap_huan_phat_trien_NLS_7bd761cf.pdf',
    summary:
      'Hướng dẫn tích hợp NLS theo CV 5512 & CV 3456 tránh lồng ghép hình thức; có PPCT gắn mã chỉ báo NLS cho Tin học 10–11–12, bảng phân tích NLS 4 cột và Phụ lục 1 bảng mã NC1.',
  },
  {
    id: 'sgk-tin-10-kntt',
    code: 'SGK KNTT 10',
    title: 'Sách giáo khoa Tin học 10 — Kết nối tri thức với cuộc sống (Bản in thử)',
    shortTitle: 'SGK Tin học 10 KNTT',
    issuer: 'NXB Giáo dục Việt Nam',
    issuedDate: 'CTGDPT 2018',
    pages: 170,
    category: 'textbook',
    url: '/assets/aistudio/sgk-tin-hoc-10-kntt-17627059014921103889657_12e79128.pdf',
    summary:
      'Tài liệu đối chiếu trực tiếp cấu trúc bài học Tin học 10 KNTT (Mục tiêu → Khởi động → Hoạt động → Kiến thức mới → Thực hành → Luyện tập → Vận dụng), gồm 34 bài học.',
  },
  {
    id: 'sgk-tin-11-kntt',
    code: 'SGK KNTT 11 (ICT)',
    title: 'Sách giáo khoa Tin học 11 — Định hướng Tin học ứng dụng (Kết nối tri thức với cuộc sống)',
    shortTitle: 'SGK Tin học 11 KNTT (ICT)',
    issuer: 'NXB Giáo dục Việt Nam',
    issuedDate: 'Bản mẫu 11/2022',
    pages: 155,
    category: 'textbook',
    url: '/assets/aistudio/11-tin-hoc-11-tin-hoc-ung-dung-nguyen-son-17634535577311047528956_7fee2776.pdf',
    summary:
      'Đầy đủ 7 chủ đề, 31 bài học (Bài 1–16 phần chung ICT & CS; Bài 17–31 phần riêng định hướng Tin học ứng dụng: MySQL & HeidiSQL, GIMP 2.10.24, VideoPad) và bảng giải thích thuật ngữ (tr. 151).',
    note: 'Tệp là bản mẫu tháng 11/2022; có 01 trang ảnh cá nhân bị xen nhầm ở trang PDF 47 (giữa tr. 45 và tr. 46 của sách), không ảnh hưởng nội dung bài học. Lưu ý khác biệt phần mềm so với PPCT Cánh Diều trong TLTH 2025: KNTT dùng MySQL/HeidiSQL và VideoPad (thay vì Microsoft Access và Animiz).',
  },
  {
    id: 'sgk-tin-12-kntt',
    code: 'SGK KNTT 12 (ICT)',
    title: 'Sách giáo khoa Tin học 12 — Định hướng Tin học ứng dụng (Kết nối tri thức với cuộc sống)',
    shortTitle: 'SGK Tin học 12 KNTT (ICT)',
    issuer: 'NXB Giáo dục Việt Nam (Tái bản lần 2)',
    issuedDate: 'QĐ 1882 (29/06/2023)',
    pages: 81,
    category: 'textbook',
    url: '/assets/aistudio/SGK_Tin_h_c_12_-___nh_h__ng_Tin_h_c__ng_d_ng-mau_compressed_5b940f70.pdf',
    summary:
      'Gồm mục lục đầy đủ 28 bài (tr. 4) và nội dung chi tiết Bài 1–14 (tr. 5–78): Trí tuệ nhân tạo (Bài 1–2), Mạng máy tính & giao thức (Bài 3–5), Giao tiếp & ứng xử trên không gian mạng (Bài 6), HTML & CSS cơ bản (Bài 7–14).',
    note: 'Tệp PDF đính kèm chỉ có nội dung từ trang 1 đến trang 78 (Bài 14 dừng dở giữa mục 1c "Định dạng văn bản bằng CSS") và trang bìa sau; các trang 79–156 (Bài 15–28: CSS tiếp, Hướng nghiệp, Kết nối thiết bị số, Google Sites và Bảng giải thích thuật ngữ) chưa có trong tệp. Hệ thống không tự suy diễn nội dung các trang còn thiếu.',
  },
];

export const NLS_DOMAINS: NlsDomain[] = [
  {
    id: '1',
    roman: 'I',
    name: 'Khai thác dữ liệu và thông tin',
    summary: 'Xác định nhu cầu, tìm kiếm, đánh giá độ tin cậy và tổ chức lưu trữ dữ liệu số.',
    components: [
      {
        id: '1.1',
        domainId: '1',
        name: 'Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số',
        indicators: [
          {
            code: '1.1.NC1a',
            domainId: '1',
            componentId: '1.1',
            componentName: 'Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số',
            description: 'Đáp ứng được nhu cầu thông tin.',
          },
          {
            code: '1.1.NC1b',
            domainId: '1',
            componentId: '1.1',
            componentName: 'Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số',
            description:
              'Áp dụng được kỹ thuật tìm kiếm để lấy được dữ liệu, thông tin và nội dung trong môi trường số.',
          },
          {
            code: '1.1.NC1c',
            domainId: '1',
            componentId: '1.1',
            componentName: 'Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số',
            description:
              'Chỉ cho người khác cách truy cập những dữ liệu, thông tin và nội dung này cũng như điều hướng giữa chúng.',
          },
          {
            code: '1.1.NC1d',
            domainId: '1',
            componentId: '1.1',
            componentName: 'Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số',
            description: 'Tự đề xuất được chiến lược tìm kiếm.',
          },
        ],
      },
      {
        id: '1.2',
        domainId: '1',
        name: 'Đánh giá dữ liệu, thông tin và nội dung số',
        indicators: [
          {
            code: '1.2.NC1a',
            domainId: '1',
            componentId: '1.2',
            componentName: 'Đánh giá dữ liệu, thông tin và nội dung số',
            description:
              'Thực hiện đánh giá được độ tin cậy và độ chính xác của các nguồn dữ liệu, thông tin và nội dung số.',
          },
          {
            code: '1.2.NC1b',
            domainId: '1',
            componentId: '1.2',
            componentName: 'Đánh giá dữ liệu, thông tin và nội dung số',
            description: 'Tiến hành đánh giá được các dữ liệu, thông tin và nội dung số khác nhau.',
          },
        ],
      },
      {
        id: '1.3',
        domainId: '1',
        name: 'Quản lý dữ liệu, thông tin và nội dung số',
        indicators: [
          {
            code: '1.3.NC1a',
            domainId: '1',
            componentId: '1.3',
            componentName: 'Quản lý dữ liệu, thông tin và nội dung số',
            description:
              'Thao tác được thông tin, dữ liệu và nội dung để tổ chức, lưu trữ và truy xuất dễ dàng hơn.',
          },
          {
            code: '1.3.NC1b',
            domainId: '1',
            componentId: '1.3',
            componentName: 'Quản lý dữ liệu, thông tin và nội dung số',
            description:
              'Triển khai được việc tổ chức và sắp xếp dữ liệu, thông tin và nội dung trong môi trường có cấu trúc.',
          },
        ],
      },
    ],
  },
  {
    id: '2',
    roman: 'II',
    name: 'Giao tiếp và hợp tác trong môi trường số',
    summary: 'Tương tác, chia sẻ, thực hiện trách nhiệm công dân, ứng xử văn minh và quản lý danh tính số.',
    components: [
      {
        id: '2.1',
        domainId: '2',
        name: 'Tương tác thông qua công nghệ số',
        indicators: [
          {
            code: '2.1.NC1a',
            domainId: '2',
            componentId: '2.1',
            componentName: 'Tương tác thông qua công nghệ số',
            description: 'Sử dụng được nhiều công nghệ số để tương tác.',
          },
          {
            code: '2.1.NC1b',
            domainId: '2',
            componentId: '2.1',
            componentName: 'Tương tác thông qua công nghệ số',
            description:
              'Cho người khác thấy phương tiện giao tiếp số phù hợp nhất cho một bối cảnh cụ thể.',
          },
        ],
      },
      {
        id: '2.2',
        domainId: '2',
        name: 'Chia sẻ thông tin và nội dung thông qua công nghệ số',
        indicators: [
          {
            code: '2.2.NC1a',
            domainId: '2',
            componentId: '2.2',
            componentName: 'Chia sẻ thông tin và nội dung thông qua công nghệ số',
            description:
              'Chia sẻ dữ liệu, thông tin và nội dung số thông qua nhiều công cụ số phù hợp.',
          },
          {
            code: '2.2.NC1b',
            domainId: '2',
            componentId: '2.2',
            componentName: 'Chia sẻ thông tin và nội dung thông qua công nghệ số',
            description:
              'Hướng dẫn người khác cách đóng vai trò trung gian để chia sẻ thông tin và nội dung thông qua công nghệ số.',
          },
          {
            code: '2.2.NC1c',
            domainId: '2',
            componentId: '2.2',
            componentName: 'Chia sẻ thông tin và nội dung thông qua công nghệ số',
            description: 'Áp dụng được nhiều phương pháp tham chiếu và ghi nguồn khác nhau.',
          },
        ],
      },
      {
        id: '2.3',
        domainId: '2',
        name: 'Sử dụng công nghệ số để thực hiện trách nhiệm công dân',
        indicators: [
          {
            code: '2.3.NC1a',
            domainId: '2',
            componentId: '2.3',
            componentName: 'Sử dụng công nghệ số để thực hiện trách nhiệm công dân',
            description: 'Đề xuất được các dịch vụ số khác nhau để tham gia vào xã hội.',
          },
          {
            code: '2.3.NC1b',
            domainId: '2',
            componentId: '2.3',
            componentName: 'Sử dụng công nghệ số để thực hiện trách nhiệm công dân',
            description:
              'Sử dụng được các công nghệ số thích hợp để tự mình trang bị và tham gia vào xã hội như một công dân.',
          },
        ],
      },
      {
        id: '2.4',
        domainId: '2',
        name: 'Hợp tác thông qua công nghệ số',
        indicators: [
          {
            code: '2.4.NC1a',
            domainId: '2',
            componentId: '2.4',
            componentName: 'Hợp tác thông qua công nghệ số',
            description:
              'Đề xuất được các công cụ và công nghệ số khác nhau cho các quá trình hợp tác.',
          },
        ],
      },
      {
        id: '2.5',
        domainId: '2',
        name: 'Thực hiện quy tắc ứng xử trên mạng',
        indicators: [
          {
            code: '2.5.NC1a',
            domainId: '2',
            componentId: '2.5',
            componentName: 'Thực hiện quy tắc ứng xử trên mạng',
            description:
              'Áp dụng được các chuẩn mực hành vi và bí quyết khác nhau khi sử dụng công nghệ số và tương tác trong môi trường số.',
          },
          {
            code: '2.5.NC1b',
            domainId: '2',
            componentId: '2.5',
            componentName: 'Thực hiện quy tắc ứng xử trên mạng',
            description:
              'Áp dụng được các chiến lược giao tiếp khác nhau trong môi trường số một cách phù hợp.',
          },
          {
            code: '2.5.NC1c',
            domainId: '2',
            componentId: '2.5',
            componentName: 'Thực hiện quy tắc ứng xử trên mạng',
            description:
              'Áp dụng được các khía cạnh đa dạng về văn hóa và thế hệ khác nhau để xem xét trong môi trường số.',
          },
        ],
      },
      {
        id: '2.6',
        domainId: '2',
        name: 'Quản lý danh tính số',
        indicators: [
          {
            code: '2.6.NC1a',
            domainId: '2',
            componentId: '2.6',
            componentName: 'Quản lý danh tính số',
            description: 'Sử dụng được nhiều danh tính số khác nhau.',
          },
          {
            code: '2.6.NC1b',
            domainId: '2',
            componentId: '2.6',
            componentName: 'Quản lý danh tính số',
            description:
              'Áp dụng được các cách khác nhau để bảo vệ danh tính trực tuyến của bản thân.',
          },
          {
            code: '2.6.NC1c',
            domainId: '2',
            componentId: '2.6',
            componentName: 'Quản lý danh tính số',
            description:
              'Sử dụng được dữ liệu tạo ra thông qua công cụ, môi trường và một số dịch vụ số.',
          },
        ],
      },
    ],
  },
  {
    id: '3',
    roman: 'III',
    name: 'Sáng tạo nội dung số',
    summary: 'Tạo, tích hợp nội dung đa phương tiện, thực thi bản quyền và lập trình giải quyết vấn đề.',
    components: [
      {
        id: '3.1',
        domainId: '3',
        name: 'Phát triển nội dung số',
        indicators: [
          {
            code: '3.1.NC1a',
            domainId: '3',
            componentId: '3.1',
            componentName: 'Phát triển nội dung số',
            description:
              'Áp dụng được các cách tạo và chỉnh sửa nội dung ở các định dạng khác nhau.',
          },
          {
            code: '3.1.NC1b',
            domainId: '3',
            componentId: '3.1',
            componentName: 'Phát triển nội dung số',
            description:
              'Chỉ ra được những cách thể hiện bản thân thông qua việc tạo ra các nội dung số.',
          },
        ],
      },
      {
        id: '3.2',
        domainId: '3',
        name: 'Tích hợp và tạo lập lại nội dung số',
        indicators: [
          {
            code: '3.2.NC1a',
            domainId: '3',
            componentId: '3.2',
            componentName: 'Tích hợp và tạo lập lại nội dung số',
            description:
              'Làm việc với các mục nội dung và thông tin mới khác nhau, sửa đổi, tinh chỉnh, cải thiện và tích hợp chúng để tạo ra những mục mới và độc đáo.',
          },
        ],
      },
      {
        id: '3.3',
        domainId: '3',
        name: 'Thực thi bản quyền và giấy phép',
        indicators: [
          {
            code: '3.3.NC1a',
            domainId: '3',
            componentId: '3.3',
            componentName: 'Thực thi bản quyền và giấy phép',
            description:
              'Áp dụng được các quy định khác nhau về bản quyền và giấy phép cho dữ liệu, thông tin và nội dung số.',
          },
        ],
      },
      {
        id: '3.4',
        domainId: '3',
        name: 'Lập trình',
        indicators: [
          {
            code: '3.4.NC1a',
            domainId: '3',
            componentId: '3.4',
            componentName: 'Lập trình',
            description:
              'Tự thao tác được bằng các hướng dẫn dành cho hệ thống máy tính để giải quyết một vấn đề khác hoặc thực hiện các nhiệm vụ khác nhau.',
          },
        ],
      },
    ],
  },
  {
    id: '4',
    roman: 'IV',
    name: 'An toàn',
    summary: 'Bảo vệ thiết bị, dữ liệu cá nhân, quyền riêng tư, sức khỏe số và môi trường.',
    components: [
      {
        id: '4.1',
        domainId: '4',
        name: 'Bảo vệ thiết bị',
        indicators: [
          {
            code: '4.1.NC1a',
            domainId: '4',
            componentId: '4.1',
            componentName: 'Bảo vệ thiết bị',
            description:
              'Áp dụng được các cách khác nhau để bảo vệ thiết bị và nội dung số.',
          },
          {
            code: '4.1.NC1b',
            domainId: '4',
            componentId: '4.1',
            componentName: 'Bảo vệ thiết bị',
            description:
              'Nhận thức được sự đa dạng của các rủi ro và đe dọa trong môi trường số.',
          },
          {
            code: '4.1.NC1c',
            domainId: '4',
            componentId: '4.1',
            componentName: 'Bảo vệ thiết bị',
            description: 'Áp dụng được các biện pháp an toàn và bảo mật.',
          },
        ],
      },
      {
        id: '4.2',
        domainId: '4',
        name: 'Bảo vệ dữ liệu cá nhân và quyền riêng tư',
        indicators: [
          {
            code: '4.2.NC1a',
            domainId: '4',
            componentId: '4.2',
            componentName: 'Bảo vệ dữ liệu cá nhân và quyền riêng tư',
            description:
              'Áp dụng được các cách thức khác nhau để bảo vệ dữ liệu cá nhân và quyền riêng tư trong môi trường số.',
          },
          {
            code: '4.2.NC1b',
            domainId: '4',
            componentId: '4.2',
            componentName: 'Bảo vệ dữ liệu cá nhân và quyền riêng tư',
            description:
              'Áp dụng được các cách thức đặc thù để chia sẻ dữ liệu cá nhân một cách an toàn.',
          },
          {
            code: '4.2.NC1c',
            domainId: '4',
            componentId: '4.2',
            componentName: 'Bảo vệ dữ liệu cá nhân và quyền riêng tư',
            description:
              'Giải thích được các tuyên bố trong chính sách quyền riêng tư về cách sử dụng dữ liệu cá nhân trong các dịch vụ số.',
          },
        ],
      },
      {
        id: '4.3',
        domainId: '4',
        name: 'Bảo vệ sức khỏe và an sinh số',
        indicators: [
          {
            code: '4.3.NC1a',
            domainId: '4',
            componentId: '4.3',
            componentName: 'Bảo vệ sức khỏe và an sinh số',
            description:
              'Trình bày được các cách thức khác nhau để tránh rủi ro và đe dọa đến sức khỏe thể chất và tinh thần khi sử dụng công nghệ số.',
          },
          {
            code: '4.3.NC1b',
            domainId: '4',
            componentId: '4.3',
            componentName: 'Bảo vệ sức khỏe và an sinh số',
            description:
              'Áp dụng được các cách thức khác nhau để bảo vệ bản thân và người khác khỏi nguy cơ trong môi trường số.',
          },
          {
            code: '4.3.NC1c',
            domainId: '4',
            componentId: '4.3',
            componentName: 'Bảo vệ sức khỏe và an sinh số',
            description:
              'Trình bày được các công nghệ số khác nhau giúp tăng cường thịnh vượng xã hội và sự hòa hợp trong xã hội.',
          },
        ],
      },
      {
        id: '4.4',
        domainId: '4',
        name: 'Bảo vệ môi trường',
        indicators: [
          {
            code: '4.4.NC1a',
            domainId: '4',
            componentId: '4.4',
            componentName: 'Bảo vệ môi trường',
            description:
              'Trình bày được các cách thức khác nhau để bảo vệ môi trường khỏi tác động của công nghệ số và việc sử dụng công nghệ số.',
          },
        ],
      },
    ],
  },
  {
    id: '5',
    roman: 'V',
    name: 'Giải quyết vấn đề',
    summary: 'Xử lý sự cố kỹ thuật, lựa chọn giải pháp công nghệ, sáng tạo và tự cải thiện năng lực số.',
    components: [
      {
        id: '5.1',
        domainId: '5',
        name: 'Giải quyết các vấn đề kỹ thuật',
        indicators: [
          {
            code: '5.1.NC1a',
            domainId: '5',
            componentId: '5.1',
            componentName: 'Giải quyết các vấn đề kỹ thuật',
            description:
              'Đánh giá được các vấn đề kỹ thuật khi sử dụng môi trường số và vận hành các thiết bị số.',
          },
          {
            code: '5.1.NC1b',
            domainId: '5',
            componentId: '5.1',
            componentName: 'Giải quyết các vấn đề kỹ thuật',
            description: 'Áp dụng được các giải pháp khác nhau cho chúng.',
          },
        ],
      },
      {
        id: '5.2',
        domainId: '5',
        name: 'Xác định nhu cầu và giải pháp công nghệ',
        indicators: [
          {
            code: '5.2.NC1a',
            domainId: '5',
            componentId: '5.2',
            componentName: 'Xác định nhu cầu và giải pháp công nghệ',
            description: 'Đánh giá được nhu cầu cá nhân.',
          },
          {
            code: '5.2.NC1b',
            domainId: '5',
            componentId: '5.2',
            componentName: 'Xác định nhu cầu và giải pháp công nghệ',
            description:
              'Áp dụng được các công cụ số và các giải pháp công nghệ có thể có để giải quyết những nhu cầu đó.',
          },
          {
            code: '5.2.NC1c',
            domainId: '5',
            componentId: '5.2',
            componentName: 'Xác định nhu cầu và giải pháp công nghệ',
            description:
              'Sử dụng được các cách khác nhau để điều chỉnh và tùy chỉnh môi trường số theo nhu cầu cá nhân.',
          },
        ],
      },
      {
        id: '5.3',
        domainId: '5',
        name: 'Sử dụng sáng tạo công nghệ số',
        indicators: [
          {
            code: '5.3.NC1a',
            domainId: '5',
            componentId: '5.3',
            componentName: 'Sử dụng sáng tạo công nghệ số',
            description:
              'Áp dụng được các công cụ và công nghệ số khác nhau để tạo ra kiến thức cũng như các quy trình và sản phẩm đổi mới.',
          },
          {
            code: '5.3.NC1b',
            domainId: '5',
            componentId: '5.3',
            componentName: 'Sử dụng sáng tạo công nghệ số',
            description:
              'Áp dụng xử lý nhận thức của cá nhân và tập thể để giải quyết các vấn đề khái niệm và tình huống có vấn đề khác nhau trong môi trường số.',
          },
        ],
      },
      {
        id: '5.4',
        domainId: '5',
        name: 'Xác định các vấn đề cần cải thiện về năng lực số',
        indicators: [
          {
            code: '5.4.NC1a',
            domainId: '5',
            componentId: '5.4',
            componentName: 'Xác định các vấn đề cần cải thiện về năng lực số',
            description:
              'Chứng minh được năng lực số của bản thân cần được cải thiện hoặc cập nhật ở đâu.',
          },
          {
            code: '5.4.NC1b',
            domainId: '5',
            componentId: '5.4',
            componentName: 'Xác định các vấn đề cần cải thiện về năng lực số',
            description:
              'Minh họa được những cách khác nhau để hỗ trợ người khác phát triển năng lực số của họ.',
          },
          {
            code: '5.4.NC1c',
            domainId: '5',
            componentId: '5.4',
            componentName: 'Xác định các vấn đề cần cải thiện về năng lực số',
            description:
              'Đề xuất được các cơ hội khác nhau để phát triển bản thân và cập nhật sự phát triển công nghệ số.',
          },
        ],
      },
    ],
  },
  {
    id: '6',
    roman: 'VI',
    name: 'Ứng dụng trí tuệ nhân tạo',
    summary: 'Hiểu biết về AI (kể cả Gen AI), sử dụng AI có đạo đức, trách nhiệm và đánh giá công cụ AI.',
    components: [
      {
        id: '6.1',
        domainId: '6',
        name: 'Hiểu biết về AI (trong đó có Gen AI)',
        indicators: [
          {
            code: '6.1.NC1a',
            domainId: '6',
            componentId: '6.1',
            componentName: 'Hiểu biết về AI (trong đó có Gen AI)',
            description: 'Phân tích được cách AI hoạt động trong các ứng dụng cụ thể.',
          },
          {
            code: '6.1.NC1b',
            domainId: '6',
            componentId: '6.1',
            componentName: 'Hiểu biết về AI (trong đó có Gen AI)',
            description: 'So sánh được các hệ thống AI khác nhau và cách chúng xử lý dữ liệu.',
          },
        ],
      },
      {
        id: '6.2',
        domainId: '6',
        name: 'Sử dụng AI có đạo đức và trách nhiệm',
        indicators: [
          {
            code: '6.2.NC1a',
            domainId: '6',
            componentId: '6.2',
            componentName: 'Sử dụng AI có đạo đức và trách nhiệm',
            description:
              'Phát triển được các ứng dụng AI tùy chỉnh để giải quyết các vấn đề cụ thể.',
          },
          {
            code: '6.2.NC1b',
            domainId: '6',
            componentId: '6.2',
            componentName: 'Sử dụng AI có đạo đức và trách nhiệm',
            description: 'Điều chỉnh được các hệ thống AI để phù hợp với nhu cầu cụ thể.',
          },
          {
            code: '6.2.NC1c',
            domainId: '6',
            componentId: '6.2',
            componentName: 'Sử dụng AI có đạo đức và trách nhiệm',
            description:
              'Đánh giá và giảm thiểu được các rủi ro đạo đức và pháp lý liên quan đến việc sử dụng AI.',
          },
        ],
      },
      {
        id: '6.3',
        domainId: '6',
        name: 'Đánh giá các công cụ AI',
        indicators: [
          {
            code: '6.3.NC1a',
            domainId: '6',
            componentId: '6.3',
            componentName: 'Đánh giá các công cụ AI',
            description: 'Đánh giá được độ chính xác và tin cậy của các hệ thống AI.',
          },
          {
            code: '6.3.NC1b',
            domainId: '6',
            componentId: '6.3',
            componentName: 'Đánh giá các công cụ AI',
            description: 'Xem xét được các kết quả và đưa ra nhận xét về hiệu quả của hệ thống AI.',
          },
        ],
      },
    ],
  },
];

export const NLS_INDICATORS_NC1: NlsIndicator[] = NLS_DOMAINS.flatMap((domain) =>
  domain.components.flatMap((comp) => comp.indicators)
);

export const NLS_INDICATOR_MAP: Record<string, NlsIndicator> = Object.fromEntries(
  NLS_INDICATORS_NC1.map((item) => [item.code, item])
);

export const INFORMATICS_COMPETENCIES: InformaticsCompetency[] = [
  {
    code: 'NLa',
    name: 'Sử dụng và quản lí các phương tiện CNTT và truyền thông',
    thptGeneral:
      'Phối hợp và sử dụng đúng cách các hệ thống kĩ thuật số thông dụng; mô tả chức năng các bộ phận bên trong máy tính, thông số thiết bị; sử dụng chức năng chủ yếu của hệ điều hành; so sánh mạng LAN và Internet, khái niệm IoT và dịch vụ mạng.',
    ictNote:
      'Kết nối PC với thiết bị số thông dụng; bảo vệ dữ liệu, cài đặt/gỡ bỏ phần mềm; sử dụng thiết kế đồ họa, chỉnh sửa ảnh, làm phim hoạt hình và bảng tính phân tích dữ liệu.',
    csNote:
      'Hiểu nguyên lí hoạt động của hệ thống thông tin, phép toán nhị phân cơ bản và ứng dụng hệ nhị phân trong tin học; sơ lược thiết kế mạng.',
  },
  {
    code: 'NLb',
    name: 'Ứng xử phù hợp trong môi trường số',
    thptGeneral:
      'Trình bày và nêu ví dụ về quy định quyền thông tin, bản quyền; nhận diện phần mềm độc hại, lừa đảo và thông tin xấu; bảo vệ dữ liệu và tài khoản cá nhân; thể hiện tính nhân văn trong thế giới ảo và ý thức trách nhiệm.',
  },
  {
    code: 'NLc',
    name: 'Giải quyết vấn đề với sự hỗ trợ của CNTT và truyền thông',
    thptGeneral:
      'Biết cấu trúc dữ liệu, thuật toán sắp xếp/tìm kiếm cơ bản, viết được chương trình, tạo trang web đơn giản; biết khái niệm CSDL; tìm kiếm, đánh giá nguồn tin tin cậy; có hiểu biết ban đầu về trí tuệ nhân tạo (AI).',
    ictNote:
      'Tổ chức lưu trữ, khai thác dữ liệu cho bài toán quản lí; dùng chức năng cơ bản của phần mềm quản lí dự án; phân tích dữ liệu với bảng tính.',
    csNote:
      'Vận dụng làm mịn dần, thiết kế mô đun; chọn cấu trúc dữ liệu và thuật toán hiệu quả; lập trình điều khiển robot giáo dục; biết mục tiêu, thành tựu của Khoa học dữ liệu và Học máy.',
  },
  {
    code: 'NLd',
    name: 'Ứng dụng CNTT và truyền thông trong học và tự học',
    thptGeneral:
      'Khai thác các dịch vụ tra cứu, trao đổi thông tin và nguồn học liệu mở để cập nhật kiến thức, hỗ trợ học tập và tự học; chủ động tìm hiểu phần mềm tương tự và thông tin nghề nghiệp.',
  },
  {
    code: 'NLe',
    name: 'Hợp tác trong môi trường số',
    thptGeneral:
      'Sử dụng phần mềm để lập kế hoạch, phân chia và quản lí công việc; chọn kênh phù hợp để trao đổi, thảo luận, hợp tác và mở mang tri thức; giao tiếp an toàn trong môi trường số.',
  },
];

export const INFORMATICS_TOPICS = [
  { code: 'A', name: 'Máy tính và xã hội tri thức' },
  { code: 'B', name: 'Mạng máy tính và Internet' },
  { code: 'C', name: 'Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin' },
  { code: 'D', name: 'Đạo đức, pháp luật và văn hoá trong môi trường số' },
  { code: 'E', name: 'Ứng dụng tin học' },
  { code: 'F', name: 'Giải quyết vấn đề với sự trợ giúp của máy tính' },
  { code: 'G', name: 'Hướng nghiệp với tin học' },
];

export const COGNITIVE_VERBS: Array<{ level: 'Biết' | 'Hiểu' | 'Vận dụng'; verbs: string }> = [
  {
    level: 'Biết',
    verbs:
      'kể lại được, nêu được, khởi động được, kích hoạt được, biết được, nhận ra được, nhận diện được, chỉ ra được, thực hiện được (cơ bản), tìm kiếm được.',
  },
  {
    level: 'Hiểu',
    verbs:
      'diễn tả được, diễn đạt được, mô tả được, trình bày được, phát biểu được, giải thích được, hiểu được, tìm hiểu được, mô phỏng được, biểu diễn được, phân tích được, đọc hiểu được, phân biệt được, so sánh được, đánh giá được.',
  },
  {
    level: 'Vận dụng',
    verbs:
      'tìm được, biên tập được, cắt được, chuẩn bị được, chạy thử được, chuyển đổi được, cài đặt được, kết nối được, chia sẻ được, khai thác được, xác lập được, định dạng được, lắp ráp được, soạn thảo được, lưu trữ được, chỉnh sửa được, tuỳ chỉnh được, xác định được, chọn được, thiết lập được, sử dụng được, vận dụng được, thực hiện được, bảo vệ được, hợp tác được, kiểm thử được, viết được, thiết kế được, quản lí được.',
  },
];

export const THPT_CURRICULUM_LESSONS: ThptCurriculumLesson[] = [
  // Tin học 10 KNTT — đầy đủ 34 bài theo Tài liệu tập huấn NLS 2025 & SGK KNTT
  {
    id: 'tin10-b01',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 1',
    title: 'Thông tin và xử lí thông tin',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Phân biệt được thông tin và dữ liệu, nêu được ví dụ minh họa.',
      'Chuyển đổi được giữa các đơn vị lưu trữ thông tin: B, KB, MB, GB, TB, PB.',
      'Nêu được sự ưu việt của việc lưu trữ, xử lí và truyền thông tin bằng thiết bị số.',
    ],
    suggestedNlsCodes: ['1.1.NC1a'],
    sampleContent: `BÀI 1: THÔNG TIN VÀ XỬ LÍ THÔNG TIN (Tin học 10 — Kết nối tri thức với cuộc sống)

MỤC TIÊU BÀI HỌC:
- Phân biệt được thông tin và dữ liệu, nêu được ví dụ minh họa.
- Chuyển đổi được giữa các đơn vị lưu trữ thông tin: B, KB, MB,...
- Nêu được sự ưu việt của việc lưu trữ, xử lí và truyền thông tin bằng thiết bị số.

1. Khởi động:
Kể lại một tình huống cho thấy thông tin giúp con người ra quyết định đúng (ví dụ: xem dự báo thời tiết trước khi đi học, tra cứu lịch thi). Trong các ví dụ đó, đâu là dữ liệu (con số, hình ảnh, văn bản thô) và đâu là thông tin?

2. Thông tin và dữ liệu:
- Quá trình xử lí thông tin gồm các bước: Tiếp nhận dữ liệu → Xử lí dữ liệu → Đưa ra kết quả (thông tin).
- Dữ liệu là các giá trị số, chữ, âm thanh, hình ảnh... được ghi nhận, lưu trữ trên vật mang tin.
- Thông tin là ý nghĩa rút ra từ dữ liệu sau khi xử lí, giúp con người hiểu biết và ra quyết định.
- Ví dụ: Chuỗi điểm số "8, 7.5, 9, 8.5" là dữ liệu; nhận xét "Học lực môn Tin học đạt mức Tốt" là thông tin.
- Phân biệt: Cùng một dữ liệu có thể mang thông tin khác nhau với những người khác nhau; thông tin có tính độc lập tương đối với dữ liệu.

3. Đơn vị lưu trữ dữ liệu:
- Bit (b) là đơn vị nhỏ nhất; 1 Byte (B) = 8 bit.
- Các bội số theo hệ nhị phân (xấp xỉ lũy thừa của 1000): 1 KB = 1024 B; 1 MB = 1024 KB; 1 GB = 1024 MB; 1 TB = 1024 GB; 1 PB = 1024 TB.
- Bài tập nhỏ: Một thẻ nhớ 16 GB có thể chứa xấp xỉ bao nhiêu bức ảnh dung lượng 4 MB?

4. Lưu trữ, xử lí và truyền thông tin bằng thiết bị số:
- Ưu điểm vượt trội so với lưu trữ truyền thống (sổ sách, giấy tờ): lưu trữ gọn nhẹ, dung lượng lớn; xử lí nhanh và chính xác; truyền tải tức thời qua mạng; dễ tìm kiếm và sao lưu.

5. Luyện tập & Vận dụng:
- Luyện tập 1: Cho bảng thời khóa biểu lớp 10A. Xác định dữ liệu đầu vào và thông tin em rút ra để chuẩn bị sách vở.
- Vận dụng: Lấy ví dụ một dịch vụ số (ứng dụng bản đồ, sổ điểm điện tử hoặc kho học liệu số) và giải thích cách thiết bị số chuyển đổi dữ liệu thành thông tin hữu ích.`,
  },
  {
    id: 'tin10-b02',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 2',
    title: 'Vai trò của thiết bị thông minh và tin học đối với xã hội',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu được ví dụ cụ thể về thiết bị thông minh và giải thích vai trò đối với xã hội và CMCN 4.0.',
      'Nhận biết một vài thiết bị số thông dụng ngoài máy tính để bàn và laptop.',
      'Giới thiệu một số thành tựu nổi bật minh họa sự phát triển của ngành tin học.',
    ],
    suggestedNlsCodes: ['2.1.NC1a', '2.1.NC1b'],
  },
  {
    id: 'tin10-b03',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức (CS)',
    lessonNumber: 'Bài 3',
    title: 'Một số kiểu dữ liệu và dữ liệu văn bản',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'cs',
    yccd: [
      'Biết khái niệm kiểu dữ liệu và biểu diễn dữ liệu văn bản.',
      'Giải thích được chức năng của bảng mã chuẩn quốc tế (ASCII, Unicode).',
    ],
    suggestedNlsCodes: ['1.3.NC1a'],
  },
  {
    id: 'tin10-b04',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức (CS)',
    lessonNumber: 'Bài 4',
    title: 'Hệ nhị phân và dữ liệu số nguyên',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'cs',
    yccd: [
      'Thực hiện chuyển đổi giữa hệ thập phân và hệ nhị phân.',
      'Giải thích ứng dụng của hệ nhị phân trong biểu diễn số nguyên và tính toán trong tin học.',
    ],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b05',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức (CS)',
    lessonNumber: 'Bài 5',
    title: 'Dữ liệu lôgic',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'cs',
    yccd: [
      'Biểu diễn được giá trị lôgic và thực hiện các phép toán cơ bản AND, OR, NOT.',
      'Giải thích ý nghĩa của dữ liệu lôgic trong biểu thức điều kiện và mạch máy tính.',
    ],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b06',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức (CS)',
    lessonNumber: 'Bài 6',
    title: 'Dữ liệu âm thanh và hình ảnh',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'cs',
    yccd: [
      'Giải thích sơ lược nguyên lí số hóa âm thanh và hình ảnh.',
      'Phân biệt các yếu tố ảnh hưởng đến chất lượng và dung lượng tệp đa phương tiện.',
    ],
    suggestedNlsCodes: ['3.1.NC1a'],
  },
  {
    id: 'tin10-b07',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 7',
    title: 'Thực hành sử dụng thiết bị số thông dụng',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: [
      'Khởi động được một số thiết bị số thông dụng, sử dụng các tệp dữ liệu, chức năng và phần mềm ứng dụng cơ bản cài sẵn.',
    ],
    suggestedNlsCodes: ['2.1.NC1a', '2.2.NC1a', '2.2.NC1b'],
  },
  {
    id: 'tin10-b08',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Mạng máy tính và Internet',
    lessonNumber: 'Bài 8',
    title: 'Mạng máy tính trong cuộc sống hiện đại',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Trình bày những thay đổi về chất lượng cuộc sống, phương thức học tập và làm việc khi mạng máy tính phổ biến.',
      'So sánh được mạng LAN và Internet.',
      'Nêu được dịch vụ cụ thể của Điện toán đám mây và khái niệm, lợi ích của Internet vạn vật (IoT).',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '2.2.NC1a'],
  },
  {
    id: 'tin10-b09',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Mạng máy tính và Internet',
    lessonNumber: 'Bài 9',
    title: 'An toàn trên không gian mạng',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu được nguy cơ, tác hại khi tham gia Internet thiếu hiểu biết và cách đề phòng.',
      'Nêu được cách phòng vệ khi bị bắt nạt trên mạng và cách tự bảo vệ dữ liệu cá nhân.',
      'Trình bày sơ lược về phần mềm độc hại và sử dụng công cụ thông dụng để ngăn ngừa, diệt phần mềm độc hại.',
    ],
    suggestedNlsCodes: ['4.1.NC1a', '4.1.NC1b', '4.1.NC1c', '4.2.NC1a', '2.6.NC1b'],
    nlsNote:
      'Tài liệu tập huấn (tr. 25, 67) có ghi thêm 4.1.NC1d; tuy nhiên Phụ lục 1 (tr. 139) chỉ mô tả chỉ báo 4.1.NC1a–c nên mặc định chọn các mã đã có mô tả chính thức.',
    sampleContent: `BÀI 9: AN TOÀN TRÊN KHÔNG GIAN MẠNG (Tin học 10 — Kết nối tri thức với cuộc sống)

MỤC TIÊU BÀI HỌC:
- Nêu được những nguy cơ và tác hại nếu tham gia các hoạt động trên Internet một cách bất cẩn, thiếu hiểu biết.
- Trình bày cách đề phòng tác hại, phòng vệ khi bị bắt nạt trên mạng và tự bảo vệ dữ liệu cá nhân.
- Trình bày sơ lược về phần mềm độc hại và sử dụng được công cụ thông dụng để phòng chống.

1. Khởi động:
Một học sinh nhận được tin nhắn từ tài khoản lạ thông báo "Trúng thưởng điện thoại, nhấn vào đường link và nhập mật khẩu Facebook để nhận quà". Theo em, điều gì sẽ xảy ra nếu bạn ấy làm theo?

2. Một số nguy cơ trên mạng:
- Lừa đảo trực tuyến (phishing), giả mạo tài khoản người thân hoặc cơ quan chức năng.
- Tin giả, thông tin sai sự thật, thông tin độc hại, vi phạm pháp luật.
- Lộ thông tin cá nhân dẫn tới mất tài khoản, bị quấy rối hoặc mạo danh.
- Nghiện Internet, ảnh hưởng sức khỏe thể chất, tinh thần và kết quả học tập.
- Bắt nạt trên không gian mạng (cyberbullying): tung tin đồn, bôi nhọ, cô lập, chia sẻ ảnh riêng tư không xin phép.

3. Quy tắc tự bảo vệ dữ liệu và danh tính số:
- Đặt mật khẩu mạnh, khác nhau cho từng tài khoản quan trọng và bật xác thực hai yếu tố (2FA).
- Không chia sẻ công khai thông tin nhạy cảm (CCCD, số điện thoại, địa chỉ, mã OTP).
- Kiểm tra cài đặt quyền riêng tư trên mạng xã hội, đăng xuất khỏi máy tính công cộng.
- Khi bị bắt nạt trên mạng: lưu bằng chứng, chặn tài khoản quấy rối, không đôi co, báo cho gia đình/thầy cô/cơ quan chức năng.

4. Phần mềm độc hại (Malware) và cách phòng chống:
- Các loại phổ biến: Virus, Worm (sâu máy tính), Trojan, Ransomware (mã độc tống tiền), Spyware.
- Biện pháp phòng chống: cập nhật hệ điều hành, cài đặt và quét định kì bằng phần mềm diệt virus uy tín (ví dụ Windows Security), không tải tệp/phần mềm crack từ nguồn lạ, sao lưu dữ liệu quan trọng.

5. Luyện tập & Vận dụng:
- Tình huống 1: Thiết kế danh sách 5 quy tắc an toàn khi sử dụng phòng máy tính trường học và mạng xã hội.
- Tình huống 2: Phân tích dấu hiệu nhận biết một email lừa đảo và đề xuất cách xử lí.`,
  },
  {
    id: 'tin10-b10',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Mạng máy tính và Internet',
    lessonNumber: 'Bài 10',
    title: 'Thực hành khai thác tài nguyên trên Internet',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: [
      'Sử dụng chức năng xử lí thông tin trên PC và thiết bị số (ví dụ dịch tự động văn bản/tiếng nói).',
      'Khai thác dịch vụ và nguồn học liệu mở trên Internet phục vụ học tập.',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '2.2.NC1a', '2.3.NC1b', '2.6.NC1c'],
  },
  {
    id: 'tin10-b11',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 3. Đạo đức, pháp luật và văn hoá trong môi trường số',
    lessonNumber: 'Bài 11',
    title: 'Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu được các vấn đề về pháp luật, đạo đức, văn hóa khi giao tiếp qua mạng.',
      'Nêu ví dụ vi phạm bản quyền thông tin, sản phẩm số và hậu quả.',
      'Trình bày, giải thích một số nội dung cơ bản của Luật CNTT, Nghị định quản lí dịch vụ CNTT và Luật An ninh mạng.',
      'Vận dụng quy định pháp luật xác định tính hợp pháp của hành vi chia sẻ thông tin.',
    ],
    suggestedNlsCodes: ['4.1.NC1b', '4.3.NC1a', '4.3.NC1b'],
    sampleContent: `BÀI 11: ỨNG XỬ TRÊN MÔI TRƯỜNG SỐ. NGHĨA VỤ TÔN TRỌNG BẢN QUYỀN (Tin học 10 — KNTT)

MỤC TIÊU BÀI HỌC:
- Nêu được các vấn đề nảy sinh về pháp luật, đạo đức, văn hóa khi giao tiếp qua mạng.
- Giải thích được ví dụ vi phạm bản quyền thông tin, sản phẩm số và hậu quả.
- Trình bày nội dung cơ bản của Luật CNTT, Luật An ninh mạng và vận dụng xác định tính hợp pháp khi chia sẻ thông tin.

1. Khởi động:
Một bạn học sinh tải ảnh trên mạng về ghép vào áp phích của lớp mà không ghi nguồn, đồng thời chụp lén bạn khác đăng lên nhóm lớp kèm lời chế giễu. Em nhận xét thế nào về hai hành vi đó?

2. Những vấn đề pháp luật, đạo đức và văn hóa trên mạng:
- Đưa tin sai sự thật, xúc phạm danh dự, nhân phẩm cá nhân/tổ chức.
- Chia sẻ bất cẩn thông tin chưa kiểm chứng, phát ngôn thiếu văn hóa.
- Tác hại: ảnh hưởng tâm lí nạn nhân, mất an toàn xã hội, gây thiệt hại uy tín và có thể bị xử phạt hành chính hoặc truy cứu trách nhiệm hình sự.

3. Quy định pháp luật liên quan (Luật CNTT, Luật An ninh mạng, Nghị định quản lí dịch vụ Internet):
- Nghiêm cấm thông tin xuyên tạc, vu khống, kích động bạo lực, tiết lộ bí mật đời tư khi chưa được đồng ý.
- Trách nhiệm của người dùng: cung cấp thông tin chính xác khi đăng kí dịch vụ, tuân thủ pháp luật, không tiếp tay phát tán nội dung vi phạm.

4. Quyền tác giả và bản quyền sản phẩm số:
- Quyền tác giả gồm quyền nhân thân và quyền tài sản đối với tác phẩm (bài viết, ảnh, nhạc, video, phần mềm...).
- Vi phạm bản quyền: sao chép lậu phần mềm, lấy ảnh/bài viết của người khác gắn tên mình, đăng tải lại khóa học/phim có bản quyền khi chưa được phép.
- Cách chia sẻ thông tin an toàn, hợp pháp: kiểm chứng nguồn, xin phép hoặc dùng tài nguyên mở/Creative Commons, luôn ghi rõ nguồn và tên tác giả.

5. Luyện tập & Vận dụng:
- Thảo luận 3 tình huống phân loại hành vi hợp pháp / vi phạm đạo đức / vi phạm pháp luật trên mạng xã hội.`,
  },
  {
    id: 'tin10-b12',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Ứng dụng tin học (ICT — Inkscape)',
    lessonNumber: 'Bài 12',
    title: 'Phần mềm thiết kế đồ họa',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'ict',
    yccd: [
      'Biết khái niệm thiết kế đồ họa; phân biệt đồ họa vector và đồ họa điểm ảnh.',
      'Sử dụng một số chức năng cơ bản của phần mềm thiết kế đồ họa (Inkscape).',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '5.2.NC1a', '5.2.NC1b'],
  },
  {
    id: 'tin10-b13',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Ứng dụng tin học (ICT — Inkscape)',
    lessonNumber: 'Bài 13',
    title: 'Bổ sung các đối tượng đồ họa',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'ict',
    yccd: [
      'Thực hiện các thao tác vẽ, tô màu và phép ghép hình đối tượng đồ họa để tạo hình phức tạp.',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.2.NC1a', '5.2.NC1a', '5.2.NC1b'],
  },
  {
    id: 'tin10-b14',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Ứng dụng tin học (ICT — Inkscape)',
    lessonNumber: 'Bài 14',
    title: 'Làm việc với đối tượng đường và văn bản',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'ict',
    yccd: [
      'Biết thao tác chỉnh sửa hình bằng đối tượng đường (path).',
      'Biết tạo và định dạng văn bản kết hợp với đối tượng đồ họa.',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.2.NC1a', '5.2.NC1a', '5.2.NC1b'],
  },
  {
    id: 'tin10-b15',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Ứng dụng tin học (ICT — Inkscape)',
    lessonNumber: 'Bài 15',
    title: 'Hoàn thiện hình ảnh đồ họa',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Phân tích và triển khai một yêu cầu thiết kế cụ thể.',
      'Tạo sản phẩm số hoàn chỉnh như logo, banner, poster, thiệp chúc mừng.',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.2.NC1a', '5.2.NC1a', '5.2.NC1b'],
  },
  {
    id: 'tin10-b16',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 16',
    title: 'Ngôn ngữ lập trình bậc cao và Python',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Biết khái niệm ngôn ngữ lập trình bậc cao và đặc điểm của Python.',
      'Khởi động, sử dụng môi trường lập trình Python ở chế độ gõ lệnh trực tiếp và chế độ soạn thảo để viết, chạy chương trình đơn giản.',
    ],
    suggestedNlsCodes: ['3.4.NC1a'],
    sampleContent: `BÀI 16: NGÔN NGỮ LẬP TRÌNH BẬC CAO VÀ PYTHON (Tin học 10 — KNTT)

MỤC TIÊU BÀI HỌC:
- Nêu được khái niệm ngôn ngữ lập trình bậc cao và đặc điểm nổi bật của Python.
- Thực hiện được thao tác viết, lưu và chạy chương trình Python đơn giản trên môi trường IDLE (chế độ trực tiếp và chế độ soạn thảo).

1. Khởi động:
Máy tính chỉ trực tiếp hiểu mã máy (các dãy 0 và 1). Vậy làm thế nào để con người giao tiếp và ra lệnh cho máy tính tính toán, vẽ hình hay xử lí dữ liệu?

2. Ngôn ngữ lập trình bậc cao và Python:
- Ngôn ngữ lập trình bậc cao gần với ngôn ngữ tự nhiên (tiếng Anh) và kí hiệu toán học, giúp viết và bảo trì chương trình dễ dàng.
- Trình dịch (biên dịch / thông dịch) chuyển chương trình nguồn thành mã máy. Python là ngôn ngữ thông dịch phổ biến, cú pháp ngắn gọn, đa nền tảng.

3. Môi trường lập trình Python (IDLE):
- Chế độ gõ lệnh trực tiếp (Shell): dấu nhắc >>>, gõ lệnh nào thực hiện và trả kết quả ngay. Ví dụ: print("Xin chào lớp 10A"), 2 + 3 * 5, 10 / 3, 10 // 3, 10 % 3.
- Chế độ soạn thảo chương trình (Editor): File → New File → nhập nhiều dòng lệnh → Save (.py) → Run Module (F5).

4. Thực hành:
- Nhiệm vụ 1: Tính thử các biểu thức số học (12 + 8) * 3, 2 ** 10, 17 // 5, 17 % 5 trong chế độ gõ lệnh trực tiếp.
- Nhiệm vụ 2: Viết tệp chao.py in ra họ tên, lớp, sở thích và tính chu vi, diện tích hình chữ nhật có chiều dài 15, chiều rộng 8.

5. Luyện tập & Vận dụng:
- Phân biệt sự khác nhau giữa dấu / , // , % và ** trong Python.
- Giải thích khi nào nên dùng chế độ gõ lệnh trực tiếp và khi nào dùng chế độ soạn thảo tệp .py.`,
  },
  {
    id: 'tin10-b17',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 17',
    title: 'Biến và lệnh gán',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Hiểu khái niệm biến, quy tắc đặt tên biến và sử dụng lệnh gán, gán đồng thời trong Python.',
      'Nhận diện các phép toán cơ bản trên số và xâu đơn giản.',
    ],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b18',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 18',
    title: 'Các lệnh vào ra đơn giản',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Sử dụng lệnh input(), print() và các hàm chuyển đổi kiểu dữ liệu int(), float(), str().',
      'Viết được chương trình tương tác nhập/xuất dữ liệu đơn giản.',
    ],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b19',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 19',
    title: 'Câu lệnh rẽ nhánh if',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Biết khái niệm điều kiện, biểu thức lôgic và cấu trúc rẽ nhánh if, if–else.',
      'Viết và chạy thử được chương trình có sử dụng câu lệnh rẽ nhánh giải quyết bài toán thực tế.',
    ],
    suggestedNlsCodes: ['3.4.NC1a'],
    sampleContent: `BÀI 19: CÂU LỆNH RẼ NHÁNH IF (Tin học 10 — KNTT)

MỤC TIÊU BÀI HỌC:
- Viết được biểu thức lôgic với các phép so sánh và phép toán and, or, not.
- Hiểu cú pháp và sơ đồ thực hiện của câu lệnh rẽ nhánh dạng thiếu (if) và dạng đủ (if–else).
- Viết và kiểm thử được chương trình Python sử dụng câu lệnh rẽ nhánh.

1. Khởi động:
Một cửa hàng áp dụng quy tắc: nếu tổng hóa đơn từ 500.000 đồng trở lên thì giảm 10%, ngược lại giữ nguyên giá. Hãy mô tả cách máy tính kiểm tra và tính tiền.

2. Biểu thức điều kiện (lôgic):
- Các phép so sánh: ==, !=, <, <=, >, >=.
- Các phép kết hợp: and, or, not. Kết quả là True hoặc False.

3. Câu lệnh rẽ nhánh if trong Python:
- Dạng thiếu:
  if <điều kiện>:
      <khối lệnh>
- Dạng đủ:
  if <điều kiện>:
      <khối lệnh 1>
  else:
      <khối lệnh 2>
- Lưu ý: sau điều kiện và else có dấu hai chấm (:), khối lệnh thụt lề thống nhất (4 dấu cách).

4. Thực hành:
- Bài 1: Nhập một số nguyên n, kiểm tra n là số chẵn hay số lẻ.
- Bài 2: Nhập năm dương lịch y, kiểm tra y có phải năm nhuận hay không ((y % 400 == 0) or (y % 4 == 0 and y % 100 != 0)).
- Bài 3: Tính tiền điện bậc 1–2 đơn giản cho hộ gia đình theo số kWh tiêu thụ.

5. Luyện tập & Vận dụng:
- Phát hiện lỗi cú pháp thường gặp (dùng = thay ==, thiếu dấu :, thụt lề sai).
- Vận dụng: Viết chương trình xếp loại kết quả kiểm tra giữa kì theo ngưỡng điểm cho trước.`,
  },
  {
    id: 'tin10-b20',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 20',
    title: 'Câu lệnh lặp for',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Sử dụng hàm range() và câu lệnh lặp for giải quyết các nhiệm vụ lặp với số lần biết trước.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b21',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 21',
    title: 'Câu lệnh lặp while',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Viết được chương trình sử dụng vòng lặp while cho các bài toán lặp theo điều kiện.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b22',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 22',
    title: 'Kiểu dữ liệu danh sách',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Khởi tạo, truy cập, cập nhật và duyệt phần tử của kiểu dữ liệu danh sách (list) trong Python.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b23',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 23',
    title: 'Một số lệnh làm việc với dữ liệu danh sách',
    periodsText: '1LT+2TH',
    periods: 3,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Sử dụng các phương thức cơ bản trên danh sách (append, insert, remove, clear, in) để giải bài toán.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b24',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 24',
    title: 'Xâu kí tự',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Thực hiện truy cập kí tự theo chỉ số, duyệt xâu và kiểm tra xâu con trong Python.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b25',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 25',
    title: 'Một số lệnh làm việc với xâu kí tự',
    periodsText: '1LT+2TH',
    periods: 3,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Sử dụng các lệnh find, split, join và xử lí dữ liệu văn bản đơn giản.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b26',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 26',
    title: 'Hàm trong Python',
    periodsText: '1LT+1TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Viết được chương trình có sử dụng hàm trong thư viện chuẩn và tự định nghĩa hàm cơ bản.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b27',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 27',
    title: 'Tham số của hàm',
    periodsText: '1LT+2TH',
    periods: 3,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Viết chương trình con (hàm) có tham số và đối số biểu diễn thuật toán đơn giản.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b28',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 28',
    title: 'Phạm vi của biến',
    periodsText: '1LT+2TH',
    periods: 3,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: ['Phân biệt biến cục bộ và biến toàn cục, quản lí phạm vi biến chính xác khi viết hàm.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b29',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 29',
    title: 'Nhận biết lỗi chương trình',
    periodsText: '1LT',
    periods: 1,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: ['Biết, phân loại được các lỗi chương trình và nhận biết một vài lỗi ngoại lệ thường gặp.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b30',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 30',
    title: 'Kiểm thử và gỡ lỗi chương trình',
    periodsText: '1LT',
    periods: 1,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: ['Biết cách thiết kế bộ dữ liệu kiểm thử và gỡ lỗi chương trình Python đơn giản.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b31',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 31',
    title: 'Thực hành viết chương trình đơn giản',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: ['Đọc hiểu và viết được chương trình Python hoàn chỉnh cho bài toán đơn giản.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b32',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)',
    lessonNumber: 'Bài 32',
    title: 'Ôn tập lập trình Python',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: ['Viết và thực hiện được chương trình giải quyết bài toán đơn giản có vận dụng kiến thức liên môn.'],
    suggestedNlsCodes: ['3.4.NC1a'],
  },
  {
    id: 'tin10-b33',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Hướng nghiệp với tin học',
    lessonNumber: 'Bài 33',
    title: 'Nghề thiết kế đồ họa máy tính',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Tự tìm kiếm và khai thác thông tin hướng nghiệp về nghề thiết kế đồ họa máy tính.',
      'Giao lưu với bạn bè qua các kênh truyền thông số để trao đổi thông tin nghề nghiệp.',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.1.NC1b', '1.2.NC1a', '5.2.NC1a'],
  },
  {
    id: 'tin10-b34',
    grade: 'Lớp 10',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Hướng nghiệp với tin học',
    lessonNumber: 'Bài 34',
    title: 'Nghề phát triển phần mềm',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Trình bày thông tin hướng nghiệp về nhóm nghề Thiết kế và Lập trình (công việc, năng lực, ngành học, nhu cầu nhân lực).',
    ],
    suggestedNlsCodes: ['2.2.NC1a', '2.2.NC1c', '5.2.NC1a'],
  },

  // Tin học 11 — Cánh Diều ICT (các bài tiêu biểu theo Tài liệu tập huấn NLS 2025, tr.31–38)
  {
    id: 'tin11-a01',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Cánh Diều',
    topic: 'Chủ đề A. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 1 (A)',
    title: 'Bên trong máy tính',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nhận biết sơ đồ mạch logic AND, OR, NOT và vai trò trong tính toán nhị phân.',
      'Mô tả chức năng và đơn vị đo hiệu năng các bộ phận chính bên trong máy tính (CPU, RAM, bộ nhớ).',
    ],
    suggestedNlsCodes: ['5.1.NC1a'],
  },
  {
    id: 'tin11-a03',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Cánh Diều',
    topic: 'Chủ đề A. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 3 (A)',
    title: 'Khái quát về hệ điều hành',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Trình bày mối quan hệ giữa phần cứng, hệ điều hành và phần mềm ứng dụng.',
      'Sử dụng một số tiện ích sẵn có của hệ điều hành để nâng cao hiệu suất.',
    ],
    suggestedNlsCodes: ['5.1.NC1a'],
  },
  {
    id: 'tin11-a05',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Cánh Diều',
    topic: 'Chủ đề A. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 5 (A)',
    title: 'Phần mềm ứng dụng và dịch vụ phần mềm',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'So sánh phần mềm nguồn mở và phần mềm thương mại; hiểu bản quyền phần mềm.',
      'Khai thác phần mềm chạy trên Internet trong học tập và công việc.',
    ],
    suggestedNlsCodes: ['3.3.NC1a', '5.2.NC1a', '5.2.NC1b'],
  },
  {
    id: 'tin11-c01',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Cánh Diều',
    topic: 'Chủ đề C. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin',
    lessonNumber: 'Bài 1 (C)',
    title: 'Lưu trữ trực tuyến',
    periodsText: '1LT',
    periods: 1,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: ['Sử dụng dịch vụ lưu trữ trực tuyến (Google Drive, Dropbox...) để tổ chức, lưu trữ và chia sẻ tệp tin.'],
    suggestedNlsCodes: ['1.3.NC1a', '1.3.NC1b', '2.2.NC1a'],
  },
  {
    id: 'tin11-d01',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Cánh Diều',
    topic: 'Chủ đề D. Đạo đức, pháp luật và văn hoá trong môi trường số',
    lessonNumber: 'Chủ đề D',
    title: 'Phòng tránh lừa đảo và ứng xử văn hoá trên mạng',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu các dạng lừa đảo phổ biến trên mạng và biện pháp phòng tránh.',
      'Giao tiếp văn minh trên email, chat, mạng xã hội phù hợp quy tắc ứng xử.',
    ],
    suggestedNlsCodes: ['4.1.NC1b', '4.2.NC1a', '2.5.NC1a', '2.5.NC1b'],
  },
  {
    id: 'tin11-f05',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Cánh Diều',
    topic: 'Chủ đề F. Giới thiệu các hệ cơ sở dữ liệu',
    lessonNumber: 'Bài 5 (F)',
    title: 'Truy vấn trong cơ sở dữ liệu quan hệ',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'ict',
    yccd: [
      'Diễn đạt khái niệm truy vấn CSDL; giải thích cấu trúc cơ bản SELECT... FROM... WHERE... của SQL.',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.3.NC1a', '5.2.NC1b', '5.3.NC1a'],
  },
  {
    id: 'tin11-e01',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Cánh Diều',
    topic: 'Chủ đề E (ICT). Phần mềm chỉnh sửa ảnh và làm video',
    lessonNumber: 'Bài 1 (E)',
    title: 'Chỉnh sửa ảnh với phần mềm GIMP',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: ['Thực hiện các thao tác cắt, phóng to, thu nhỏ, hiệu chỉnh màu sắc và biến đổi ảnh trong GIMP.'],
    suggestedNlsCodes: ['3.1.NC1a'],
  },
  {
    id: 'tin11-g01',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Cánh Diều',
    topic: 'Chủ đề G. Hướng nghiệp với tin học',
    lessonNumber: 'Chủ đề G',
    title: 'Nghề quản trị cơ sở dữ liệu',
    periodsText: '1LT',
    periods: 1,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: ['Trình bày thông tin hướng nghiệp và tự tìm hiểu về nghề Quản trị CSDL.'],
    suggestedNlsCodes: ['1.1.NC1a', '1.1.NC1b', '2.2.NC1a', '5.2.NC1a', '5.2.NC1b'],
  },

  // Tin học 11 — KNTT (ICT): Đầy đủ 31/31 bài theo Mục lục & nội dung SGK Tin học 11 KNTT (bản mẫu 11/2022, tr. 4–150)
  {
    id: 'tin11-kntt-b01',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 1',
    title: 'Hệ điều hành',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Trình bày được sơ lược lịch sử phát triển của hệ điều hành thương mại (Windows) và nguồn mở (Linux) cho PC.',
      'Trình bày được đặc trưng cơ bản của hệ điều hành cho thiết bị di động (iOS, Android) và mối quan hệ giữa phần cứng, HĐH, phần mềm ứng dụng.',
    ],
    suggestedNlsCodes: ['5.1.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 5–9 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b02',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 2',
    title: 'Thực hành sử dụng hệ điều hành',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: [
      'Sử dụng được một số chức năng cơ bản của hệ điều hành PC (quản lí tệp/thư mục trên File Explorer/Ubuntu) và các tiện ích nâng cao hiệu suất (Check disk, Optimize/Defragment).',
      'Sử dụng được một số tiện ích cơ bản của hệ điều hành trên thiết bị di động (danh bạ, đồng hồ, quản lí ứng dụng).',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '5.1.NC1a', '5.2.NC1c'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 10–14 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b03',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 3',
    title: 'Phần mềm nguồn mở và phần mềm chạy trên Internet',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Trình bày được các khái niệm phần mềm thương mại, phần mềm tự do, phần mềm nguồn mở và giấy phép GNU GPL 3.0.',
      'So sánh phần mềm nguồn mở với phần mềm thương mại; nêu vai trò đối với ICT và sử dụng được phần mềm chạy trên Internet (Google Docs, Sheets, Slides).',
    ],
    suggestedNlsCodes: ['3.3.NC1a', '5.2.NC1a', '5.2.NC1b'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 15–20 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b04',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 4',
    title: 'Bên trong máy tính',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nhận diện hình dạng, mô tả chức năng và đơn vị đo hiệu năng các bộ phận chính bên trong máy tính (Mainboard, CPU, RAM, ROM, HDD/SSD).',
      'Nhận biết sơ đồ các cổng lôgic AND, OR, NOT, XOR và giải thích vai trò của mạch lôgic trong tính toán nhị phân.',
    ],
    suggestedNlsCodes: ['5.1.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 21–26 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b05',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 5',
    title: 'Kết nối máy tính với các thiết bị số',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Đọc hiểu và giải thích được một số thông số cơ bản của thiết bị số thông dụng (chuột dpi, màn hình inch/độ phân giải/tần số quét, máy in, cổng VGA/HDMI/USB).',
      'Thực hiện được kết nối PC với thiết bị số thông dụng qua cáp USB và ghép đôi Bluetooth.',
    ],
    suggestedNlsCodes: ['5.1.NC1a', '5.1.NC1b', '5.2.NC1c'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 27–31 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b06',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin',
    lessonNumber: 'Bài 6',
    title: 'Lưu trữ và chia sẻ tệp tin trên Internet',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Sử dụng được ổ đĩa trực tuyến (Google Drive, OneDrive, iCloud, Dropbox) để tải lên, tổ chức thư mục và lưu trữ tệp tin.',
      'Thực hiện được việc chia sẻ tệp và phân quyền phù hợp (chỉ xem, nhận xét, chỉnh sửa).',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '1.3.NC1b', '2.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 32–35 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b07',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin',
    lessonNumber: 'Bài 7',
    title: 'Thực hành tìm kiếm thông tin trên Internet',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: [
      'Sử dụng được máy tìm kiếm bằng từ khoá và bằng giọng nói trên PC hoặc thiết bị số thông minh.',
      'Xác lập được các tiêu chí lọc tìm kiếm nâng cao (dấu ngoặc kép, filetype:pdf...) để nâng cao hiệu quả tìm kiếm.',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.1.NC1b', '1.1.NC1d'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 36–38 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b08',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin',
    lessonNumber: 'Bài 8',
    title: 'Thực hành nâng cao sử dụng thư điện tử và mạng xã hội',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: [
      'Biết cách đánh dấu quan trọng (is:important), phân loại và gắn nhãn (Label) thư điện tử trong Gmail.',
      'Sử dụng được một số tính năng nâng cao của mạng xã hội Facebook (tạo Fanpage, thiết lập quyền riêng tư, kiểm soát gắn thẻ).',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '2.1.NC1a', '2.1.NC1b', '2.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 39–42 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b09',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số',
    lessonNumber: 'Bài 9',
    title: 'Giao tiếp an toàn trên Internet',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu được một số dạng lừa đảo phổ biến trên không gian số và biện pháp phòng tránh.',
      'Giao tiếp văn minh, tuân thủ quy tắc ứng xử trên email, chat và mạng xã hội.',
    ],
    suggestedNlsCodes: ['4.1.NC1b', '4.2.NC1a', '2.5.NC1a', '2.5.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin học 11 KNTT (ICT), tr. 43–48 (bản mẫu 11/2022; bỏ qua ảnh lẫn ngoài nội dung ở trang PDF 47).',
    sampleContent: `BÀI 9. GIAO TIẾP AN TOÀN TRÊN INTERNET (SGK Tin học 11 KNTT, tr. 43–48)
1. Nhận biết và phòng tránh một số dạng lừa đảo trên không gian số
- Dạng phổ biến: giả mạo hỗ trợ kĩ thuật, tin báo trúng thưởng ("tin tốt"), tin xấu gây hoảng loạn, trang web giả mạo (phishing) hoặc chiếm đoạt tài khoản mạng xã hội.
- 3 nguyên tắc phòng tránh: (1) Hãy chậm lại (không vội phản hồi trước thông tin thúc ép), (2) Kiểm tra ngay (xác minh nguồn gốc qua kênh chính thống), (3) Dừng lại, không gửi (không chuyển tiền, không cung cấp mã OTP/mật khẩu khi còn nghi ngờ).
2. Giao tiếp và ứng xử văn hóa trong môi trường số
- Vận dụng 4 quy tắc ứng xử chung theo QĐ 874/QĐ-BTTTT ngày 17/6/2021: Tôn trọng, tuân thủ pháp luật; Lành mạnh; An toàn, bảo mật thông tin; Trách nhiệm.
- Thực hành tình huống: phân tích tin nhắn đáng ngờ và viết phản hồi lịch sự, đúng chuẩn khi tranh luận học tập trên mạng.`,
  },
  {
    id: 'tin11-kntt-b10',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu',
    lessonNumber: 'Bài 10',
    title: 'Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nhận biết được nhu cầu lưu trữ dữ liệu, cập nhật (thêm, xoá, sửa), truy xuất và khai thác thông tin phục vụ bài toán quản lí.',
      'Nêu được ví dụ về thu thập dữ liệu tự động trong thực tiễn (mã vạch, công tơ điện tử, IoT).',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '5.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 49–52 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b11',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu',
    lessonNumber: 'Bài 11',
    title: 'Cơ sở dữ liệu',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Giải thích được hạn chế của lưu trữ dữ liệu thủ công (dư thừa, phụ thuộc chương trình – dữ liệu).',
      'Trình bày được khái niệm cơ sở dữ liệu (CSDL) và các thuộc tính cơ bản (tính cấu trúc, không dư thừa, độc lập, toàn vẹn, nhất quán, bảo mật và an toàn).',
    ],
    suggestedNlsCodes: ['1.3.NC1b', '5.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 53–57 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b12',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu',
    lessonNumber: 'Bài 12',
    title: 'Hệ quản trị cơ sở dữ liệu và hệ cơ sở dữ liệu',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu được 4 nhóm chức năng chính của hệ QTCSDL và mô hình 3 thành phần (CSDL – hệ QTCSDL – phần mềm ứng dụng CSDL).',
      'Phân biệt được hai loại kiến trúc hệ CSDL tập trung và phân tán.',
    ],
    suggestedNlsCodes: ['5.2.NC1a', '5.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 58–63 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b13',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu',
    lessonNumber: 'Bài 13',
    title: 'Cơ sở dữ liệu quan hệ',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Diễn đạt được các khái niệm trong mô hình CSDL quan hệ: bảng (quan hệ), bản ghi, trường, khoá chính, khoá ngoài và liên kết dữ liệu.',
      'Giải thích được các khái niệm qua ví dụ CSDL âm nhạc (nhacsi, casi, bannhac, banthuam).',
    ],
    suggestedNlsCodes: ['1.3.NC1b', '5.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 64–68 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b14',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu',
    lessonNumber: 'Bài 14',
    title: 'SQL – Ngôn ngữ truy vấn có cấu trúc',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Diễn đạt khái niệm ngôn ngữ truy vấn SQL và phân biệt 3 nhóm lệnh DDL, DML, DCL cùng các kiểu dữ liệu cơ bản.',
      'Giải thích được cấu trúc câu lệnh SELECT... FROM... WHERE... ORDER BY... INNER JOIN trong truy xuất dữ liệu.',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.3.NC1a', '5.2.NC1b', '5.3.NC1a'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin học 11 KNTT (ICT), tr. 69–72 (bản mẫu 11/2022).',
    sampleContent: `BÀI 14. SQL – NGÔN NGỮ TRUY VẤN CÓ CẤU TRÚC (SGK Tin học 11 KNTT, tr. 69–72)
1. Khái niệm và vai trò của SQL
- SQL (Structured Query Language) là ngôn ngữ chuẩn dùng để định nghĩa, cập nhật, truy vấn và kiểm soát quyền truy cập cơ sở dữ liệu quan hệ.
- Các thành phần cơ bản: nhóm lệnh định nghĩa dữ liệu (DDL: CREATE DATABASE/TABLE, ALTER TABLE, PRIMARY KEY, FOREIGN KEY), thao tác dữ liệu (DML: INSERT INTO, UPDATE, DELETE, SELECT) và kiểm soát dữ liệu (DCL: GRANT, REVOKE).
- Kiểu dữ liệu SQL cơ bản: CHAR, VARCHAR, BOOLEAN, INT, REAL, DATE, TIME.
2. Truy vấn dữ liệu với câu lệnh SELECT
- Cấu trúc cơ bản: SELECT <danh sách trường> FROM <tên bảng> WHERE <điều kiện> ORDER BY <trường>;
- Ví dụ thực tế trên bảng dữ liệu âm nhạc: lọc bản ghi theo điều kiện, dùng hàm AVG và liên kết hai bảng bằng INNER JOIN qua khóa ngoài.`,
  },
  {
    id: 'tin11-kntt-b15',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giới thiệu các hệ cơ sở dữ liệu',
    lessonNumber: 'Bài 15',
    title: 'Bảo mật và an toàn hệ cơ sở dữ liệu',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu được tầm quan trọng của bảo mật hệ CSDL và các biện pháp bảo mật (phân nhóm người dùng, nhật kí log, an ninh mạng).',
      'Nêu được các biện pháp đảm bảo an toàn dữ liệu (chống sự cố nguồn điện/UPS, hỏng thiết bị lưu trữ, sao lưu định kì).',
    ],
    suggestedNlsCodes: ['4.1.NC1a', '4.2.NC1a', '4.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 73–76 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b16',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Hướng nghiệp với tin học',
    lessonNumber: 'Bài 16',
    title: 'Công việc quản trị cơ sở dữ liệu',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Trình bày được 4 nhiệm vụ chính, phẩm chất/năng lực cần thiết, ngành học liên quan và nhu cầu nhân lực của nghề quản trị CSDL (DBA).',
      'Tự tìm kiếm và trao đổi thông tin hướng nghiệp về lĩnh vực tin học qua kênh truyền thông số.',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.1.NC1b', '2.2.NC1a', '5.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 77–80 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b17',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu (ICT)',
    lessonNumber: 'Bài 17',
    title: 'Quản trị cơ sở dữ liệu trên máy tính',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Nêu được lợi ích của việc quản trị CSDL trên máy tính và làm quen với MySQL CLI cùng công cụ giao diện HeidiSQL (host 127.0.0.1, cổng 3306).',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '5.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 81–85 (dùng MySQL & HeidiSQL, khác Microsoft Access trong mẫu Cánh Diều của TLTH 2025).',
  },
  {
    id: 'tin11-kntt-b18',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu (ICT)',
    lessonNumber: 'Bài 18',
    title: 'Thực hành xác định cấu trúc bảng và các trường khoá',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Phân tích và xác định được cấu trúc các bảng trong CSDL âm nhạc (banthuam, casi, bannhac, nhacsi).',
      'Xác định đúng khoá chính (INT AUTO_INCREMENT), khoá ngoại và khoá UNIQUE chống trùng lặp dữ liệu.',
    ],
    suggestedNlsCodes: ['1.3.NC1b', '5.2.NC1a', '5.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 86–90 (bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b19',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu (ICT)',
    lessonNumber: 'Bài 19',
    title: 'Thực hành tạo lập cơ sở dữ liệu và các bảng',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Tạo được CSDL mymusic (bảng mã utf8mb4_general_ci) và các bảng nhacsi, casi bằng HeidiSQL.',
      'Khai báo đúng khoá chính (PRIMARY KEY) và biết cách sửa lỗi khi chọn nhầm trường khoá.',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '1.3.NC1b', '5.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 91–94 (MySQL & HeidiSQL, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b20',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu (ICT)',
    lessonNumber: 'Bài 20',
    title: 'Thực hành tạo lập các bảng có khoá ngoài',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Tạo được bảng bannhac và khai báo ràng buộc UNIQUE, khoá ngoại (Foreign key) tham chiếu nhacsi.idNhacsi trên HeidiSQL.',
      'Vận dụng tạo được bảng banthuam có nhiều khoá ngoại liên kết.',
    ],
    suggestedNlsCodes: ['1.3.NC1b', '5.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 95–99 (MySQL & HeidiSQL, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b21',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu (ICT)',
    lessonNumber: 'Bài 21',
    title: 'Thực hành cập nhật và truy xuất dữ liệu các bảng',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Thực hiện thêm, sửa, xoá, sắp xếp và lọc nhanh (Quick Filter) dữ liệu bảng nhacsi trên HeidiSQL.',
      'Viết và chạy được truy vấn SQL đơn giản (SELECT... FROM... WHERE... ORDER BY [ASC|DESC]).',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.3.NC1a', '5.2.NC1b'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 100–104 (MySQL & HeidiSQL, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b22',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu (ICT)',
    lessonNumber: 'Bài 22',
    title: 'Thực hành cập nhật bảng dữ liệu có tham chiếu',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Nhập và cập nhật được dữ liệu trường khoá ngoài từ danh sách chọn trong bảng bannhac trên HeidiSQL.',
      'Giải thích được cơ chế kiểm soát toàn vẹn tham chiếu khi xoá bản ghi ở bảng cha (nhacsi) và nhận xét ưu việt của ứng dụng CSDL.',
    ],
    suggestedNlsCodes: ['1.3.NC1b', '5.2.NC1b', '5.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 105–108 (MySQL & HeidiSQL, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b23',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu (ICT)',
    lessonNumber: 'Bài 23',
    title: 'Thực hành truy xuất dữ liệu qua liên kết các bảng',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Viết và thực thi được truy vấn SQL sử dụng INNER JOIN liên kết 2 bảng (bannhac – nhacsi) và 3 bảng (banthuam – bannhac – casi).',
      'Sử dụng bí danh (AS) để trình bày kết quả truy vấn rõ ràng trên HeidiSQL (phím F9).',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.3.NC1a', '5.2.NC1b', '5.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 109–112 (MySQL & HeidiSQL, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b24',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Thực hành tạo và khai thác cơ sở dữ liệu (ICT)',
    lessonNumber: 'Bài 24',
    title: 'Thực hành sao lưu dữ liệu',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Thực hiện sao lưu CSDL thành tệp .sql (Export SQL với tùy chọn Drop, Delete + insert, Single .sql file).',
      'Thực hiện khôi phục lại CSDL từ tệp sao lưu bằng Load SQL file (Ctrl+O) và chạy lại trên HeidiSQL.',
    ],
    suggestedNlsCodes: ['1.3.NC1a', '4.1.NC1a', '5.1.NC1b'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 113–115 (MySQL & HeidiSQL, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b25',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video (ICT)',
    lessonNumber: 'Bài 25',
    title: 'Phần mềm chỉnh sửa ảnh',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Phân biệt các khái niệm ảnh bitmap, pixel, độ phân giải (dpi/ppi), megapixel.',
      'Thực hiện được các thao tác cơ bản trong GIMP: Zoom, Scale Image, Rotate (Shift+R), Crop (Shift+C), lưu tệp .xcf và xuất .jpg.',
    ],
    suggestedNlsCodes: ['3.1.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 116–121 (sử dụng GIMP 2.10.24).',
  },
  {
    id: 'tin11-kntt-b26',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video (ICT)',
    lessonNumber: 'Bài 26',
    title: 'Công cụ tinh chỉnh màu sắc và công cụ chọn',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Sử dụng được công cụ chỉnh màu ảnh trên GIMP (Brightness-Contrast, Color Balance, Hue-Saturation) và lưu Presets.',
      'Tạo và kết hợp được vùng chọn với Rectangle (R), Ellipse (E), Free Select (Shift/Ctrl/Alt).',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.1.NC1b'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 122–127 (GIMP 2.10.24, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b27',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video (ICT)',
    lessonNumber: 'Bài 27',
    title: 'Công cụ vẽ và một số ứng dụng',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Quản lí lớp ảnh (Layer), kênh Alpha và màu Foreground/Background trên GIMP.',
      'Sử dụng được các công cụ vẽ và tẩy xoá (Paint Brush, Bucket Fill, Gradient, Eraser, Clone, Healing) để xoá chi tiết thừa và thay nền ảnh.',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 128–132 (GIMP 2.10.24, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b28',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video (ICT)',
    lessonNumber: 'Bài 28',
    title: 'Tạo ảnh động',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Tạo và quản lí chuỗi khung hình ảnh động từ ảnh tĩnh (Open as Layers, Merge Down, đặt thời gian khung ms).',
      'Sử dụng hiệu ứng Filters → Animation → Playback/Blend và xuất tệp ảnh động .gif (As animation, Loop forever).',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.1.NC1b', '3.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 133–136 (GIMP 2.10.24, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b29',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video (ICT)',
    lessonNumber: 'Bài 29',
    title: 'Khám phá phần mềm làm phim',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Nhận biết bố cục và chức năng chính của phần mềm VideoPad (Ngăn tư liệu, Xem trước, Storyboard & Timeline).',
      'Nhập tư liệu ảnh/video, dùng Video Wizard, lưu dự án .vpj và xuất video .mp4.',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.1.NC1b', '3.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 137–142 (dùng VideoPad, khác Animiz trong mẫu Cánh Diều của TLTH 2025).',
  },
  {
    id: 'tin11-kntt-b30',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video (ICT)',
    lessonNumber: 'Bài 30',
    title: 'Biên tập phim',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Thực hiện chỉnh sửa ảnh (Replace File), âm thanh (Fade Out trên Timeline), căn chỉnh thời lượng (Duration) và hiệu ứng chuyển cảnh trên VideoPad.',
      'Tạo và chỉnh sửa được phụ đề cho phim (Sequence → Subtitles).',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.1.NC1b', '3.2.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 143–147 (VideoPad, bản mẫu 11/2022).',
  },
  {
    id: 'tin11-kntt-b31',
    grade: 'Lớp 11',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Phần mềm chỉnh sửa ảnh và làm video (ICT)',
    lessonNumber: 'Bài 31',
    title: 'Thực hành tạo phim hoạt hình',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Lập kịch bản phim hoạt hình ngắn (<3 phút) và thu thập, xử lí nguồn tư liệu đa phương tiện phù hợp.',
      'Tạo được phim hoạt hình có ghi âm lời thoại (Record Narration), phụ đề và xuất bản phim bằng VideoPad.',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.1.NC1b', '3.2.NC1a', '3.3.NC1a'],
    nlsNote: 'Đối chiếu SGK Tin học 11 KNTT (ICT), tr. 148–150 (VideoPad, bản mẫu 11/2022).',
  },

  // Tin học 12 — KNTT (ICT): Đầy đủ 28/28 bài theo Mục lục SGK Tin học 12 KNTT (tr. 4).
  // Lưu ý trung thực: PDF đính kèm có nội dung chi tiết tr. 5–78 (Bài 1 đến giữa mục 1c Bài 14), chưa có tr. 79–156 (cuối Bài 14 & Bài 15–28).
  {
    id: 'tin12-a01',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 1',
    title: 'Làm quen với Trí tuệ nhân tạo',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Giải thích sơ lược khái niệm Trí tuệ nhân tạo (AI).',
      'Nêu ví dụ hệ thống AI có tri thức, khả năng suy luận, học và phân biệt AI hẹp với AI tổng quát.',
    ],
    suggestedNlsCodes: ['6.1.NC1a', '6.1.NC1b'],
    nlsNote:
      'Đối chiếu SGK Tin 12 KNTT tr. 5–8. TLTH 2025 (tr. 39) ghi mẫu 6.1.CB2a; chuẩn THPT theo TT 02/2025 là mức NC1 (6.1.NC1a, 6.1.NC1b).',
    sampleContent: `BÀI 1. LÀM QUEN VỚI TRÍ TUỆ NHÂN TẠO (SGK Tin học 12 KNTT, tr. 5–8)
1. Khái niệm về Trí tuệ nhân tạo (AI)
- Bối cảnh lịch sử: phép thử Turing (1950), hội thảo Dartmouth (1956) khởi sinh thuật ngữ AI.
- 5 đặc trưng cơ bản của AI: khả năng học, khả năng suy luận, khả năng nhận thức, khả năng hiểu ngôn ngữ, khả năng giải quyết vấn đề.
- Phân loại: AI hẹp (AI yếu — thực hiện nhiệm vụ cụ thể) và AI tổng quát (AI mạnh — tự học, giải quyết nhiều loại nhiệm vụ như con người).
2. Một số ứng dụng điển hình của AI
- Hệ chuyên gia MYCIN hỗ trợ chẩn đoán y khoa; robot Asimo; Google dịch; nhận dạng khuôn mặt, nhận dạng chữ viết tay; trợ lí ảo.`,
  },
  {
    id: 'tin12-a02',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 1. Máy tính và xã hội tri thức',
    lessonNumber: 'Bài 2',
    title: 'Trí tuệ nhân tạo trong khoa học và đời sống',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu ứng dụng điển hình của AI trong khoa học công nghệ và đời sống (y tế, giao thông, tài chính, giáo dục, AIoT, AI tạo sinh).',
      'Nêu cảnh báo, rủi ro đạo đức và pháp lý về sự phát triển của AI trong tương lai.',
    ],
    suggestedNlsCodes: ['6.2.NC1c', '6.3.NC1a'],
    nlsNote:
      'Đối chiếu SGK Tin 12 KNTT tr. 9–13. TLTH 2025 (tr. 40) ghi mẫu 6.2.NC1c, 6.3.CB1a; chuẩn THPT theo TT 02/2025 là mức NC1 (6.2.NC1c, 6.3.NC1a).',
    sampleContent: `BÀI 2. TRÍ TUỆ NHÂN TẠO TRONG KHOA HỌC VÀ ĐỜI SỐNG (SGK Tin học 12 KNTT, tr. 9–13)
1. AI trong một số lĩnh vực khoa học và đời sống
- Y học (hỗ trợ chẩn đoán, IBM Watson), giao thông (tối ưu điều phối, xe tự hành), tài chính – ngân hàng, sản xuất công nghiệp – nông nghiệp, giáo dục (cá nhân hóa học tập), AIoT, AI tạo sinh (ví dụ ChatGPT).
2. Bốn cảnh báo rủi ro khi phát triển và ứng dụng AI
- Áp lực thất nghiệp do tự động hóa công việc lặp lại.
- Ảnh hưởng đến quyền riêng tư khi thu thập và khai thác dữ liệu cá nhân.
- Khả năng thiếu minh bạch ("hộp đen") gây khó giải thích quyết định của hệ thống AI.
- Rủi ro về an ninh, an toàn xã hội và đạo đức nếu lạm dụng hoặc để hệ thống AI bị thao túng.`,
  },
  {
    id: 'tin12-kntt-b03',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Mạng máy tính và Internet',
    lessonNumber: 'Bài 3',
    title: 'Một số thiết bị mạng thông dụng',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Nêu được chức năng chính và phân biệt một số thiết bị mạng thông dụng: Hub, Switch, Wireless Access Point (WAP), Router, Modem.',
      'Thực hiện được kết nối máy tính với thiết bị mạng qua cáp UTP/RJ45 hoặc Wi-Fi.',
    ],
    suggestedNlsCodes: ['5.1.NC1a', '5.1.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 3 (tr. 14–20).',
  },
  {
    id: 'tin12-b02',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Mạng máy tính và Internet',
    lessonNumber: 'Bài 4',
    title: 'Giao thức mạng',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Mô tả sơ lược vai trò và chức năng của giao thức mạng nói chung và giao thức TCP/IP nói riêng.',
      'Nhận biết các giao thức phổ biến (Ethernet/MAC, IPv4/IPv6, TCP, SMTP/POP3/IMAP, HTTP, DNS, ICMP ping).',
    ],
    suggestedNlsCodes: ['5.1.NC1a'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 4 (tr. 21–25).',
  },
  {
    id: 'tin12-kntt-b05',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 2. Mạng máy tính và Internet',
    lessonNumber: 'Bài 5',
    title: 'Thực hành chia sẻ tài nguyên trên mạng',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: [
      'Cấu hình được chia sẻ tài nguyên cơ bản trên Windows 10/11 (Private network, Network discovery, File and printer sharing).',
      'Thực hành chia sẻ/huỷ chia sẻ thư mục (Read, Read/Write) và kết nối máy in mạng (Print Server).',
    ],
    suggestedNlsCodes: ['2.2.NC1a', '5.1.NC1a', '5.2.NC1a'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 5 (tr. 26–33).',
  },
  {
    id: 'tin12-d01',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 3. Đạo đức, pháp luật và văn hóa trong môi trường số',
    lessonNumber: 'Bài 6',
    title: 'Giao tiếp và ứng xử trong không gian mạng',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Phân tích ưu và nhược điểm của giao tiếp trong thế giới ảo qua ví dụ cụ thể.',
      'Phân tích tính nhân văn trong ứng xử ở các tình huống tham gia thế giới ảo.',
    ],
    suggestedNlsCodes: ['2.2.NC1a', '2.5.NC1a'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 6 (tr. 34–38).',
    sampleContent: `BÀI 6. GIAO TIẾP VÀ ỨNG XỬ TRONG KHÔNG GIAN MẠNG (SGK Tin học 12 KNTT, tr. 34–38)
1. Ưu điểm và nhược điểm của giao tiếp trong không gian mạng
- Ưu điểm: vượt qua khoảng cách địa lí, tiết kiệm thời gian và chi phí, trao đổi đa phương tiện linh hoạt, dễ mở rộng kết nối.
- Nhược điểm: thiếu tín hiệu phi ngôn ngữ dễ hiểu nhầm, nguy cơ lộ bảo mật/ẩn danh, khó xây dựng quan hệ chặt chẽ, sự cố kĩ thuật.
2. Tính nhân văn khi ứng xử trong không gian mạng
- Bốn yếu tố ứng xử nhân văn: Tôn trọng, Lịch sự, Thấu hiểu, Hỗ trợ.
- Tham chiếu Quy tắc ứng xử trên mạng xã hội theo QĐ 874/QĐ-BTTTT ngày 17/6/2021; thực hành xử lí tình huống thực tế.`,
  },
  {
    id: 'tin12-f01',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 7',
    title: 'HTML và cấu trúc trang web',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nhận biết khái niệm phần tử, thẻ đôi, thẻ đơn, thuộc tính và cấu trúc cây của văn bản HTML.',
      'Tạo được một trang web đơn giản bằng HTML và mở kiểm tra trên trình duyệt.',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 7 (tr. 39–45).',
    sampleContent: `BÀI 7. HTML VÀ CẤU TRÚC TRANG WEB (SGK Tin học 12 KNTT, tr. 39–45)
1. Ngôn ngữ đánh dấu siêu văn bản HTML
- Trang web được soạn bằng tệp văn bản mã hóa với các thẻ HTML (thẻ mở <tag>, thẻ đóng </tag>, thẻ đơn).
- Phân biệt phần tử HTML, thuộc tính của thẻ và cấu trúc lồng nhau theo dạng cây.
2. Cấu trúc cơ bản của một tệp HTML
- Khai báo <!DOCTYPE html>, phần tử gốc <html> gồm hai phần: <head> (thông tin tiêu đề <title>, bảng mã meta charset) và <body> (nội dung hiển thị trên trình duyệt).
- Thực hành: tạo tệp index.html bằng Notepad/Notepad++/Sublime Text và mở kiểm tra bằng trình duyệt web.`,
  },
  {
    id: 'tin12-kntt-b08',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 8',
    title: 'Định dạng văn bản',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Sử dụng được các thẻ định dạng tiêu đề (<h1>–<h6>), đoạn (<p>), khối (<div>, <span>), ngắt dòng (<br>), đường kẻ (<hr>).',
      'Trình bày được kiểu chữ (strong/b, em/i, u, mark, small, sup, sub, del) và thuộc tính style (color, font-family, font-size).',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 8 (tr. 46–51).',
  },
  {
    id: 'tin12-kntt-b09',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 9',
    title: 'Tạo danh sách, bảng',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Tạo được danh sách có thứ tự (<ol>), không có thứ tự (<ul>), danh sách mô tả (<dl>/<dt>/<dd>) và danh sách lồng nhau.',
      'Tạo được bảng HTML (<table>, <tr>, <td>, <th>, <caption>) có định dạng viền, kích thước và gộp ô (rowspan, colspan).',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 9 (tr. 52–56).',
  },
  {
    id: 'tin12-kntt-b10',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 10',
    title: 'Tạo liên kết',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Phân biệt đường dẫn tuyệt đối và đường dẫn tương đối (/, ../).',
      'Tạo được siêu liên kết ngoài, liên kết nội bộ giữa các trang và liên kết đến vị trí trong cùng trang web bằng <a href="..."> và id.',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 10 (tr. 57–61).',
  },
  {
    id: 'tin12-kntt-b11',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 11',
    title: 'Chèn tệp tin đa phương tiện và khung nội tuyến vào trang web',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Chèn được hình ảnh (<img>), video (<video>), âm thanh (<audio>) với các thuộc tính phổ biến vào trang web.',
      'Nhúng được trang web khác qua khung nội tuyến (<iframe>) kết hợp thuộc tính target.',
    ],
    suggestedNlsCodes: ['3.1.NC1a', '3.4.NC1a', '5.3.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 11 (tr. 62–66).',
  },
  {
    id: 'tin12-kntt-b12',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 12',
    title: 'Tạo biểu mẫu',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Nêu được khái niệm biểu mẫu (<form>) và công dụng của các phần tử nhập dữ liệu.',
      'Tạo được biểu mẫu web với <label>, <input> (text, password, radio, checkbox, submit, file, number, date...), <select>/<option>, <textarea>, <fieldset>.',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 12 (tr. 67–70).',
  },
  {
    id: 'tin12-f08',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 13',
    title: 'Khái niệm, vai trò của CSS',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Nêu mục đích, vai trò tách nội dung và định dạng của CSS; mô tả cấu trúc mẫu định dạng (bộ chọn và vùng mô tả).',
      'Phân biệt 3 cách thiết lập CSS: internal (<style>), external (<link rel="stylesheet">/@import) và inline (style).',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote: 'Đối chiếu trực tiếp SGK Tin 12 KNTT Bài 13 (tr. 71–75).',
  },
  {
    id: 'tin12-kntt-b14',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 14',
    title: 'Định dạng văn bản bằng CSS',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Sử dụng được các thuộc tính CSS định dạng phông và chữ (font-family, font-size, font-style, font-weight, color).',
      'Áp dụng được thuộc tính định dạng dòng/đoạn văn bản (line-height, text-align, text-decoration, text-indent) và bộ chọn *.',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote:
      'Đối chiếu SGK Tin 12 KNTT Bài 14 (tr. 76–78). Lưu ý: tệp PDF đính kèm dừng dở ở cuối tr. 78 (mục 1c text-indent), thiếu tr. 79–82 (phần Thực hành/Luyện tập/Vận dụng).',
  },
  {
    id: 'tin12-kntt-b15',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 15',
    title: 'Tạo màu cho chữ và nền',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Hiểu và sử dụng được thuộc tính CSS định dạng màu sắc cho chữ và nền cùng các yếu tố bộ chọn (tag, class, id) theo CTGDPT 2018.',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 83) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
  {
    id: 'tin12-kntt-b16',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 16',
    title: 'Định dạng khung',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Mô tả và áp dụng được thuộc tính định dạng đường viền, kích cỡ, mô hình hộp (box model) và bố cục khung trong CSS theo CTGDPT 2018.',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 89) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
  {
    id: 'tin12-kntt-b17',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 17',
    title: 'Các mức ưu tiên của bộ chọn',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Sử dụng được các yếu tố bộ chọn CSS (tag, class, id) và phân biệt thứ tự ưu tiên khi áp dụng nhiều quy tắc CSS lên cùng phần tử.',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 96) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
  {
    id: 'tin12-kntt-b18',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 4. Giải quyết vấn đề với sự trợ giúp của máy tính',
    lessonNumber: 'Bài 18',
    title: 'Thực hành tổng hợp thiết kế trang web',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'common',
    yccd: [
      'Vận dụng tổng hợp các thẻ HTML và bảng định dạng CSS để thiết kế hoàn chỉnh một trang web sinh động, có bố cục rõ ràng.',
    ],
    suggestedNlsCodes: ['3.4.NC1a', '5.3.NC1a', '5.3.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 102) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
  {
    id: 'tin12-g01',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Hướng nghiệp với Tin học',
    lessonNumber: 'Bài 19',
    title: 'Dịch vụ sửa chữa và bảo trì máy tính',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Trình bày được thông tin hướng nghiệp về nghề sửa chữa và bảo trì máy tính (công việc chính, kiến thức/kĩ năng, ngành học, nhu cầu nhân lực).',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.1.NC1b', '5.2.NC1a'],
    nlsNote:
      'Tên bài & số trang (tr. 106) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156 (tham khảo thêm TLTH 2025 tr. 47).',
  },
  {
    id: 'tin12-kntt-b20',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Hướng nghiệp với Tin học',
    lessonNumber: 'Bài 20',
    title: 'Nhóm nghề quản trị trong ngành Công nghệ thông tin',
    periodsText: '2LT',
    periods: 2,
    lessonKind: 'LT',
    orientation: 'common',
    yccd: [
      'Trình bày được thông tin hướng nghiệp về nhóm nghề quản trị trong ngành CNTT (quản trị mạng, bảo mật hệ thống, quản trị và bảo trì hệ thống).',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '2.2.NC1a', '5.2.NC1a', '5.2.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 110) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156 (tham khảo thêm TLTH 2025 tr. 47).',
  },
  {
    id: 'tin12-kntt-b21',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 5. Hướng nghiệp với Tin học',
    lessonNumber: 'Bài 21',
    title: 'Hội thảo hướng nghiệp',
    periodsText: '2LT+TH',
    periods: 2,
    lessonKind: 'LT+TH',
    orientation: 'common',
    yccd: [
      'Tự tìm kiếm, chia sẻ và thảo luận thông tin tuyển sinh, đào tạo và cơ hội nghề nghiệp ứng dụng tin học trong nhiều lĩnh vực.',
    ],
    suggestedNlsCodes: ['1.1.NC1a', '1.2.NC1a', '2.2.NC1a', '5.2.NC1c'],
    nlsNote:
      'Tên bài & số trang (tr. 113) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156 (tham khảo thêm TLTH 2025 tr. 48).',
  },
  {
    id: 'tin12-kntt-b22',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 6. Máy tính và xã hội tri thức (ICT)',
    lessonNumber: 'Bài 22',
    title: 'Thực hành kết nối các thiết bị số',
    periodsText: '4TH',
    periods: 4,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Kết nối được PC với các thiết bị số thông dụng (điện thoại di động, tivi có kết nối Internet, thiết bị thông minh/không dây) và khai thác hiệu quả các tính năng.',
    ],
    suggestedNlsCodes: ['5.2.NC1a', '5.2.NC1b', '5.2.NC1c'],
    nlsNote:
      'Tên bài & số trang (tr. 118) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156 (tham khảo thêm TLTH 2025 tr. 41).',
  },
  {
    id: 'tin12-e01',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Ứng dụng tin học (ICT)',
    lessonNumber: 'Bài 23',
    title: 'Chuẩn bị xây dựng trang web',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Sử dụng chức năng cơ bản và nhận biết giao diện phần mềm tạo trang web tĩnh (Google Sites theo SGK KNTT; Mobirise theo mẫu TLTH 2025).',
    ],
    suggestedNlsCodes: ['5.2.NC1a', '5.2.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 126) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4, dùng Google Sites). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156 (TLTH 2025 tr. 45 minh họa Mobirise).',
  },
  {
    id: 'tin12-kntt-b24',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Ứng dụng tin học (ICT)',
    lessonNumber: 'Bài 24',
    title: 'Xây dựng phần đầu trang web',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Thiết lập được cấu trúc cơ bản và nội dung phần đầu (header) của trang web tĩnh bằng phần mềm tạo trang web.',
    ],
    suggestedNlsCodes: ['5.1.NC1b', '5.2.NC1a', '5.2.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 134) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4, Google Sites). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
  {
    id: 'tin12-kntt-b25',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Ứng dụng tin học (ICT)',
    lessonNumber: 'Bài 25',
    title: 'Xây dựng phần thân và chân trang web',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Tạo được nội dung văn bản, hình ảnh, khung bài viết phần thân (content/body) và thông tin chân trang (footer) trên trang web tĩnh.',
    ],
    suggestedNlsCodes: ['5.1.NC1b', '5.2.NC1a', '5.2.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 139) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4, Google Sites). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
  {
    id: 'tin12-kntt-b26',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Ứng dụng tin học (ICT)',
    lessonNumber: 'Bài 26',
    title: 'Liên kết và thanh điều hướng',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Tạo được thanh điều hướng (menu) và các liên kết giữa các trang web tĩnh trong cùng website.',
    ],
    suggestedNlsCodes: ['5.1.NC1b', '5.2.NC1a', '5.2.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 144) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4, Google Sites). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
  {
    id: 'tin12-kntt-b27',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Ứng dụng tin học (ICT)',
    lessonNumber: 'Bài 27',
    title: 'Biểu mẫu trên trang web',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Tạo hoặc nhúng được biểu mẫu (form) thu thập thông tin phù hợp vào trang web bằng phần mềm tạo trang web.',
    ],
    suggestedNlsCodes: ['5.1.NC1b', '5.2.NC1a', '5.2.NC1b'],
    nlsNote:
      'Tên bài & số trang (tr. 147) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4, Google Sites). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
  {
    id: 'tin12-kntt-b28',
    grade: 'Lớp 12',
    subject: 'Tin học',
    bookSeries: 'Kết nối tri thức với cuộc sống',
    topic: 'Chủ đề 7. Ứng dụng tin học (ICT)',
    lessonNumber: 'Bài 28',
    title: 'Thực hành tổng hợp',
    periodsText: '2TH',
    periods: 2,
    lessonKind: 'TH',
    orientation: 'ict',
    yccd: [
      'Hoàn thiện và xuất bản được một website tĩnh theo nhóm gồm đầy đủ phần đầu, thân, chân trang, thanh điều hướng và biểu mẫu.',
    ],
    suggestedNlsCodes: ['5.1.NC1b', '5.2.NC1a', '5.2.NC1b', '5.3.NC1a'],
    nlsNote:
      'Tên bài & số trang (tr. 151) đối chiếu Mục lục SGK Tin 12 KNTT (tr. 4, Google Sites). Tệp PDF đính kèm chưa có nội dung chi tiết tr. 79–156.',
  },
];

export const VERIFIED_TEXTBOOK_SAMPLES: TextbookSample[] = [
  'tin10-b01',
  'tin10-b09',
  'tin10-b11',
  'tin10-b16',
  'tin10-b19',
  'tin11-kntt-b09',
  'tin11-kntt-b14',
  'tin12-a01',
  'tin12-a02',
  'tin12-f01',
]
  .map((id) => THPT_CURRICULUM_LESSONS.find((l) => l.id === id))
  .filter((l): l is ThptCurriculumLesson & { sampleContent: string } => Boolean(l?.sampleContent))
  .map((lesson) => ({
    id: lesson.id,
    label: `Tin ${lesson.grade.replace('Lớp ', '')} KNTT · ${lesson.lessonNumber}: ${lesson.title}`,
    subject: lesson.subject,
    grade: lesson.grade,
    bookSeries: lesson.bookSeries,
    periods: lesson.periods,
    minutesPerPeriod: 45,
    template: 'cv5512',
    excerpt: lesson.yccd[0] || lesson.topic,
    content: lesson.sampleContent,
    orientation: lesson.orientation,
    selectedLessonId: lesson.id,
    suggestedNlsCodes: lesson.suggestedNlsCodes,
  }));
