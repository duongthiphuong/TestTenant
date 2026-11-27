/**
 * Sinh tệp mẫu Biểu mẫu (Giấy mời / Kết luận) — nội dung hành chính thật, không stub.
 * Dùng khi tạo Biểu mẫu trên /admin/identity/dynamic-forms:
 *   - Loại mẫu = Mẫu Word → .docx
 *   - Loại mẫu = Mẫu PDF  → .pdf
 *   - Loại biểu mẫu = Giấy mời | Kết luận
 *
 * Chạy: node shared/seed-documents/gen-bieu-mau-files.cjs
 * Output: shared/seed-documents/hanh-chinh/bieu-mau/
 */
'use strict';
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { chromium } = require('playwright');

const OUT = path.join(__dirname, 'hanh-chinh', 'bieu-mau');

function esc(t) {
  return String(t)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wText(t, opts = {}) {
  const { bold, center, italic, size } = opts;
  const align = center ? '<w:jc w:val="center"/>' : '';
  const rPr = [
    bold ? '<w:b/>' : '',
    italic ? '<w:i/>' : '',
    size ? `<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>` : '',
    '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>',
  ].join('');
  return `<w:p><w:pPr>${align}<w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r></w:p>`;
}

function wEmpty() {
  return '<w:p><w:pPr><w:spacing w:after="80"/></w:pPr></w:p>';
}

async function buildDocx(paragraphs) {
  const z = new JSZip();
  z.file(
    '[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
  );
  z.file(
    '_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
  );
  const body = paragraphs.map((p) => (typeof p === 'string' ? wText(p) : wText(p.t, p))).join('');
  z.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1418"/></w:sectPr></w:body></w:document>`
  );
  return z.generateAsync({ type: 'nodebuffer' });
}

/** Placeholder khớp khóa Trường biểu mẫu trên hệ thống (Trường biểu mẫu). */
const F = {
  chuTri: '{{Chu_Tri}}',
  thuKy: '{{Thu_Ky}}',
  diaDiem: '{{Dia_Diem}}',
  gioBD: '{{Gio_Bat_Dau}}',
  gioKT: '{{Gio_Ket_Thuc}}',
  loaiPhien: '{{Loai_Phien_Hop}}',
  donVi: '{{Don_Vi_Tham_Gia}}',
  khachMoi: '{{Khach_Moi}}',
  noiDung: '{{Noi_Dung}}',
  ketLuan: '{{Ket_luan_cuoc_hop}}',
  tieuDe: '{{Tieu_De}}',
  thanhPhan: '{{Thanh_Phan_Tham_Gia}}',
};

