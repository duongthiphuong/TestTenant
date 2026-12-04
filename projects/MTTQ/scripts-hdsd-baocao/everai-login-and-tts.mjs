/**
 * Đăng nhập EverAI (qctechdev) → lấy API key nếu có → render TTS Thùy Trang.
 * Fallback: render qua web UI khi đã login (không bị 429 guest).
 */
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const THOAI = path.join(ROOT, 'thoai');
const AUDIO = path.join(ROOT, 'audio');
fs.mkdirSync(THOAI, { recursive: true });
fs.mkdirSync(AUDIO, { recursive: true });

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const EMAIL = process.env.EVERAI_EMAIL;
const PASS = process.env.EVERAI_PASSWORD;
if (!EMAIL || !PASS) {
  console.error('Missing EVERAI_EMAIL / EVERAI_PASSWORD');
  process.exit(1);
}

const SEGMENTS = [
  ['00-intro', `Xin chào. Video này hướng dẫn chức năng Báo cáo trên hệ thống Lắng nghe dân nói.
Bạn sẽ biết cách mở hộp thư, lọc và xem báo cáo, lập báo cáo theo hai cách, gửi báo cáo, rồi xem và tải tệp trên trang chi tiết.`],
  ['01-mo-hop-thu', `Sau khi đăng nhập trang quản trị dành cho cán bộ…
…nhìn cột menu bên trái và chọn Báo cáo.
Màn hình mặc định mở tab Báo cáo đến — đây là các báo cáo đơn vị khác gửi tới đơn vị của bạn.
Bạn chỉ nhìn thấy báo cáo thuộc đơn vị mình hoặc được gửi tới đơn vị mình.`],
  ['02-bon-tab', `Chức năng báo cáo có bốn tab.
Báo cáo đến: báo cáo đơn vị khác gửi tới. Trạng thái phía nhận gồm Chưa đọc, Chờ xử lý, Đã đọc, Đã hoàn thành. Dòng chưa đọc có dấu chấm; tab có thể hiện số chưa đọc.
Tự lập báo cáo: mở thẳng form tạo mới — không phải danh sách. Tab này chỉ hiện nếu tài khoản được phép lập báo cáo.
Báo cáo đi: danh sách báo cáo đơn vị bạn đã gửi đi.
Tra cứu báo cáo: tìm rộng hơn trong phạm vi được phép xem — tại đây có thể thấy các trạng thái như nháp, sẵn sàng gửi, đã gửi.
Tiếp theo, chúng ta thử bộ lọc trên danh sách báo cáo đến.`],
  ['03a-bo-loc', `Để tìm nhanh, dùng vùng Lọc phía trên danh sách.
Trước hết, mở ô Trạng thái và chọn Chưa đọc.
Tiếp theo, mở ô Mẫu báo cáo và chọn một mẫu — ví dụ Tổng hợp.
Mở ô Đơn vị lập và chọn một đơn vị trong danh sách.
Chọn khoảng thời gian: đặt Từ ngày và Đến ngày trong kỳ cần xem.
Ở bước này có thể để trống từ khóa.`],
  ['03b-bo-loc', `Chỉ tích Hiển thị báo cáo đã xóa hoặc thu hồi khi thật sự cần xem các bản đó. Ở đây ta không tích.
Bấm Lọc để áp dụng điều kiện.
Sau khi lọc, nhìn danh sách: các dòng hiện ra phải đúng trạng thái Chưa đọc, đúng mẫu và đơn vị lập vừa chọn, nằm trong khoảng thời gian đã chọn. Như vậy bộ lọc đang hoạt động đúng.
Muốn về danh sách mặc định, bấm Xóa bộ lọc.
Ở cột thao tác, bấm Xem trên một dòng để mở trang Chi tiết báo cáo.
Tại đây bạn đọc tiêu đề, mẫu, kỳ, trạng thái, tệp đính kèm và nội dung. Các nút thao tác — nếu có quyền — nằm phía trên bên phải.`],
  ['04a-sinh', `Có hai cách lập báo cáo. Cách một: Sinh từ hệ thống — hệ thống lấy dữ liệu hồ sơ và tạo nội dung giúp bạn.
Giữ chế độ Sinh từ hệ thống.
Nhập tiêu đề — đây là ô bắt buộc.
Chọn Đơn vị báo cáo.
Chọn Mẫu báo cáo, ví dụ Tổng hợp.
Chọn khoảng thời gian: Từ ngày không được sau Đến ngày.`],
  ['04b-sinh', `Thu hẹp hồ sơ: mở Cấp xử lý và chọn một giá trị.
Mở Lĩnh vực và chọn một lĩnh vực.
Bấm Tạo dự thảo từ dữ liệu hồ sơ.
Hệ thống đã tạo nội dung từ các hồ sơ khớp điều kiện và hiện vùng xem trước.
Có thể mở Xem phụ lục chi tiết để xem danh sách hồ sơ trong báo cáo.
Khi xong, bấm Lưu nháp nếu chưa gửi — hoặc Hoàn tất khi sẵn sàng gửi. Ở đây ta bấm Hoàn tất để chuẩn bị gửi.`],
  ['05-upload', `Cách hai: Upload báo cáo từ thiết bị — dùng khi bạn đã soạn sẵn file Word, Excel hoặc PDF. Mẫu sẽ lưu là Thủ công.
Form đổi sang vùng tải tệp.
Nhập tiêu đề bắt buộc.
Chọn đơn vị và kỳ báo cáo.
Chọn ít nhất một tệp Word, Excel hoặc PDF. Lưu ý: tối đa mười tệp, mỗi tệp không quá mười megabyte.
Bắt buộc có tệp đính kèm trước khi gửi. Báo cáo thủ công thường không có nội dung Word sinh sẵn — thao tác chính là xem và tải tệp đính kèm.
Bấm Hoàn tất để lưu bản sẵn sàng gửi.`],
  ['06-gui', `Mở Chi tiết báo cáo do đơn vị bạn vừa lập — bản chưa gửi tìm ở Tra cứu hoặc mở ngay sau khi lưu; sau khi gửi mới nằm ở Báo cáo đi.
Bấm Gửi báo cáo.
Trong hộp thoại, chọn một hoặc nhiều đơn vị nhận — không gửi cho chính đơn vị đang lập.
Ghi chú gửi nếu cần, rồi xác nhận.
Báo cáo xuất hiện ở tab Báo cáo đi phía đơn vị lập; bên nhận sẽ thấy ở Báo cáo đến.`],
  ['07-xem-tep', `Mở lại Chi tiết báo cáo để xem tệp.
Kéo xuống mục Tệp đính kèm.
Nếu có tệp, bấm Xem hoặc Tải xuống để lưu về máy.
Với báo cáo tạo từ hệ thống, trang chi tiết có thể hiện vùng xem nội dung Word và nút Tải xuống.
Quy tắc tệp: Word, Excel hoặc PDF; tối đa mười tệp; mỗi tệp không quá mười megabyte.`],
  ['08-outro', `Tóm lại: mở Báo cáo từ menu trái; dùng bốn tab để nhận, lập, theo dõi và tra cứu.
Lọc bằng cách chọn đủ điều kiện rồi bấm Lọc và kiểm tra kết quả. Lập bằng sinh từ hệ thống hoặc upload file; gửi cho đơn vị nhận; rồi xem và tải tệp trên chi tiết.
Nếu không thấy tab Tự lập hoặc nút Gửi — tài khoản chưa được cấp quyền, hãy liên hệ quản trị hệ thống. Cảm ơn bạn đã theo dõi.`],
];

