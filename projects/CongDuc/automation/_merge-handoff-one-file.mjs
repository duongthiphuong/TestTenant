import fs from 'fs';
import path from 'path';

const OUT = 'C:/Users/qctec/Downloads/CongDuc-TC-BOI-CANH.md';
const inv = JSON.parse(
  fs.readFileSync(
    'projects/CongDuc/results/crawl-menus-uat-20261215/handoff-inventory.json',
    'utf8'
  )
);

const lines = [];
const p = (...a) => lines.push(...a, '');

p('# CongDuc — Bối cảnh gen testcase theo màn (1 file)');
p(
  '> Xuất 2026-12-15 · Ngoài thư mục dự án · Đưa file này cho AI/QA khác lập kế hoạch & sinh TC.',
  '> Workbook trong kho: `projects/CongDuc/testcases/testcase_CongDuc.xlsx`.',
  '> **Không** chứa mật khẩu. Alias: `host_admin` (UAT), `vtb_sim_admin` (mock).'
);

p('## 1. Nhiệm vụ cho AI');
p(
  '1. Đọc hết file này.',
  '2. Hoàn thiện / xác nhận blueprint **WAVE** (mục 3). Wave đầu ưu tiên chức năng chính: công đức, QR/mock, CTV tiếp nhận, thu–chi–quỹ.',
  '3. Với từng wave được QA duyệt: lập kế hoạch chi tiết từng màn (control, nhóm case, số case ước lượng, PENDING), rồi sinh TC vào **đúng sheet** Excel (`DT-*` / `CTT-*`).',
  '4. **Cổng K-05:** chưa có câu «Duyệt Wn, gen» → không sinh hàng loạt vào Excel.',
  '5. Không bịa ngưỡng số; thiếu dữ liệu nghiệp vụ → BLOCKED; dữ liệu thăm dò (XSS, biên…) bắt buộc sinh; cleanup `QA-AUTOTEST`; tiếng Việt có dấu.',
  '6. Review chỉ đánh số lỗi; người chọn mới sửa (H-01). Không tự log bug ADO (H-02).'
);

p('### Prompt ngắn (copy)');
p('```');
p(
  'Đọc file CongDuc-TC-BOI-CANH.md. Lập kế hoạch TC chi tiết theo WAVE (ưu tiên W1–W2).',
  'Xuất plan từng màn Wave 1 rồi DỪNG hỏi duyệt. Không gen Excel đến khi tôi nói «Duyệt W1, gen».',
  'Tuân thủ mục Quyết định & Format trong file. Tiếng Việt có dấu.'
);
p('```');

p('## 2. Số liệu nhanh');
p(
  '| Hạng mục | Số |',
  '|---|---:|',
  `| Màn Admin (path duy nhất) | **${inv.adminScreens}** |`,
  '| · Di tích (finance) | **21** |',
  '| · Cổng thông tin (portal) | **51** |',
  '| Link nav public (tham chiếu) | **12** |',
  `| Case trên sheet màn (gồm smoke) | **~${inv.adminCases}** |`,
  '| UAT | `https://congduclangson.ddns.net/denkycung` |',
  '| Mock NH | `https://vietinbank-simulator.ddns.me/` |',
  '| Admin domain switcher | Di tích (`finance`) · Cổng thông tin (`portal`) |'
);

p('## 3. Kế hoạch WAVE (blueprint — chờ duyệt)');
p(
  '**Nguyên tắc:** W1–W2 = xương sống tiền + công đức + QR (D-04). Màn đã nhiều case → bổ sung gap. Màn smoke-only → sinh chi tiết lần đầu. CTT Settings/OpenId → wave sau.'
);

p('### WAVE 1 — Công đức & thanh toán (P0)');
p(
  '| # | Màn / sheet | Path rút gọn | Việc |',
  '|---|---|---|---|',
  '| 1.1 | Public công đức (`Cong-khai-va-UI` / tách sau) | `/cong-duc`, `#dt-cong-duc` | Gap validate + tạo QR + trạng thái sau pay |',
  '| 1.2 | `Tiep-nhan-CTV` | `/tiep-nhan-cong-duc` | Gap biên / CK / hiện vật |',
  '| 1.3 | `Man-hinh-khach` | kiosk `pointId` | Đồng bộ điểm tiếp nhận |',
  '| 1.4 | `DT-Quan-ly-cong-duc` | `…/CongDuc` | Gap form/BVA; giữ QT_* |',
  '| 1.5 | `DT-Tong-quan-cong-duc` | `…/Dashboard` | Lọc / drill-down |',
  '| 1.6 | `DT-Hom-cong-duc` | `…/HomCongDuc` | Chi tiết lần đầu |',
  '| 1.7 | `DT-Bang-vang-cong-duc` | `…/BangVang` | Gap xếp hạng / public |',
  '| 1.8 | `Tra-cuu-CD` + `/bang-vang` | public | Khớp D-10 |',
  '| 1.9 | `DT-Cau-hinh-QR-Thanh-toan` | `…/QrConfig` | Penny / QR |',
  '| 1.10 | `DT-Tra-cuu` | `/Admin/PaymentEvents` | Lọc / JSON / notify |',
  '| 1.11 | `Mock-VTB` | simulator | Auto-pay ~3s (D-05), lỗi pay |',
  '| 1.12 | `Auth-Dang-nhap` | `/Login` | Smoke trước batch |'
);
p('BanVé `/ban-ve|/mua-ve|/soat-ve` từng 404 trên denkycung → BLOCKED/OBS trừ khi URL sống lại.');