function parasGiayMoi() {
  return [
    { t: 'ỦY BAN NHÂN DÂN THÀNH PHỐ HÀ NỘI', bold: true, center: true, size: '28' },
    { t: 'BAN CHỈ ĐẠO CẢI CÁCH HÀNH CHÍNH', bold: true, center: true, size: '28' },
    { t: 'Số: 412/GM-BCĐ', center: true },
    { t: 'Hà Nội, ngày 24 tháng 10 năm 2026', center: true, italic: true },
    { t: '' },
    { t: 'GIẤY MỜI', bold: true, center: true, size: '36' },
    { t: F.tieuDe, bold: true, center: true, size: '28' },
    { t: '' },
    { t: 'Kính gửi: Thủ trưởng các sở, ngành; Chủ tịch UBND các phường, xã có liên quan' },
    { t: '' },
    {
      t:
        'Căn cứ Kế hoạch cải cách hành chính năm 2026 của UBND Thành phố Hà Nội; để đánh giá kết quả quý III/2026 và thống nhất nhiệm vụ quý IV, Ban Chỉ đạo Cải cách hành chính trân trọng kính mời đồng chí tham dự phiên họp như sau:',
    },
    { t: '' },
    { t: `1. Thời gian: từ ${F.gioBD} đến ${F.gioKT}` },
    { t: `2. Địa điểm: ${F.diaDiem}` },
    { t: `3. Hình thức / loại phiên: ${F.loaiPhien}` },
    { t: `4. Chủ trì: ${F.chuTri}` },
    { t: `5. Thư ký: ${F.thuKy}` },
    { t: `6. Đơn vị tham gia: ${F.donVi}` },
    { t: `7. Thành phần tham gia: ${F.thanhPhan}` },
    { t: `8. Khách mời (nếu có): ${F.khachMoi}` },
    { t: '' },
    { t: 'Nội dung phiên họp', bold: true },
    { t: F.noiDung },
    { t: '' },
    { t: 'Đề nghị đồng chí sắp xếp thời gian tham dự đúng giờ; chuẩn bị ý kiến theo lĩnh vực được phân công và gửi tài liệu liên quan về Văn phòng UBND Thành phố trước 16 giờ ngày 28/10/2026.' },
    { t: '' },
    { t: 'Trân trọng kính mời.', italic: true },
    { t: '' },
    { t: 'Nơi nhận:', italic: true },
    { t: '- Như kính gửi;' },
    { t: '- Lưu: VT, CCHC.' },
    { t: '' },
    { t: 'TM. BAN CHỈ ĐẠO', bold: true, center: true },
    { t: 'PHÓ CHỦ TỊCH UBND THÀNH PHỐ', bold: true, center: true },
    { t: '(Đã ký)', italic: true, center: true },
    { t: F.chuTri, bold: true, center: true },
  ].map((p) => (p.t === '' ? { t: ' ', ...p } : p));
}

function parasKetLuan() {
  return [
    { t: 'ỦY BAN NHÂN DÂN THÀNH PHỐ HÀ NỘI', bold: true, center: true, size: '28' },
    { t: 'VĂN PHÒNG UBND THÀNH PHỐ', bold: true, center: true, size: '28' },
    { t: 'Số: 328/TB-VP', center: true },
    { t: 'Hà Nội, ngày 29 tháng 10 năm 2026', center: true, italic: true },
    { t: '' },
    { t: 'THÔNG BÁO', bold: true, center: true, size: '36' },
    { t: 'Kết luận phiên họp Ban Chỉ đạo Cải cách hành chính', bold: true, center: true, size: '28' },
    { t: '(Giao ban tháng 10/2026)', center: true, italic: true },
    { t: '' },
    {
      t: `Ngày ${F.gioBD}, tại ${F.diaDiem}, Ban Chỉ đạo Cải cách hành chính tổ chức phiên họp dưới sự chủ trì của đồng chí ${F.chuTri}; thư ký phiên họp: ${F.thuKy}. Thành phần tham dự gồm ${F.donVi}.`,
    },
    { t: '' },
    { t: 'I. Nội dung đã thảo luận', bold: true },
    { t: F.noiDung },
    { t: '' },
    { t: 'II. Kết luận của Chủ trì', bold: true },
    { t: F.ketLuan },
    { t: '' },
    { t: 'III. Việc đã thống nhất tại phiên họp', bold: true },
    { t: '1. Thông qua định hướng Dự thảo Kế hoạch cải cách hành chính năm 2027 theo tờ trình số 1245/TTr-SNV của Sở Nội vụ, với các chỉ tiêu: tỷ lệ hồ sơ đúng hạn ≥ 98%; hồ sơ trực tuyến mức độ 3–4 ≥ 80%; chỉ số SIPAS ≥ 88,5 điểm; cắt giảm/đơn giản hóa tối thiểu 40 TTHC.' },
    { t: '2. Thống nhất danh mục 15 thủ tục hành chính lĩnh vực đầu tư đề xuất cắt giảm thành phần hồ sơ trùng lặp; giao Sở Tài chính chủ trì hoàn thiện hồ sơ trình UBND Thành phố.' },
    { t: '3. Giao Trung tâm Phục vụ hành chính công Thành phố hoàn thiện Quy chế phối hợp thực hiện cơ chế một cửa, một cửa liên thông; trình ký trước ngày 12/11/2026.' },
    { t: '4. Giao Sở Nội vụ chủ trì triển khai phương án nâng cao mức độ hài lòng của người dân (SIPAS) năm 2027; báo cáo tiến độ trong quý I/2027.' },
    { t: '' },
    { t: 'IV. Phân công theo dõi', bold: true },
    { t: '1. Sở Nội vụ: hoàn thiện hồ sơ trình UBND Thành phố trước ngày 05/11/2026.' },
    { t: '2. Các sở, ngành và địa phương: rà soát quy trình nội bộ, gửi phụ lục phân công nhiệm vụ trước ngày 20/11/2026.' },
    { t: '3. Văn phòng UBND Thành phố: theo dõi, đôn đốc và tổng hợp báo cáo Chủ tịch UBND Thành phố.' },
    { t: '' },
    { t: 'V. Tổ chức thực hiện', bold: true },
    { t: 'Đề nghị thủ trưởng các đơn vị liên quan tổ chức thực hiện nghiêm túc các nội dung trên; báo cáo kết quả theo tiến độ. Phiên giao ban tháng 11 dự kiến vào tuần cuối tháng 11/2026.' },
    { t: '' },
    { t: 'Nơi nhận:', italic: true },
    { t: '- Như trên;' },
    { t: '- Chủ tịch UBND Thành phố (để b/c);' },
    { t: '- Lưu: VT, CCHC.' },
    { t: '' },
    { t: 'KT. CHÁNH VĂN PHÒNG', bold: true, center: true },
    { t: 'PHÓ CHÁNH VĂN PHÒNG', bold: true, center: true },
    { t: '(Đã ký)', italic: true, center: true },
    { t: F.thuKy, bold: true, center: true },
  ].map((p) => (p.t === '' ? { t: ' ', ...p } : p));
}