for (const [id, text] of SEGMENTS) {
  fs.writeFileSync(path.join(THOAI, `${id}.txt`), text.trim() + '\n', 'utf8');
}

function reqJson(method, urlPath, body, apiKey) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = https.request(
      {
        hostname: 'www.everai.vn',
        path: urlPath,
        method,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, json: JSON.parse(raw), raw });
          } catch {
            resolve({ statusCode: res.statusCode, json: null, raw });
          }
        });
      },
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function download(url, outPath, cookies = '') {
  const browserFetch = async () => {
    // use playwright page context later if needed
  };
  void browserFetch;
  const res = await fetch(url, { headers: cookies ? { Cookie: cookies } : {} });
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();
page.setDefaultTimeout(60_000);

console.log('Login EverAI as', EMAIL);
await page.goto('https://www.everai.vn/login', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
// fill login
const emailInput = page.locator('input[type=email], input[name*=email i], #email').first();
const passInput = page.locator('input[type=password]').first();
await emailInput.fill(EMAIL);
await passInput.fill(PASS);
await page.getByRole('button', { name: /đăng nhập/i }).first().click();
await page.waitForTimeout(4000);
console.log('after login url', page.url());
await page.screenshot({ path: path.join(ROOT, 'everai-after-login.png') });

// Try find API key page
let apiKey = process.env.EVERAI_API_KEY || '';
for (const url of ['https://www.everai.vn/api', 'https://www.everai.vn/account/api', 'https://www.everai.vn/dashboard', 'https://www.everai.vn/settings']) {
  await page.goto(url, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(1500);
  const body = await page.locator('body').innerText().catch(() => '');
  console.log('probe', url, '→', page.url(), body.slice(0, 120).replace(/\s+/g, ' '));
  // look for key-looking string
  const keyMatch = body.match(/\b[A-Za-z0-9]{20,}\b/);
  const copyBtns = await page.locator('button, a').filter({ hasText: /API|key|sao chép|copy/i }).count();
  console.log('  copyish', copyBtns, 'keyish', !!keyMatch);
}

// Credit / profile
await page.goto('https://www.everai.vn/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
const top = (await page.locator('body').innerText()).slice(0, 800);
console.log('HOME_SNIP', top.replace(/\s+/g, ' ').slice(0, 400));

// If still have old key, test which account/credit
async function tryApiKey(key, label) {
  const r = await reqJson(
    'POST',
    '/api/v1/tts',
    {
      response_type: 'indirect',
      callback_url: 'https://example.com/cb',
      input_text: 'Xin chào, kiểm tra tài khoản EverAI.',
      voice_code: 'vi_female_thuytrang_mb',
      audio_type: 'mp3',
      bitrate: 128,
      speed_rate: 1.0,
      pitch_rate: 1.0,
    },
    key,
  );
  console.log(`API ${label}:`, r.json?.status, r.json?.error_code || r.json?.error_message || r.json?.result?.request_id);
  return r;
}

if (apiKey) await tryApiKey(apiKey, 'current-.env-key');
if (process.env.EVERAI_API_KEY_OLD) await tryApiKey(process.env.EVERAI_API_KEY_OLD, 'old-key');

// Web UI TTS while logged in
async function renderWeb(id, text) {
  const out = path.join(AUDIO, `${id}.mp3`);
  if (fs.existsSync(out) && fs.statSync(out).size > 2000) {
    console.log('skip', id);
    return out;
  }
  console.log('\n=== web TTS', id, text.length, 'chars ===');
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await page.getByText('Thùy Trang', { exact: true }).first().click({ force: true });
  await page.waitForTimeout(500);
  await page.locator('textarea').first().fill(text);
  await page.waitForTimeout(400);

  const respPromise = page
    .waitForResponse((r) => /create-request|tts|media\/audio|\.mp3/i.test(r.url()) && r.status() < 500, {
      timeout: 120_000,
    })
    .catch(() => null);

  await page.locator('#playButton').click({ force: true });
  const resp = await respPromise;
  if (resp) {
    const u = resp.url();
    let body = '';
    try {
      body = await resp.text();
    } catch {}
    console.log('RESP', resp.status(), u.slice(0, 100), body.slice(0, 200));
    if (body.includes('error') || body.includes('"status": 0')) {
      throw new Error(`TTS blocked: ${body.slice(0, 300)}`);
    }
  }

  let audioUrl = null;
  for (let i = 0; i < 45; i++) {
    await page.waitForTimeout(2000);
    audioUrl = await page.evaluate(() => {
      const a = document.querySelector('audio');
      const src = a?.src || a?.currentSrc || null;
      if (!src || /\/text-to-speech\/?$/.test(src)) return null;
      return src;
    });
    if (audioUrl) break;
    if (i % 5 === 0) console.log('waiting audio…', i);
  }
  if (!audioUrl) {
    await page.screenshot({ path: path.join(ROOT, `fail-${id}.png`) });
    throw new Error(`no audio ${id}`);
  }
  console.log('audio', audioUrl.slice(0, 120));
  const buf = await page.evaluate(async (url) => {
    const r = await fetch(url);
    const ab = await r.arrayBuffer();
    return Array.from(new Uint8Array(ab));
  }, audioUrl);
  fs.writeFileSync(out, Buffer.from(buf));
  console.log('saved', out, fs.statSync(out).size);
  return out;
}

// Detect logged-in: no "Đăng nhập" prominent / has logout
const loggedIn = !/\/login/i.test(page.url()) && !(await page.getByRole('button', { name: /^Đăng nhập$/i }).count()) ||
  (await page.getByText(/đăng xuất|tài khoản|credit|số dư/i).count()) > 0;
console.log('loggedIn heuristic', loggedIn, 'url', page.url());

try {
  await renderWeb(SEGMENTS[0][0], SEGMENTS[0][1]);
  console.log('FIRST_OK — continue all');
  for (const [id, text] of SEGMENTS.slice(1)) {
    await renderWeb(id, text);
  }
  console.log('ALL_TTS_OK');
} catch (e) {
  console.error('TTS_FAIL', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
