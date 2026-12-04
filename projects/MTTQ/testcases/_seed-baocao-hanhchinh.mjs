/**
 * Seed báo cáo tiêu đề hành chính đẹp trên UAT cho quay HDSD.
 * - Nhiều đơn vị lập gửi → Ban dân chủ MTTQ tỉnh (QA-AT-mttq-tinh) nhận = Chưa đọc
 * - Để tab Báo cáo đến + lọc Trạng thái=Chưa đọc / Mẫu=Tổng hợp có dữ liệu thật
 */
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { Client, parseForm, BASE } = require(path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'automation',
  'lib',
  'client.js',
));

const PASS = {
  'QA-AT-mttq-tinh': process.env.MTTQ_QA_PASS || 'Admin@123',
  'QA-AT-hdnd-tinh': process.env.MTTQ_QA_PASS || 'Admin@123',
  'QA-AT-ubnd-tinh': process.env.MTTQ_QA_PASS || 'Admin@123',
  'QA-AT-mttq-xa-a': process.env.MTTQ_QA_PASS || 'Admin@123',
};

function genUrl(templateCode) {
  const t = String(templateCode || '').toUpperCase();
  if (t === 'TONG_HOP_THONG_KE') return '/api/app/report/generate-thong-ke';
  if (t === 'KET_QUA_TRA_LOI' || t === 'UBND_TRA_LOI_YKKN') return '/api/app/report/generate-ubnd';
  return '/api/app/report/generate-hdnd';
}

function docSymbol(templateCode, senderLabel) {
  if (String(templateCode).toUpperCase() === 'TONG_HOP_THONG_KE') return 'BC-TH';
  if (String(templateCode).toUpperCase() === 'KET_QUA_TRA_LOI') return 'BC-KQ';
  if (/HĐND|HDND/i.test(senderLabel)) return 'BC-HĐND';
  if (/UBND/i.test(senderLabel)) return 'BC-UBND';
  if (/MTTQ/i.test(senderLabel)) return 'BC-MTTQ';
  return 'BC';
}

async function loginClient(user) {
  const c = new Client(user);
  const r = await c.login(user, PASS[user]);
  if (!r.ok) throw new Error(`Login fail ${user}: ${r.reason}`);
  await c.get('/admin/Reports');
  return c;
}

async function ownerFromCreate(c) {
  const page = await c.get('/admin/Reports/Create');
  const html = await page.text();
  const fields = parseForm(html);
  const ou = fields.OwnerOrganizationUnitId;
  const selected = ou?.options?.find((o) => o.selected) || ou?.options?.[0];
  return {
    ownerOrganizationUnitId: selected?.value || ou?.value,
    ownerLabel: selected?.text || '',
    categoryIds: (fields.CategoryIds?.options || []).map((o) => o.value).filter(Boolean),
  };
}

async function findRecipientOuId(adminLikeClient, needleRe) {
  // Recipients list comes from send modal; probe via a throwaway draft's detail isn't free.
  // Instead scan organization units visible on create pages of accounts / report list owners.
  // Fallback: get from MTTQ create page owner id.
  const page = await adminLikeClient.get('/admin/Reports/Create');
  const html = await page.text();
  const fields = parseForm(html);
  const hit = (fields.OwnerOrganizationUnitId?.options || []).find((o) => needleRe.test(o.text));
  return hit ? { id: hit.value, label: hit.text } : null;
}

async function createAndReady(c, {
  title,
  templateCode,
  periodFrom,
  periodTo,
  ownerOrganizationUnitId,
  ownerLabel,
  categoryIds,
  handlingLevels = ['TINH', 'XA'],
}) {
  const body = {
    title,
    periodFrom,
    periodTo,
    ownerOrganizationUnitId,
    filter: {
      handlingLevels,
      categoryIds: categoryIds.slice(0, 8),
      receptionSources: [],
    },
    meta: { documentSymbol: docSymbol(templateCode, ownerLabel) },
  };
  const gen = await c.json('POST', genUrl(templateCode), body);
  if (gen.status >= 400 || !gen.data?.id) {
    return {
      ok: false,
      step: 'generate',
      status: gen.status,
      err: gen.data?.error?.message || gen.text?.slice(0, 200),
      body,
    };
  }
  const id = gen.data.id;

  // Ensure title saved (generate may ignore / trim)
  const save = await c.json('POST', `/api/app/report/${id}/save-draft-content`, { title });
  if (save.status >= 400) {
    return { ok: false, step: 'save-draft', status: save.status, id, err: save.data?.error?.message };
  }

  const ready = await c.json('POST', `/api/app/report/${id}/mark-ready`);
  if (ready.status >= 400) {
    return { ok: false, step: 'mark-ready', status: ready.status, id, err: ready.data?.error?.message };
  }
  return { ok: true, id, title, templateCode, ownerLabel };
}

async function sendTo(c, reportId, recipientOuId, note) {
  const r = await c.json('POST', `/api/app/report/${reportId}/send`, {
    recipients: [{ organizationUnitId: recipientOuId, permission: 'VIEW' }],
    note: note || null,
  });
  return {
    ok: r.status < 300,
    status: r.status,
    err: r.data?.error?.message || (r.status >= 300 ? r.text?.slice(0, 160) : null),
  };
}