function pdfCss() {
  return `
  @page { size: A4; margin: 18mm 16mm 18mm 18mm; }
  body { font-family: "Times New Roman", Times, serif; font-size: 13.5px; line-height: 1.55; color: #111; }
  .hdr { text-align: center; margin-bottom: 10px; }
  .org { font-weight: 700; text-transform: uppercase; }
  .org2 { font-weight: 700; text-transform: uppercase; border-bottom: 1.5px solid #111; display: inline-block; padding-bottom: 2px; margin: 2px 0 8px; }
  .num { margin-top: 6px; }
  .title { text-align: center; font-weight: 700; text-transform: uppercase; margin: 16px 0 4px; font-size: 16px; }
  .sub { text-align: center; font-style: italic; margin-bottom: 14px; }
  h2 { font-size: 13.5px; margin: 12px 0 6px; }
  p { margin: 0 0 8px; text-align: justify; }
  .center { text-align: center; }
  .muted { color: #444; font-size: 12.5px; }
  .sign { margin-top: 28px; text-align: center; }
  .ph { font-family: Consolas, "Courier New", monospace; background: #f3f6fa; padding: 0 3px; border-radius: 2px; }
  ul { margin: 4px 0 10px 18px; }
  li { margin-bottom: 4px; }
  `;
}

function ph(s) {
  return `<span class="ph">${esc(s)}</span>`;
}