p('### WAVE 2 — Thu – chi & quỹ (P0/P1)');
p(
  '`DT-Tong-quan-thu-chi`, `DT-Quan-ly-thu`, `DT-Quan-ly-chi`, `DT-Quy`, `DT-Tai-khoan-nhan`, `DT-Doi-soat-ket`, `DT-Bao-cao-tai-chinh`, `DT-Ky-tai-chinh` + public `/cong-khai-thu-chi`.',
  'Nhấn mạnh D-08 (chỉ mặt + CK); nộp mặt→CK; không bịa % TT 04.'
);

p('### WAVE 3 — Hiện vật / kho / điểm TN / âm thanh (P1)');
p(
  '`DT-Tong-quan-hien-vat`, `DT-Loai-hien-vat`, `DT-Cho-nhap-tu-cong-duc`, `DT-Kho-hien-vat`, `DT-Diem-tiep-nhan`, `DT-Am-thanh-doc-so-tien`, `DT-Xoa-du-lieu`.'
);

p('### WAVE 4 — Public & nội dung hiển thị (P1)');
p(
  'Sheet: `Cong-thong-tin`, `Tin-tuc`, phần còn `Cong-khai-va-UI`; Admin: `CTT-Tin-tuc`, `CTT-Van-ban-Tu-lieu`, `CTT-Binh-luan`, `CTT-Email-bi-chan`, `CTT-Gioi-thieu-trang-chu`, `CTT-Thong-tin-cong-thong-tin`.'
);

p('### WAVE 5 — CTT biên tập & nhuận bút (P2)');
p(
  'Nội dung/Menu/Quảng cáo/Chiến dịch/Quy trình & danh sách biên tập/Nhuận bút/*/Đồng bộ/Đơn vị/Hỏi đáp — nhiều sheet đang smoke-only.'
);

p('### WAVE 6 — CTT thiết kế / media / search / access (P2–P3)');
p('Chủ đề, Tiện ích, ContentTypes, Thư viện, Indexes/Queries/Lucene/SQL, OpenId App/Scope, Người dùng, Vai trò (+ `Phan-quyen-Va-Audit`).');

p('### WAVE 7 — Settings & Host (P3)');
p('Toàn bộ Cài đặt CTT, Recipes, BackgroundTasks, Features, Audit; Host-Landing / QuanTri-Tenant / ThietBi-IoT — ngoài D-04 trừ khi mở scope.');

p('### Template plan từng màn (AI điền trước khi gen)');
p('```');
p(
  'Màn: … | Sheet: … | Path: …',
  'Case hiện có: n (ID…)',
  'Control UI: …',
  'Nhóm case: Happy | Validate | BVA | Quyền | Responsive | PENDING',
  'Câu hỏi chặn: …',
  'Ước case mới: n'
);
p('```');
p('Ô duyệt: [ ] Duyệt W1 · [ ] Duyệt W1+W2 · [ ] Sửa: ___');

p('## 4. Danh sách 72 màn Admin');
p('| # | Domain | Section | Màn | Path | Sheet | Case | Ghi chú |');
p('|---:|---|---|---|---|---|---:|---|');
inv.inventory.forEach((x, i) => {
  const note = x.smokeOnly ? 'smoke seed' : x.caseCount ? 'có case' : 'thiếu';
  lines.push(
    `| ${i + 1} | ${x.domain} | ${x.section} | ${x.title} | \`${x.path}\` | ${x.sheet || '—'} | ${x.caseCount} | ${note} |`
  );
});
lines.push('');

p('### Sheet xuyên suốt (không map 1-1 crawl Admin)');
p('| Sheet | Case |');
p('|---|---:|');
for (const k of inv.keepSheets) {
  lines.push(`| ${k.sheet} | ${k.caseCount} |`);
}
lines.push('');

