/**
 * `E-03` — PASS phải có bằng chứng.
 *
 * Không artifact phù hợp thì ghi `BLOCKED`, KHÔNG ghi PASS. Kho này chạy Playwright là
 * chính nên `evidence` mặc định là trace Playwright — mobile không có thứ đó, nên bộ
 * thay thế ở đây là: **ảnh chụp + cây view XML + logcat**.
 *
 * Cây view XML quan trọng ngang ảnh: ảnh chứng minh "nhìn thấy", XML chứng minh
 * "phần tử đó thật sự tồn tại với nhãn đó" — thứ ảnh không chứng minh được.
 */
import fs from 'node:fs';
import path from 'node:path';
import { RESULTS_DIR } from '../../config/device.js';
import { clearLogcat, dumpLogcat } from './adb.js';

/**
 * WDIO chạy spec ở TIẾN TRÌNH RIÊNG, nên biến module của launcher không sang được worker.
 * Không truyền qua env thì `onPrepare` ghi dấu vân tay vào một thư mục còn worker ghi
 * bằng chứng vào thư mục khác — báo cáo mất luôn khả năng truy vết (`X-01`).
 */
const ENV_KEY = 'QA_RUN_DIR';

export function moLuotChay(runId = new Date().toISOString().replace(/[:.]/g, '-')) {
  const dir = process.env[ENV_KEY] || path.join(RESULTS_DIR, runId);
  fs.mkdirSync(path.join(dir, 'evidence'), { recursive: true });
  process.env[ENV_KEY] = dir; // worker fork sau đó sẽ thừa hưởng
  try {
    clearLogcat();
  } catch {
    /* logcat trống không phải lý do chặn batch */
  }
  return dir;
}

export const luotHienTai = () => process.env[ENV_KEY] || moLuotChay();

const antoan = (s) => s.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 80);

/** Thu bằng chứng cho một bước. Trả về đường dẫn tương đối để nhét thẳng vào báo cáo. */
export async function thu(driver, nhan, { kemLogcat = false } = {}) {
  const goc = luotHienTai();
  const dir = path.join(goc, 'evidence');
  fs.mkdirSync(dir, { recursive: true });
  const ten = `${Date.now()}_${antoan(nhan)}`;
  const ra = [];

  const anh = path.join(dir, `${ten}.png`);
  fs.writeFileSync(anh, Buffer.from(await driver.takeScreenshot(), 'base64'));
  ra.push(anh);

  const xml = path.join(dir, `${ten}.xml`);
  fs.writeFileSync(xml, await driver.getPageSource(), 'utf8');
  ra.push(xml);

  if (kemLogcat) {
    const log = path.join(dir, `${ten}.logcat.txt`);
    try {
      fs.writeFileSync(log, dumpLogcat(), 'utf8');
      ra.push(log);
    } catch {
      /* bỏ qua */
    }
  }
  return ra.map((p) => path.relative(goc, p));
}

export function ghiBaoCao(tenFile, noiDung) {
  const p = path.join(luotHienTai(), tenFile);
  fs.writeFileSync(p, noiDung, 'utf8');
  return p;
}