function htmlGiayMoi() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${pdfCss()}</style></head><body>
  <div class="hdr">
    <div class="org">Ủy ban nhân dân Thành phố Hà Nội</div>
    <div class="org2">Ban Chỉ đạo Cải cách hành chính</div>
    <div class="num">Số: 412/GM-BCĐ</div>
    <div class="muted">Hà Nội, ngày 24 tháng 10 năm 2026</div>
  </div>
  <div class="title">Giấy mời</div>
  <p class="sub">${ph(F.tieuDe)}</p>
  <p><b>Kính gửi:</b> Thủ trưởng các sở, ngành; Chủ tịch UBND các phường, xã có liên quan</p>
  <p>Căn cứ Kế hoạch cải cách hành chính năm 2026 của UBND Thành phố Hà Nội; để đánh giá kết quả quý III/2026 và thống nhất nhiệm vụ quý IV, Ban Chỉ đạo Cải cách hành chính trân trọng kính mời đồng chí tham dự phiên họp như sau:</p>
  <ol>
    <li>Thời gian: từ ${ph(F.gioBD)} đến ${ph(F.gioKT)}</li>
    <li>Địa điểm: ${ph(F.diaDiem)}</li>
    <li>Hình thức / loại phiên: ${ph(F.loaiPhien)}</li>
    <li>Chủ trì: ${ph(F.chuTri)}</li>
    <li>Thư ký: ${ph(F.thuKy)}</li>
    <li>Đơn vị tham gia: ${ph(F.donVi)}</li>
    <li>Thành phần tham gia: ${ph(F.thanhPhan)}</li>
    <li>Khách mời (nếu có): ${ph(F.khachMoi)}</li>
  </ol>
  <h2>Nội dung phiên họp</h2>
  <p>${ph(F.noiDung)}</p>
  <p>Đề nghị đồng chí sắp xếp thời gian tham dự đúng giờ; chuẩn bị ý kiến theo lĩnh vực được phân công và gửi tài liệu liên quan về Văn phòng UBND Thành phố trước 16 giờ ngày 28/10/2026.</p>
  <p><i>Trân trọng kính mời.</i></p>
  <p class="muted">Nơi nhận: Như kính gửi; Lưu: VT, CCHC.</p>
  <div class="sign">
    <div><b>TM. BAN CHỈ ĐẠO</b></div>
    <div><b>PHÓ CHỦ TỊCH UBND THÀNH PHỐ</b></div>
    <div class="muted" style="margin:10px 0">(Đã ký)</div>
    <div><b>${ph(F.chuTri)}</b></div>
  </div>
  </body></html>`;
}

function htmlKetLuan() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${pdfCss()}</style></head><body>
  <div class="hdr">
    <div class="org">Ủy ban nhân dân Thành phố Hà Nội</div>
    <div class="org2">Văn phòng UBND Thành phố</div>
    <div class="num">Số: 328/TB-VP</div>
    <div class="muted">Hà Nội, ngày 29 tháng 10 năm 2026</div>
  </div>
  <div class="title">Thông báo</div>
  <p class="sub">Kết luận phiên họp Ban Chỉ đạo Cải cách hành chính<br/>(Giao ban tháng 10/2026)</p>
  <p>Ngày ${ph(F.gioBD)}, tại ${ph(F.diaDiem)}, Ban Chỉ đạo Cải cách hành chính tổ chức phiên họp dưới sự chủ trì của đồng chí ${ph(F.chuTri)}; thư ký phiên họp: ${ph(F.thuKy)}. Thành phần tham dự gồm ${ph(F.donVi)}.</p>
  <h2>I. Nội dung đã thảo luận</h2>
  <p>${ph(F.noiDung)}</p>
  <h2>II. Kết luận của Chủ trì</h2>
  <p>${ph(F.ketLuan)}</p>
  <h2>III. Việc đã thống nhất tại phiên họp</h2>
  <ol>
    <li>Thông qua định hướng Dự thảo Kế hoạch CCHC năm 2027 theo tờ trình số 1245/TTr-SNV, với chỉ tiêu: hồ sơ đúng hạn ≥ 98%; trực tuyến ĐV 3–4 ≥ 80%; SIPAS ≥ 88,5; cắt giảm/đơn giản hóa ≥ 40 TTHC.</li>
    <li>Thống nhất danh mục 15 TTHC lĩnh vực đầu tư đề xuất cắt giảm thành phần hồ sơ trùng lặp; Sở Tài chính chủ trì hoàn thiện hồ sơ trình UBND Thành phố.</li>
    <li>Giao Trung tâm Phục vụ HCC hoàn thiện Quy chế phối hợp một cửa; trình ký trước 12/11/2026.</li>
    <li>Giao Sở Nội vụ chủ trì phương án nâng cao SIPAS năm 2027; báo cáo tiến độ quý I/2027.</li>
  </ol>
  <h2>IV. Phân công theo dõi</h2>
  <ol>
    <li>Sở Nội vụ: hoàn thiện hồ sơ trình trước 05/11/2026.</li>
    <li>Các sở, ngành, địa phương: gửi phụ lục phân công trước 20/11/2026.</li>
    <li>Văn phòng UBND Thành phố: theo dõi, đôn đốc, tổng hợp báo cáo.</li>
  </ol>
  <h2>V. Tổ chức thực hiện</h2>
  <p>Đề nghị thủ trưởng các đơn vị liên quan tổ chức thực hiện nghiêm túc; báo cáo theo tiến độ. Phiên giao ban tháng 11 dự kiến tuần cuối tháng 11/2026.</p>
  <p class="muted">Nơi nhận: Như trên; Chủ tịch UBND TP (để b/c); Lưu: VT, CCHC.</p>
  <div class="sign">
    <div><b>KT. CHÁNH VĂN PHÒNG</b></div>
    <div><b>PHÓ CHÁNH VĂN PHÒNG</b></div>
    <div class="muted" style="margin:10px 0">(Đã ký)</div>
    <div><b>${ph(F.thuKy)}</b></div>
  </div>
  </body></html>`;
}

