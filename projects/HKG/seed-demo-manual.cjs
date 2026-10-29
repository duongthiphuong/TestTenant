/* Seed 1 phiên demo quay video — đủ vai trò QA, TL công khai + TL riêng, trạng thái Công bố (KHÔNG bắt đầu).
 * node projects/HKG/seed-demo-manual.cjs
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ExcelJS = require('exceljs');
const JSZip = require('jszip');
const { chromium } = require('playwright');
const L = require('./w3-lib');

const ROOT = __dirname;
const BASE = L.BASE;
const OUT = path.join(ROOT, 'seed-demo-manual.manifest.json');
const FILES = path.join(ROOT, 'demo-manual-files');
const GUIDE = path.join(ROOT, 'HUONG-DAN-QUAY-VIDEO-PHIEN-HOP.md');

// Tiêu đề ≤ 64 ký tự (server 500 nếu dài hơn). FORCE_NEW=1 → tạo phiên mới (không dùng lại sổ cũ).
const FORCE_NEW = process.env.FORCE_NEW === '1' || process.argv.includes('--new');
const TITLE = FORCE_NEW
  ? 'Demo HDSD CCHC 10/2026 (quay tay)'
  : 'Demo HDSD - Ban Chỉ đạo CCHC tháng 10/2026';

const ALIASES = [
  'admin_A',
  'chu_tri',
  'thu_ky',
  'quan_tri',
  'nguoi_duyet_tl',
  'nguoi_chuan_bi_tl',
  'ho_tro',
  'thanh_vien',
  'khach_moi',
  'quan_ly',
  'nguoi_uy_quyen',
];

// ParticipantType đã dò: 1 thành viên · 4 chủ trì · 5 thư ký · 6 duyệt TL · 9 hỗ trợ
const TYPE_OF = {
  chu_tri: 4,
  thu_ky: 5,
  nguoi_duyet_tl: 6,
  ho_tro: 9,
  // còn lại gán thành viên trong phiên; quyền hệ / quyền chủ đề xử lý riêng
  admin_A: 1,
  quan_tri: 1,
  nguoi_chuan_bi_tl: 1,
  thanh_vien: 1,
  khach_moi: 1,
  quan_ly: 1,
  nguoi_uy_quyen: 1,
};

function assert(ok, msg) {
  if (!ok) throw Error(msg);
}
function pad(n) {
  return String(n).padStart(2, '0');
}
function vnStamp(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}
function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function loadAlias(a) {
  const row = fs
    .readFileSync(path.join(ROOT, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => {
      const cells = l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
      return cells[0] === a;
    });
  assert(row, 'Thiếu alias ' + a);
  const c = row.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  return { alias: a, user: c[1], pass: c[2], roleLabel: c[3] || a };
}

async function pdfBuffer(browser, title, number, sections) {
  const body = sections
    .map((s) => {
      if (s.table) {
        const rows = s.table.map((r) => '<tr>' + r.map((c) => `<td>${esc(c)}</td>`).join('') + '</tr>').join('');
        return `<h2>${esc(s.h)}</h2><table>${rows}</table>`;
      }
      return `<h2>${esc(s.h)}</h2>` + (s.p || []).map((x) => `<p>${esc(x)}</p>`).join('');
    })
    .join('');
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{font-family:"Times New Roman",serif;font-size:13.5px;line-height:1.55;padding:24px}
  h1,h2{font-size:14px} table{border-collapse:collapse;width:100%;margin:8px 0}
  td,th{border:1px solid #333;padding:4px 6px} .c{text-align:center}
  </style></head><body>
  <div class="c"><b>ỦY BAN NHÂN DÂN THÀNH PHỐ</b><br/><b>BAN CHỈ ĐẠO CẢI CÁCH HÀNH CHÍNH</b><br/>Số: ${esc(number)}<br/>Hà Nội, ngày 29 tháng 10 năm 2026</div>
  <h1 class="c">${esc(title)}</h1>${body}</body></html>`;
  const p = await browser.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  const buffer = await p.pdf({ format: 'A4', printBackground: true });
  await p.close();
  return buffer;
}

async function docxBuffer(paragraphs) {
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  const body = paragraphs.map((t) => `<w:p><w:r><w:t xml:space="preserve">${esc(t)}</w:t></w:r></w:p>`).join('');
  z.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr/></w:body></w:document>`);
  return z.generateAsync({ type: 'nodebuffer' });
}

async function xlsxBuffer(rows) {
  const wb = new ExcelJS.Workbook();
  const s = wb.addWorksheet('Tong hop');
  s.columns = [
    { header: 'STT', key: 'n', width: 6 },
    { header: 'Noi dung', key: 'c', width: 55 },
    { header: 'Don vi', key: 'u', width: 28 },
    { header: 'Han', key: 'd', width: 14 },
  ];
  rows.forEach((r, i) => s.addRow({ n: i + 1, c: r[0], u: r[1], d: r[2] }));
  s.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  s.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF174A7E' } };
  return Buffer.from(await wb.xlsx.writeBuffer());
}

(async () => {
  let manifest = { version: 1, target: BASE, title: TITLE, accounts: [], uploads: [] };
  if (!FORCE_NEW && fs.existsSync(OUT)) {
    manifest = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    if (manifest.title !== TITLE) manifest.title = TITLE;
  }
  const save = () => fs.writeFileSync(OUT, JSON.stringify(manifest, null, 2));
  fs.mkdirSync(FILES, { recursive: true });
  if (FORCE_NEW) {
    console.log('FORCE_NEW: tạo phiên sạch, tiêu đề =', TITLE);
    save();
  }

  const browser = await chromium.launch({ headless: true });
  try {
    const adm = await L.login(browser, 'admin_A');
    const api = async (method, url, body) => {
      const r = await adm.api(method, url, body);
      assert(r.status < 300, method + ' ' + url + ' HTTP ' + r.status + ' ' + JSON.stringify(r.json?.error || r.json || r.text || '').slice(0, 400));
      return r.json;
    };

    // Resolve IDs
    const accounts = [];
    const ids = {};
    for (const a of ALIASES) {
      const info = loadAlias(a);
      const u = await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(info.user));
      assert(u && u.id, 'Không tìm thấy user ' + a);
      ids[a] = u.id;
      accounts.push({ ...info, id: u.id, pass: undefined }); // không ghi mật khẩu vào sổ
      console.log('OK', a, info.user);
    }
    manifest.accounts = accounts.map(({ alias, user, roleLabel, id }) => ({ alias, user, roleLabel, id }));
    save();

    const tpl = await L.findTemplate(adm);
    // Khung giờ: bắt đầu sau ~90 phút, kéo dài 3 giờ — còn Công bố, đủ giờ để quay tay
    const now = new Date();
    const from = new Date(now.getTime() + 90 * 60e3);
    from.setSeconds(0, 0);
    const to = new Date(from.getTime() + 3 * 3600e3);
    const fromIso = vnStamp(from);
    const toIso = vnStamp(to);

    if (manifest.meetingId) {
      try {
        const cur = await api('GET', '/api/meeting-config/' + manifest.meetingId);
        console.log('Phiên đã có sẵn:', manifest.meetingId, 'status=', cur.meetingInformation.status);
      } catch (_) {
        delete manifest.meetingId;
      }
    }

    if (!manifest.meetingId) {
      const q = encodeURIComponent("Title eq '" + TITLE.replace(/'/g, "''") + "'");
      const hit = ((await api('GET', '/odata/Meetings?$filter=' + q)).value || [])[0];
      if (hit) {
        manifest.meetingId = hit.id || hit.Id;
        console.log('Dùng lại tiêu đề đã có:', manifest.meetingId);
      }
    }

    const attendees = ALIASES.map((a) => ({ ParticipantType: TYPE_OF[a] || 1, ParticipantId: ids[a] }));

    const agenda = [
      ['Khai mạc, thông qua chương trình', 0, 25],
      ['Báo cáo kết quả CCHC quý III/2026', 25, 70],
      ['Thảo luận kế hoạch 2027 và SIPAS', 70, 120],
      ['Biểu quyết các nội dung trình', 120, 150],
      ['Kết luận, giao nhiệm vụ', 150, 180],
    ].map(([title, a, b], k) => {
      const f = new Date(from.getTime() + a * 60e3);
      const t = new Date(from.getTime() + b * 60e3);
      return {
        MeetingContentInformation: {
          Title: title,
          From: vnStamp(f),
          To: vnStamp(t),
          ProgramContent: `<p>${esc(title)}. Đơn vị báo cáo trình bày, đại biểu thảo luận và thống nhất nhiệm vụ.</p>`,
          Order: k,
          Status: 0,
          IsSendNotification: false,
        },
        NewMeetingAttendees: [],
        Order: k,
      };
    });

    if (!manifest.meetingId) {
      const r = await api('POST', '/api/meeting-config/create-and-approve-publish', {
        MeetingInformation: {
          Title: TITLE,
          TypeId: tpl.typeId,
          LocationId: tpl.locationId,
          From: fromIso,
          To: toIso,
          Status: 0,
          RemindTime: 15,
          PrepareDocumentStatus: 1,
          NotificationSetting: {
            EnableSendEmail: false,
            EnableSendSMS: false,
            EnableAutoComposeContent: false,
            EnableSendToAll: false,
          },
        },
        NewMeetingContents: agenda,
        NewMeetingAttendees: attendees,
        UpdateType: 0,
      });
      let id = r.meetingId || r.id;
      if (!id) {
        const q = encodeURIComponent("Title eq '" + TITLE.replace(/'/g, "''") + "'");
        id = ((await api('GET', '/odata/Meetings?$filter=' + q)).value || [])[0]?.id;
      }
      assert(id, 'Không lấy meetingId');
      manifest.meetingId = id;
      manifest.from = fromIso;
      manifest.to = toIso;
      manifest.createdAt = new Date().toISOString();
      save();
      console.log('Đã tạo phiên Công bố:', id);
    }

    // Không StartMeeting — để Phuong tự bắt đầu khi quay.

    async function upload(name, buffer, mime) {
      const auth =
        adm.bearer() ||
        (await adm.page.evaluate(() => {
          for (const s of [localStorage, sessionStorage])
            for (const k of Object.keys(s))
              if (k.startsWith('oidc.user:'))
                try {
                  return 'Bearer ' + JSON.parse(s.getItem(k)).access_token;
                } catch (_) {}
          return null;
        }));
      assert(auth, 'Thiếu bearer upload');
      const res = await adm.page.request.post(BASE + '/api/FileTopics/uploadAttachmentBlob', {
        headers: { Authorization: auth },
        multipart: { file: { name, mimeType: mime, buffer } },
      });
      const j = await res.json().catch(() => null);
      if (!res.ok()) throw Error('Upload ' + name + ' HTTP ' + res.status() + ' ' + JSON.stringify(j).slice(0, 300));
      fs.writeFileSync(path.join(FILES, name), buffer);
      return j;
    }

    const docs = [];
    if (!manifest.topicDone) {
      const pdf1 = await pdfBuffer(browser, 'TỜ TRÌNH KẾ HOẠCH CCHC 2027', '1245/TTr-SNV', [
        { h: 'I. Sự cần thiết', p: ['Căn cứ Kế hoạch CCHC 2026, Sở Nội vụ kính trình UBND Thành phố phê duyệt Kế hoạch năm 2027.'] },
        {
          h: 'II. Chỉ tiêu',
          table: [
            ['Chỉ tiêu', '2026', 'Mục tiêu 2027'],
            ['Hồ sơ đúng hạn', '96,2%', '≥ 98%'],
            ['Hồ sơ trực tuyến MD 3-4', '72,5%', '≥ 80%'],
            ['SIPAS', '86,4', '≥ 88,5'],
          ],
        },
        { h: 'III. Kiến nghị', p: ['Đề nghị Chủ tịch UBND TP phê duyệt dự thảo kế hoạch; giao Văn phòng theo dõi hằng quý.'] },
      ]);
      const pdf2 = await pdfBuffer(browser, 'BÁO CÁO KẾT QUẢ CCHC QUÝ III/2026', '186/BC-SNV', [
        { h: 'I. Kết quả', p: ['Tiếp nhận 412.685 hồ sơ; đúng hạn 96,2%. Tăng 1,1 điểm % so với quý II.'] },
        {
          h: 'II. Theo lĩnh vực',
          table: [
            ['Lĩnh vực', 'Tiếp nhận', 'Đúng hạn'],
            ['Đăng ký kinh doanh', '48210', '98,8%'],
            ['Xây dựng', '31420', '92,9%'],
            ['Đất đai', '27860', '91,2%'],
          ],
        },
      ]);
      const pdf3 = await pdfBuffer(browser, 'TÀI LIỆU NỘI BỘ - CHỈ SHARE', '88/NB-VP', [
        { h: 'Phạm vi phát hành', p: ['Tài liệu này chỉ phát hành nội bộ cho Chủ trì, Thư ký, Thành viên và Người duyệt TL. Không phát hành rộng.'] },
        { h: 'Nội dung hạn chế', p: ['Phương án cắt giảm 15 TTHC lĩnh vực đầu tư (bản dự thảo nội bộ). Danh sách đơn vị còn vướng mắc quý III.'] },
      ]);
      const docx1 = await docxBuffer([
        'DỰ THẢO KẾ HOẠCH CCHC NĂM 2027',
        'I. Mục tiêu: tỷ lệ đúng hạn ≥ 98%; DVCTT MD3-4 ≥ 80%; SIPAS ≥ 88,5.',
        'II. Nhiệm vụ: chuẩn hóa quy trình; liên thông đất đai-xây dựng-đầu tư; mở rộng thanh toán trực tuyến.',
        'III. Tổ chức thực hiện: Sở Nội vụ chủ trì; các sở ngành báo cáo trước 15/12/2026.',
      ]);
      const xlsx1 = await xlsxBuffer([
        ['Rà soát 15 TTHC lĩnh vực đầu tư', 'Sở Tài chính', '31/12/2026'],
        ['Hoàn thiện quy chế một cửa', 'TTPVHCC', '12/11/2026'],
        ['Nâng cao SIPAS', 'Sở Nội vụ', '31/03/2027'],
        ['Đồng bộ dữ liệu Cổng DVC', 'Sở TT&TT', '30/11/2026'],
      ]);

      const up1 = await upload('01_ToTrinh_CCHC_2027.pdf', pdf1, 'application/pdf');
      console.log('TL1', up1.displayName || up1.url);
      const up2 = await upload('02_BC_Quy3_2026.pdf', pdf2, 'application/pdf');
      const up3 = await upload('03_DuThao_KeHoach_2027.docx', docx1, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      const up4 = await upload('04_TienDo_NhiemVu.xlsx', xlsx1, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      const up5 = await upload('05_TaiLieu_NoiBo_ChiShare.pdf', pdf3, 'application/pdf');
      const up6 = await upload('06_NhomRieng_PhuLuc.pdf', pdf3, 'application/pdf');

      const fileOf = (u, name, isPublic, visitors) => ({
        id: u.id,
        displayName: name,
        url: u.url,
        blobContext: u.blobContext || u.blob || 'MeetingsManagement',
        fileSize: u.fileSize || u.size || 1,
        fileExtension: path.extname(name),
        isPublic,
        status: '1',
        order: docs.length,
        authorId: ids.chu_tri,
        authorName: 'QA-AUTOTEST Chu tri',
        newAttendees: (visitors || []).map((alias) => ({
          ParticipantType: TYPE_OF[alias] || 1,
          ParticipantId: ids[alias],
        })),
      });

      // Người được share TL riêng / nhóm riêng: chu_tri, thu_ky, thanh_vien, nguoi_duyet_tl
      // KHÔNG share: ho_tro, khach_moi, quan_ly, nguoi_uy_quyen, nguoi_chuan_bi_tl, quan_tri, admin_A
      const sharePrivate = ['chu_tri', 'thu_ky', 'thanh_vien', 'nguoi_duyet_tl'];

      // 05 + 06 đều file riêng (isPublic=false + share). API groupFiles.documentTopicFiles
      // thường không giữ file trong nhóm → đặt 06 cùng chủ đề riêng (ACL đã chứng minh qua get-document-topics).
      docs.push(
        fileOf(up1, '01_ToTrinh_CCHC_2027.pdf', true, []),
        fileOf(up2, '02_BC_Quy3_2026.pdf', true, []),
        fileOf(up3, '03_DuThao_KeHoach_2027.docx', true, []),
        fileOf(up4, '04_TienDo_NhiemVu.xlsx', true, []),
        fileOf(up5, '05_TaiLieu_NoiBo_ChiShare.pdf', false, sharePrivate),
        fileOf(up6, '06_NhomRieng_PhuLuc.pdf', false, sharePrivate)
      );

      await api('POST', '/api/meeting-topic-multiple', {
        meetingId: manifest.meetingId,
        createTopics: [
          {
            name: 'Hồ sơ trình Ban chỉ đạo - công khai',
            description: 'Tất cả thành phần phiên đều xem được',
            order: 0,
            autoApprove: true,
            enableSync: true,
            files: docs.filter((f) => f.isPublic),
            groupFiles: [],
            newAttendees: [
              { ParticipantType: 6, ParticipantId: ids.nguoi_duyet_tl },
              { ParticipantType: 1, ParticipantId: ids.nguoi_chuan_bi_tl },
            ],
          },
          {
            name: 'Hồ sơ nội bộ - chỉ share',
            description: 'TL không công khai: chỉ Chủ trì, Thư ký, Thành viên, Người duyệt TL',
            order: 1,
            autoApprove: true,
            enableSync: true,
            files: docs.filter((f) => !f.isPublic),
            groupFiles: [
              {
                clientId: crypto.randomUUID(),
                displayName: 'Nhóm phụ lục mật',
                order: 0,
                isPublic: false,
                syncFromTopic: true,
                status: '1',
                documentTopicFiles: [],
                newAttendees: sharePrivate.map((alias) => ({
                  ParticipantType: TYPE_OF[alias] || 1,
                  ParticipantId: ids[alias],
                })),
              },
            ],
            newAttendees: sharePrivate.map((alias) => ({
              ParticipantType: TYPE_OF[alias] || 1,
              ParticipantId: ids[alias],
            })),
          },
        ],
        updateTopics: [],
        deleteTopics: [],
      });

      manifest.uploads = docs.map((d) => ({ name: d.displayName, isPublic: d.isPublic, share: d.isPublic ? 'ALL' : sharePrivate }));
      manifest.sharePrivate = sharePrivate;
      manifest.noSharePrivate = ALIASES.filter((a) => !sharePrivate.includes(a));
      manifest.topicDone = true;
      save();
      console.log('Đã gắn chủ đề TL công khai + TL riêng');
    }

    const verify = await api('GET', '/api/meeting-config/' + manifest.meetingId);
    const odata = await api('GET', `/odata/Meetings/${manifest.meetingId}?$select=Id,Title,Status`);
    const topics = verify.documentTopics || [];
    const files = topics.flatMap((t) => t.files || []);
    const groups = topics.flatMap((t) => t.groupFiles || []);
    const linked = (verify.meetingAttendees || []).filter((a) => a.topicFileId || a.topicGroupId || a.topicId);

    // Đối chứng ACL qua API phòng (không dùng meeting-config — API đó trả hết file)
    async function aclOf(alias) {
      const s = await L.login(browser, alias);
      const r = await s.api('GET', '/api/meeting-information/' + manifest.meetingId + '/get-document-topics');
      await s.ctx.close();
      const list = r.json?.topics || r.json?.documentTopics || [];
      const names = [];
      for (const t of list) {
        for (const f of t.files || []) names.push(f.displayName);
        for (const g of t.groupFiles || []) {
          names.push('[G]' + (g.displayName || ''));
          for (const f of g.documentTopicFiles || []) names.push(f.displayName);
        }
      }
      return {
        has01: names.some((n) => /01_/.test(n)),
        has05: names.some((n) => /05_/.test(n)),
        has06: names.some((n) => /06_/.test(n)),
        names,
      };
    }
    const aclTv = await aclOf('thanh_vien');
    const aclHt = await aclOf('ho_tro');
    const aclKm = await aclOf('khach_moi');
    const okAcl = aclTv.has01 && aclTv.has05 && aclTv.has06 && aclHt.has01 && !aclHt.has05 && !aclKm.has05;

    manifest.verified = {
      at: new Date().toISOString(),
      statusApi: verify.meetingInformation.status,
      statusOdata: odata.status,
      title: verify.meetingInformation.title,
      from: verify.meetingInformation.from,
      to: verify.meetingInformation.to,
      attendees: (verify.meetingAttendees || []).filter((a) => !a.topicId && !a.topicFileId && !a.topicGroupId).length,
      topics: topics.map((t) => ({
        name: t.name,
        files: (t.files || []).map((f) => ({ name: f.displayName, isPublic: f.isPublic })),
        groups: (t.groupFiles || []).map((g) => ({ name: g.displayName, isPublic: g.isPublic, nFiles: (g.documentTopicFiles || []).length })),
      })),
      fileCount: files.length,
      groupCount: groups.length,
      linkedShareRows: linked.length,
      acl: { thanh_vien: aclTv, ho_tro: aclHt, khach_moi: aclKm, ok: okAcl },
    };
    manifest.url = BASE + '/admin/meetings/scheduler?meetingId=' + manifest.meetingId;
    manifest.started = false;
    save();

    writeGuide(manifest, accounts);
    console.log(
      JSON.stringify(
        {
          ok: okAcl,
          meetingId: manifest.meetingId,
          status: manifest.verified.statusOdata,
          url: manifest.url,
          attendees: manifest.verified.attendees,
          topics: manifest.verified.topics,
          acl: manifest.verified.acl,
          guide: GUIDE,
          note: 'KHONG bat dau phien — de quay tay tu man cho.',
        },
        null,
        2
      )
    );
    if (!okAcl) throw Error('ACL không đạt: thanh_vien phải thấy 05/06; ho_tro/khach_moi không được thấy');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

function writeGuide(manifest, accounts) {
  const by = Object.fromEntries(accounts.map((a) => [a.alias, a]));
  const lines = [];
  lines.push('# Hướng dẫn quay video — luồng một phiên họp (HKG)');
  lines.push('');
  lines.push('Môi trường: `' + BASE + '` · tenant **imeeting**');
  lines.push('Phiên demo: **' + manifest.verified.title + '**');
  lines.push('Trạng thái seed: **Công bố** (chưa bắt đầu) — bạn tự bấm «Bắt đầu phiên họp» khi quay.');
  lines.push('URL: ' + manifest.url);
  lines.push('');
  lines.push('> Mật khẩu nằm trong `account.md` (gitignore). File này chỉ ghi **alias** và tên đăng nhập.');
  lines.push('');
  lines.push('## 1. Giấy mời / thành phần đã gắn');
  lines.push('');
  lines.push('| Alias | Đăng nhập | Vai trong phiên (seed) | Ghi chú thao tác chính |');
  lines.push('|---|---|---|---|');
  lines.push('| `admin_A` | `' + by.admin_A.user + '` | Thành viên + admin hệ | Dựng dữ liệu, sửa form phiên nếu cần |');
  lines.push('| `chu_tri` | `' + by.chu_tri.user + '` | **Chủ trì** | Bắt đầu/kết thúc, điều hành, điểm danh hộ, tài liệu đã duyệt |');
  lines.push('| `thu_ky` | `' + by.thu_ky.user + '` | **Thư ký** | Gần chủ trì: điểm danh, diễn biến, kết luận, tài liệu |');
  lines.push('| `quan_tri` | `' + by.quan_tri.user + '` | Thành viên (role hệ Quản trị phiên họp) | Panel Quản trị: sửa thành phần, tài liệu, phiếu |');
  lines.push('| `nguoi_duyet_tl` | `' + by.nguoi_duyet_tl.user + '` | **Người duyệt tài liệu** (type 6) | Duyệt/từ chối TL chờ duyệt theo chủ đề được gán |');
  lines.push('| `nguoi_chuan_bi_tl` | `' + by.nguoi_chuan_bi_tl.user + '` | Người chuẩn bị TL (gán chủ đề) | Thêm TL → thường **Chờ duyệt** |');
  lines.push('| `ho_tro` | `' + by.ho_tro.user + '` | **Hỗ trợ** | Xem + hỗ trợ kỹ thuật; **không** thêm TL cuộc họp |');
  lines.push('| `thanh_vien` | `' + by.thanh_vien.user + '` | Thành viên | Xác nhận / báo vắng / ủy quyền; biểu quyết; xem TL được share |');
  lines.push('| `khach_moi` | `' + by.khach_moi.user + '` | Thành viên (khách) | Điểm danh cá nhân; **không** thấy TL riêng (không được share) |');
  lines.push('| `quan_ly` | `' + by.quan_ly.user + '` | Thành viên / QL lịch đơn vị | Duyệt phiên (nếu nháp→chờ duyệt); lịch đơn vị |');
  lines.push('| `nguoi_uy_quyen` | `' + by.nguoi_uy_quyen.user + '` | Thành viên (sẵn sàng nhận ủy quyền) | Đồng ý/Từ chối ủy quyền khi `thanh_vien` ủy |');
  lines.push('');
  lines.push('## 2. Tài liệu đã seed — phân quyền');
  lines.push('');
  lines.push('### Chủ đề A — Hồ sơ trình Ban chỉ đạo (công khai)');
  lines.push('- `01_ToTrinh_CCHC_2027.pdf`, `02_BC_Quy3_2026.pdf`, `03_DuThao_KeHoach_2027.docx`, `04_TienDo_NhiemVu.xlsx`');
  lines.push('- **Ai xem:** mọi thành phần trong phiên');
  lines.push('- Chủ đề có gắn `nguoi_duyet_tl` + `nguoi_chuan_bi_tl`');
  lines.push('');
  lines.push('### Chủ đề B — Hồ sơ nội bộ (không công khai)');
  lines.push('- File `05_TaiLieu_NoiBo_ChiShare.pdf`, `06_NhomRieng_PhuLuc.pdf` (`isPublic=false`, đã share)');
  lines.push('- Nhóm «Nhóm phụ lục mật» (placeholder ACL nhóm; file demo nằm ở cấp chủ đề B vì API seed không gắn được file vào nhóm)');
  lines.push('- **Được share xem:** `chu_tri`, `thu_ky`, `thanh_vien`, `nguoi_duyet_tl`');
  lines.push('- **Không share (để đối chứng trên camera):** `ho_tro`, `khach_moi`, `quan_ly`, `nguoi_uy_quyen`, `nguoi_chuan_bi_tl`, `quan_tri`, `admin_A`');
  lines.push('');
  lines.push('Khi quay: 2 cửa sổ panel Tài liệu — `thanh_vien` (thấy A+B gồm 05/06) vs `ho_tro`/`khach_moi` (chỉ thấy A).');
  if (manifest.verified?.acl) {
    lines.push('');
    lines.push('> ACL đã đối chứng API `get-document-topics`: `ok=' + !!manifest.verified.acl.ok + '`.');
  }
  lines.push('');
  lines.push('## 3. Kịch bản quay (một take / nhiều đoạn ghép)');
  lines.push('');
  lines.push('### Đoạn 1 — Giấy mời & phản hồi (trước giờ họp)');
  lines.push('1. Đăng nhập `thanh_vien` → Trang chủ / Lịch họp cá nhân → mở phiên demo.');
  lines.push('2. Màn hình chờ: **Xác nhận tham dự** (hoặc quay nhánh Báo vắng / Ủy quyền cho `nguoi_uy_quyen`).');
  lines.push('3. (Tùy chọn) `nguoi_uy_quyen` đăng nhập → **Đồng ý ủy quyền** → Tham gia.');
  lines.push('4. Lặp nhanh với `ho_tro`, `khach_moi`: xác nhận tham dự.');
  lines.push('');
  lines.push('### Đoạn 2 — Chuẩn bị & duyệt tài liệu');
  lines.push('1. `nguoi_chuan_bi_tl` → vào phiên / thông báo → thêm 1 file PDF nhỏ vào chủ đề công khai → trạng thái **Chờ duyệt**.');
  lines.push('2. `nguoi_duyet_tl` → duyệt file vừa thêm (hoặc từ chối + lý do nếu muốn quay nhánh).');
  lines.push('3. Đối chứng phân quyền: `thanh_vien` thấy TL riêng; `ho_tro`/`khach_moi` không thấy TL riêng.');
  lines.push('');
  lines.push('### Đoạn 3 — Bắt đầu phiên & điều hành');
  lines.push('1. `chu_tri` → Tham gia phiên họp → **Bắt đầu phiên họp** → badge **Đang diễn ra**.');
  lines.push('2. Điểm danh (tự hoặc điểm danh hộ trên panel Thành phần).');
  lines.push('3. Bắt đầu lần lượt nội dung trên chương trình.');
  lines.push('4. `thanh_vien` đăng ký phát biểu → `chu_tri` duyệt / chỉ định.');
  lines.push('5. `thu_ky` ghi diễn biến + kết luận.');
  lines.push('6. `ho_tro` mở yêu cầu hỗ trợ (nếu UI có) — nhấn mạnh không thêm được TL cuộc họp.');
  lines.push('');
  lines.push('### Đoạn 4 — Phiếu biểu quyết (nếu cần trong video)');
  lines.push('1. `chu_tri` / `quan_tri` tạo hoặc chọn phiếu → Chạy phiếu.');
  lines.push('2. `thanh_vien` gửi phiếu; chủ trì công bố kết quả.');
  lines.push('');
  lines.push('### Đoạn 5 — Kết thúc');
  lines.push('1. `chu_tri` **Kết thúc phiên họp** → Đã kết thúc / Hoàn thành.');
  lines.push('2. Nhắc: phiên đã kết thúc không sửa / không khôi phục.');
  lines.push('');
  lines.push('## 4. Checklist đối chứng nhanh trên camera');
  lines.push('');
  lines.push('| Việc | Acc | Kỳ vọng nhìn thấy |');
  lines.push('|---|---|---|');
  lines.push('| Bắt đầu phiên | `chu_tri` | Nút Bắt đầu; sau đó Đang diễn ra |');
  lines.push('| TL công khai | mọi acc trong phiên | Thấy 01–04 |');
  lines.push('| TL riêng | `thanh_vien` | Thấy 05 + nhóm phụ lục |');
  lines.push('| TL riêng | `ho_tro` / `khach_moi` | Không thấy 05 / nhóm mật |');
  lines.push('| Thêm TL chờ duyệt | `nguoi_chuan_bi_tl` | File Chờ duyệt |');
  lines.push('| Duyệt TL | `nguoi_duyet_tl` | Duyệt được file chờ |');
  lines.push('| Hỗ trợ không thêm TL | `ho_tro` | Không có / bị chặn thêm TL phiên |');
  lines.push('');
  lines.push('## 5. Ghi chú kỹ thuật');
  lines.push('');
  lines.push('- Seed: `node projects/HKG/seed-demo-manual.cjs`');
  lines.push('- Sổ ID: `seed-demo-manual.manifest.json`');
  lines.push('- File gốc: `demo-manual-files/`');
  lines.push('- Script **không** gọi StartMeeting — giữ Công bố cho bạn điều khiển nhịp quay.');
  lines.push('- Tiêu đề phiên ≤ 64 ký tự (giới hạn server).');
  lines.push('');

  fs.writeFileSync(GUIDE, lines.join('\n'), 'utf8');
}
