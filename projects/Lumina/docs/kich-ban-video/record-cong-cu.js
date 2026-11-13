'use strict';
/**
 * Quay video hướng dẫn Công cụ — 2 demo:
 * 1) Soạn thảo công văn
 * 2) Phân tích dữ liệu & tạo báo cáo
 * Không tải/mở Word — chỉ chỉ Sao chép / Word khi nhắc có thể sao chép hoặc tải.
 * Prerequisite: node tts-thuy-trang.js segments-cong-cu.json
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const {
  loadAdminAccount,
  enableCursorOverlay,
  sleep,
  point,
  warmupStableHome,
  dismissPopups,
  runSyncedSegment,
  waitFileScan,
  waitToolResult,
  loginAdminStorage,
  muxVideoAudio,
} = require('./record-helpers');

const ROOT = path.join(__dirname, '../..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const OUT = path.join(__dirname, 'output');
const DATA = path.join(__dirname, 'data');
const META = JSON.parse(fs.readFileSync(path.join(OUT, 'cong-cu-segments-meta.json'), 'utf8'));
const byId = Object.fromEntries(META.map((m) => [m.id, m]));

const FILE_CV = path.join(DATA, '01-To-trinh-de-nghi-trien-khai-ke-hoach-Q4-2026.docx');
const TXT_CV = fs.readFileSync(path.join(DATA, '01-Noi-dung-yeu-cau-soan-cong-van.txt'), 'utf8').trim();
const FILE_PT = path.join(DATA, '04-Bang-so-lieu-KTXH-xa-Minh-Phu-9T-2026.xlsx');
const TXT_PT = fs.readFileSync(path.join(DATA, '04-Yeu-cau-phan-tich.txt'), 'utf8').trim();

function navCongCu(page) {
  return page.locator('a[href*="/cong-cu"]').filter({ hasText: /Công cụ/i }).first();
}

async function clickChip(page, label) {
  const btn = page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).first();
  await point(page, btn, 120);
  await btn.click({ timeout: 5000 }).catch(async () => {
    await page.getByText(label, { exact: true }).first().click();
  });
  await sleep(180);
}

async function clickInGroup(page, groupLabel, value) {
  const block = page
    .locator('div,section')
    .filter({ hasText: groupLabel })
    .filter({ has: page.getByRole('button', { name: value, exact: true }) })
    .first();
  const btn = block.getByRole('button', { name: value, exact: true });
  if (await btn.count()) {
    await point(page, btn.last(), 120);
    await btn.last().click({ timeout: 5000 });
  } else {
    await clickChip(page, value);
  }
  await sleep(150);
}

async function openTool(page, query, nameRe) {
  await page.goto(`${BASE}/cong-cu`, { waitUntil: 'domcontentloaded' });
  await sleep(500);
  await dismissPopups(page);
  const search = page.getByPlaceholder(/Tìm công cụ/i);
  await point(page, search, 120);
  await search.click();
  await search.fill(query);
  await sleep(500);
  const card = page.getByRole('button', { name: nameRe }).first();
  await point(page, card, 150);
  await card.click();
  await page.waitForURL(/\/cong-cu\//, { timeout: 15000 }).catch(() => {});
  await sleep(450);
  await dismissPopups(page);
}

async function uploadFirst(page, filePath) {
  const uploadWait = page
    .waitForResponse((r) => r.url().includes('/api/v1/documents/upload') && r.status() < 500, { timeout: 120000 })
    .catch(() => null);
  await page.locator('input[type="file"]').first().setInputFiles(filePath);
  await uploadWait;
  await waitFileScan(page);
  await sleep(500);
}

async function uploadDataDropzone(page, filePath) {
  const dz = page.locator('text=/Chưa chọn tệp|Kéo thả|bấm để chọn/i').first();
  await point(page, dz, 200);
  await dz.click({ timeout: 5000 }).catch(() => {});
  await sleep(250);
  await uploadFirst(page, filePath);
}

/** Chỉ chỉ Sao chép / Word — không click tải, không mở file. */
async function pointCopyAndDownload(page) {
  const copy = page.getByRole('button', { name: /Sao chép/i }).first();
  if (await copy.count()) await point(page, copy, 280);
  const word = page.getByRole('button', { name: /^Word$/i }).first();
  if (await word.count()) await point(page, word, 350);
  else await sleep(600);
}