async function writePdf(browser, html, filepath) {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  const buf = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '12mm', bottom: '14mm', left: '14mm', right: '12mm' },
  });
  await page.close();
  fs.writeFileSync(filepath, buf);
  return buf.length;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const files = [];

  const docxGiayMoi = await buildDocx(parasGiayMoi());
  const p1 = path.join(OUT, 'BM_GiayMoi_Hop_BanChiDao_CCHC.docx');
  fs.writeFileSync(p1, docxGiayMoi);
  files.push({ file: path.basename(p1), bytes: docxGiayMoi.length, loaiMau: 'Mẫu Word', loaiBieuMau: 'Giấy mời' });

  const docxKetLuan = await buildDocx(parasKetLuan());
  const p2 = path.join(OUT, 'BM_ThongBao_KetLuan_PhienHop_CCHC.docx');
  fs.writeFileSync(p2, docxKetLuan);
  files.push({ file: path.basename(p2), bytes: docxKetLuan.length, loaiMau: 'Mẫu Word', loaiBieuMau: 'Kết luận' });

  const browser = await chromium.launch({ headless: true });
  const s3 = await writePdf(browser, htmlGiayMoi(), path.join(OUT, 'BM_GiayMoi_Hop_BanChiDao_CCHC.pdf'));
  files.push({ file: 'BM_GiayMoi_Hop_BanChiDao_CCHC.pdf', bytes: s3, loaiMau: 'Mẫu PDF', loaiBieuMau: 'Giấy mời' });
  const s4 = await writePdf(browser, htmlKetLuan(), path.join(OUT, 'BM_ThongBao_KetLuan_PhienHop_CCHC.pdf'));
  files.push({ file: 'BM_ThongBao_KetLuan_PhienHop_CCHC.pdf', bytes: s4, loaiMau: 'Mẫu PDF', loaiBieuMau: 'Kết luận' });
  await browser.close();

  for (const f of files) {
    if (f.bytes < 2500) throw new Error('File quá nhỏ / nghi trống: ' + f.file + ' size=' + f.bytes);
  }

  // README ổn định nằm cạnh thư mục cha — không ghi đè mỗi lần gen.


  const manifest = {
    generatedAt: new Date().toISOString(),
    outDir: OUT,
    files,
    placeholders: F,
  };
  fs.writeFileSync(path.join(OUT, 'MANIFEST.json'), JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify(manifest, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