async function listIncoming(user) {
  const c = await loginClient(user);
  const q = new URLSearchParams({
    Filter: '',
    Mailbox: 'incoming',
    MaxResultCount: '50',
    SkipCount: '0',
  });
  const r = await c.json('GET', `/api/app/report?${q}`);
  const items = r.data?.items || [];
  await c.logout().catch(() => {});
  return items.map((it) => ({
    title: it.title,
    status: it.status,
    incoming: it.incomingAssignmentStatus || it.assignmentStatus,
    template: it.templateCode || it.templateName,
    owner: it.ownerOrganizationUnitName,
  }));
}

// ——— Seeds ———
// Kỳ gần đây để lọc thời gian khi quay khớp.
const PERIOD = { from: '2026-10-01', to: '2026-12-04' };

const SEEDS = [
  {
    sender: 'QA-AT-hdnd-tinh',
    templateCode: 'TONG_HOP',
    title: 'Báo cáo tổng hợp kết quả tiếp nhận và xử lý ý kiến, kiến nghị của cử tri quý IV năm 2025',
  },
  {
    sender: 'QA-AT-hdnd-tinh',
    templateCode: 'TONG_HOP_THONG_KE',
    title: 'Báo cáo tổng hợp thống kê tình hình giải quyết kiến nghị của Nhân dân 6 tháng cuối năm 2025',
  },
  {
    sender: 'QA-AT-ubnd-tinh',
    templateCode: 'KET_QUA_TRA_LOI',
    title: 'Báo cáo kết quả trả lời kiến nghị cử tri chuyển đến sau kỳ họp HĐND tỉnh',
  },
  {
    sender: 'QA-AT-ubnd-tinh',
    templateCode: 'TONG_HOP',
    title: 'Báo cáo tình hình tiếp công dân và xử lý đơn thư khiếu nại, tố cáo quý I năm 2026',
  },
  {
    sender: 'QA-AT-mttq-xa-a',
    templateCode: 'TONG_HOP',
    title: 'Báo cáo tổng hợp ý kiến Nhân dân về cải cách hành chính trên địa bàn xã',
  },
  {
    sender: 'QA-AT-hdnd-tinh',
    templateCode: 'TONG_HOP',
    title: 'Báo cáo kết quả giám sát việc giải quyết kiến nghị của cử tri thuộc lĩnh vực an sinh xã hội',
  },
];

console.log('BASE', BASE);

// Resolve recipient = Ban dân chủ MTTQ tỉnh
const mttq = await loginClient('QA-AT-mttq-tinh');
const mttqOwner = await ownerFromCreate(mttq);
const recipientOuId = mttqOwner.ownerOrganizationUnitId;
const recipientLabel = mttqOwner.ownerLabel;
console.log('Recipient (MTTQ):', recipientLabel, recipientOuId);
if (!recipientOuId) throw new Error('Không lấy được OU của QA-AT-mttq-tinh');
await mttq.logout().catch(() => {});

const results = [];
for (const seed of SEEDS) {
  console.log(`\n→ [${seed.sender}] ${seed.templateCode}: ${seed.title.slice(0, 70)}…`);
  try {
    const c = await loginClient(seed.sender);
    const owner = await ownerFromCreate(c);
    if (!owner.ownerOrganizationUnitId) throw new Error('missing owner OU');
    console.log('  owner:', owner.ownerLabel);

    const created = await createAndReady(c, {
      title: seed.title,
      templateCode: seed.templateCode,
      periodFrom: PERIOD.from,
      periodTo: PERIOD.to,
      ownerOrganizationUnitId: owner.ownerOrganizationUnitId,
      ownerLabel: owner.ownerLabel,
      categoryIds: owner.categoryIds,
    });
    if (!created.ok) {
      console.log('  FAIL create', created);
      results.push({ ...seed, ok: false, ...created });
      await c.logout().catch(() => {});
      continue;
    }
    console.log('  created', created.id);

    const sent = await sendTo(
      c,
      created.id,
      recipientOuId,
      'Kính gửi Ban dân chủ MTTQ tỉnh — phục vụ tổng hợp theo dõi ý kiến Nhân dân.',
    );
    console.log('  send', sent.ok ? 'OK' : `FAIL ${sent.status} ${sent.err}`);
    results.push({
      ...seed,
      ok: sent.ok,
      id: created.id,
      ownerLabel: owner.ownerLabel,
      send: sent,
    });
    await c.logout().catch(() => {});
  } catch (e) {
    console.log('  ERR', e.message || e);
    results.push({ ...seed, ok: false, err: String(e.message || e) });
  }
}

console.log('\n=== Incoming của QA-AT-mttq-tinh ===');
const incoming = await listIncoming('QA-AT-mttq-tinh');
for (const it of incoming) {
  console.log(`  [${it.incoming || it.status}] ${it.template || ''} | ${it.owner || ''} | ${it.title}`);
}

console.log('\n=== TÓM TẮT SEED ===');
console.log(`OK ${results.filter((r) => r.ok).length}/${results.length}`);
for (const r of results) {
  console.log(`- ${r.ok ? 'OK' : 'FAIL'} ${r.templateCode} ← ${r.sender}: ${(r.title || '').slice(0, 70)}`);
  if (!r.ok) console.log('   ', r.step || '', r.err || r.send?.err || '');
}