(async () => {
  for (const f of [FILE_CV, FILE_PT]) {
    if (!fs.existsSync(f)) throw new Error('Thiếu file data: ' + f);
  }
  const acc = loadAdminAccount(ROOT);
  const videoDir = path.join(OUT, 'raw-cong-cu');
  fs.mkdirSync(videoDir, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const storage = path.join(OUT, 'lumina-admin-storage.json');
  await loginAdminStorage(browser, BASE, acc, storage);

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
    recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } },
    locale: 'vi-VN',
    storageState: storage,
  });
  const page = await context.newPage();
  await enableCursorOverlay(page);

  const trimStartSec = await warmupStableHome(page, BASE);
  const timings = [];

  timings.push(
    await runSyncedSegment(byId.S00, async () => {
      await point(page, page.getByRole('link', { name: /^Trang chủ$/i }), 120);
      await point(page, page.getByRole('link', { name: /Trợ lý AI/i }), 120);
      await point(page, page.getByRole('link', { name: /Bộ dữ liệu/i }), 120);
      await point(page, navCongCu(page), 200);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S01, async () => {
      await point(page, navCongCu(page), 120);
      await navCongCu(page).click();
      await page.waitForURL(/\/cong-cu/, { timeout: 15000 });
      await sleep(400);
      await dismissPopups(page);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S02, async () => {
      await point(page, page.getByPlaceholder(/Tìm công cụ/i), 200);
      await point(page, page.getByRole('button', { name: /^Tất cả$/i }).first(), 150);
    })
  );

  // Demo 1
  timings.push(
    await runSyncedSegment(byId.S03, async () => {
      await openTool(page, 'soạn thảo công văn', /Soạn thảo công văn/i);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S04, async () => {
      await point(page, page.getByText(/Tài liệu tham chiếu|TÀI LIỆU THAM CHIẾU/i).first(), 150);
      await uploadFirst(page, FILE_CV);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S05, async () => {
      const area = page.locator('textarea').first();
      await point(page, area, 120);
      await area.click();
      await area.fill(TXT_CV);
      await sleep(300);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S06, async () => {
      await clickChip(page, 'Đôn đốc');
      await clickChip(page, 'Trang trọng');
      await clickChip(page, 'Vừa');
    })
  );

  timings.push(
    await runSyncedSegment(byId.S07, async () => {
      const cta = page.getByRole('button', { name: /^Soạn thảo$/i }).last();
      await point(page, cta, 120);
      await cta.click();
      await waitToolResult(page, 180000);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S08, async () => {
      await pointCopyAndDownload(page);
    })
  );

  // Demo 2
  timings.push(
    await runSyncedSegment(byId.S09, async () => {
      await openTool(page, 'phân tích dữ liệu', /Phân tích dữ liệu/i);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S10, async () => {
      await point(page, page.getByText(/^DỮ LIỆU$/i).first(), 150);
      await uploadDataDropzone(page, FILE_PT);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S11, async () => {
      const area = page.locator('textarea').first();
      await point(page, area, 120);
      await area.click();
      await area.fill(TXT_PT);
      await sleep(300);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S12, async () => {
      await page.locator('text=CẤU HÌNH').first().scrollIntoViewIfNeeded().catch(() => {});
      await clickInGroup(page, 'Định dạng kết quả', 'Bảng');
      await clickInGroup(page, 'Mô tả biểu đồ', 'Có');
    })
  );

  timings.push(
    await runSyncedSegment(byId.S13, async () => {
      const cta = page.getByRole('button', { name: /^Phân tích$/i }).last();
      await point(page, cta, 120);
      await cta.click();
      await waitToolResult(page, 180000);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S14, async () => {
      await pointCopyAndDownload(page);
    })
  );

  timings.push(
    await runSyncedSegment(byId.S15, async () => {
      await page.goto(`${BASE}/cong-cu`, { waitUntil: 'domcontentloaded' });
      await sleep(500);
      await dismissPopups(page);
      await point(page, page.getByPlaceholder(/Tìm công cụ/i), 200);
    })
  );

  fs.writeFileSync(path.join(OUT, 'cong-cu-timings.json'), JSON.stringify(timings, null, 2), 'utf8');

  const videoPath = await page.video().path();
  await context.close();
  await browser.close();
  await sleep(1500);

  const raw = path.join(OUT, 'cong-cu-RAW.webm');
  if (videoPath && fs.existsSync(videoPath)) fs.copyFileSync(videoPath, raw);
  else {
    const files = fs.readdirSync(videoDir).filter((f) => f.endsWith('.webm'));
    files.sort((a, b) => fs.statSync(path.join(videoDir, b)).mtimeMs - fs.statSync(path.join(videoDir, a)).mtimeMs);
    fs.copyFileSync(path.join(videoDir, files[0]), raw);
  }

  muxVideoAudio(raw, path.join(OUT, 'cong-cu-loi-thoai-thuy-trang.mp3'), path.join(OUT, 'Huong-dan-Cong-cu.mp4'), {
    trimStartSec,
    segmentsMeta: META,
    timings,
  });
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