p('## 5. Quyết định & ràng buộc');
p(
  '| Mã | Kết luận |',
  '|---|---|',
  '| D-02 | UAT được tạo/sửa/xoá dữ liệu test |',
  '| D-03 | UAT không chứa dữ liệu thật end-user |',
  '| **D-04** | Phạm vi chính = **QR** gắn **bán vé + công đức** |',
  '| D-05 | Mock auto-pay **~3s**; case lỗi đổi Settings rồi trả mặc định |',
  '| D-06 | Không NH thật — chỉ mock |',
  '| D-07 | Nghiệp vụ trên **tenant** (`denkycung`), không host root |',
  '| D-08 | Chỉ **tiền mặt** + **chuyển khoản** |',
  '| D-09 | In phôi: thiếu file mẫu → có thể BLOCKED |',
  '| D-10 | Tra cứu phiếu công đức online đã có |',
  '| D-11 | Bán vé xe ẩn — không FAIL vì thiếu |',
  '| D-12 | Đồng Đăng QR BLOCKED đến khi seed; mặc định denkycung |',
  '| D-13 | Pháp lý: chỉ TT 04/2023/TT-BTC trong legal_refs kho |',
  '| D-14 | Gen/run = UAT; CCU = product-QC |',
  '| D-15 | ADO Portal / `Portal\\Portal Merit`; sổ `BUG-LIST.md` |'
);
p(
  '**Luật:** K-01 không đoán/ngưỡng · K-02 hai loại dữ liệu · K-05 duyệt wave · E-02/E-03 dấu vân tay + bằng chứng PASS · D-01 cleanup · H-01/H-02 cổng người.',
  '**Pending nổi bật:** Q-03 thiếu spec đầy đủ · Q-04 ma trận role · Q-13 tên trạng thái sau thanh toán.'
);

p('## 6. Format testcase');
p(
  'File: `testcase_CongDuc.xlsx` — 1 sheet / 1 màn (`DT-*`, `CTT-*`). Không tạo file Excel mới mỗi lần gen.',
  '',
  'Cột: ID | Requirement/Rule Ref | Tên TC | Độ ưu tiên P0–P3 | ĐK tiên quyết | Test Data | Các bước | Kết quả mong đợi | Kỹ thuật | Coverage Category | Kết quả Dev (trống) | Kết quả thực tế (khi Fail/Blocked).',
  '',
  'ID: `PREFIX_NN` liên tục trên sheet. Giữ ID cũ (QT_*, TCQ_*, …) khi đã chuyển sang sheet màn.',
  'Dòng nhóm: `Sheet › [EP] …`. Checklist control: trong kho `.claude/skills/gen-testcase/references/checklist_case_theo_loai_control.md` — giữ nguyên case trong mục đã chọn.',
  'Case ghi dữ liệu: tạo mới `QA-AUTOTEST`, không dùng bản ghi có sẵn (R-38).'
);

p('## 7. Bối cảnh nghiệp vụ');
p(
  'Hệ: quản trị nội dung đa tenant + công đức/thu hộ/QR trên UAT Lạng Sơn. Brand Admin: **Di tích**. Spec khách đầy đủ chưa có → căn cứ = hệ + D-*.',
  '',
  'Luồng chính:',
  '```',
  '[Public /cong-duc hoặc CTV /tiep-nhan-cong-duc]',
  '    → QR/CK/tiền mặt/hiện vật',
  '    → (QR) Penny → Mock VTB auto-pay ~3s → notify',
  '    → Admin QL công đức / Thu / Quỹ / PaymentEvents',
  '    → Public công khai thu chi / bảng vàng',
  '```',
  '',
  '| Việc | URL |',
  '|---|---|',
  '| Public | `https://congduclangson.ddns.net/denkycung/` |',
  '| Công đức | `…/denkycung/#dt-cong-duc` hoặc `…/cong-duc` |',
  '| CTV | `…/denkycung/tiep-nhan-cong-duc` |',
  '| Admin | `…/denkycung/Admin` |',
  '| Mock | `https://vietinbank-simulator.ddns.me/` |',
  '| Product QC (CCU) | `https://congduc-qc.qchub.vn/` |'
);

p('## 8. Nav public (12 link — crawl)');
p(
  '| Nhãn | Path |',
  '|---|---|',
  '| Trang chủ | `/denkycung/` |',
  '| Công đức ngay | `/denkycung/cong-duc` |',
  '| Giới thiệu | `/denkycung/#dt-mo-ta` |',
  '| Tin tức | `/denkycung/tin-tuc` |',
  '| Lễ hội | `/denkycung/tin-tuc/le-hoi` |',
  '| Thư viện | `/denkycung/#dt-thu-vien` |',
  '| Bản đồ di tích | `/denkycung/ban-do` |',
  '| Bảng vàng công đức | `/denkycung/bang-vang` |',
  '| Công khai thu chi | `/denkycung/cong-khai-thu-chi` |',
  '| Liên hệ | `/denkycung/lien-he` |',
  '| Trang quản trị | `/denkycung/Admin` |'
);

fs.writeFileSync(OUT, lines.join('\n'), 'utf8');
console.log('Wrote', OUT, 'bytes', fs.statSync(OUT).size);
