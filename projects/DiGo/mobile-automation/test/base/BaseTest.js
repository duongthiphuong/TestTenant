/**
 * Nền chung cho mọi spec — tương đương `BaseTest` bên Java.
 *
 * Hai việc nó gánh, và không spec nào được tự làm lấy:
 *  1. Đưa app về trạng thái gốc trước mỗi case (bù cho `noReset: true`).
 *  2. Gói `E-01b` + `E-03` vào MỘT lời gọi, để không ai "quên" kiểm vệ sinh rồi báo PASS.
 */
import { APP } from '../../config/device.js';
import { currentFocus } from '../../src/utils/adb.js';
import { thu } from '../../src/utils/evidence.js';

/** Cùng ngưỡng với `KiemVeSinh` — chờ đúng điều kiện mà lát nữa sẽ bị kiểm. */
const NODE_TOI_THIEU = 5;

/** Đếm node trong cây view hiện tại. */
async function soNode() {
  return ((await browser.getPageSource()).match(/<android\./g) || []).length;
}

/**
 * Đưa app về màn gốc. Gọi ở `beforeEach`.
 *
 * `terminateApp` + `activateApp` chứ không chỉ `activateApp`: chỉ activate thì app quay
 * lại đúng màn nó đang dở của case trước — case sau ăn trạng thái case trước, và đó là
 * cách sinh ra một FAIL không tái hiện được. Terminate KHÔNG xoá dữ liệu nên phiên đăng
 * nhập vẫn còn (`noReset: true` giữ nguyên).
 *
 * Chờ bằng ĐIỀU KIỆN, không bằng số giây cố định. `pause(1500)` từng làm cả batch thành
 * INVALIDATED vì Flutter cold-start chậm hơn thế: bắt được cây view mới vẽ 4 node.
 * Số giây đoán mò thì hoặc chậm cả batch, hoặc thỉnh thoảng bắt hụt — cả hai đều tệ.
 */
export async function veManGoc({ timeout = 30000 } = {}) {
  await browser.terminateApp(APP.package);
  await browser.activateApp(APP.package);
  await browser.waitUntil(async () => (await soNode()) >= NODE_TOI_THIEU, {
    timeout,
    interval: 500,
    timeoutMsg:
      `App không vẽ xong màn gốc sau ${timeout}ms (dưới ${NODE_TOI_THIEU} node). ` +
      `Đây là BLOCKED của môi trường, chưa đủ căn cứ gọi là bug sản phẩm.`,
  });
}

/**
 * Chốt một bước: kiểm vệ sinh dữ liệu thu được, rồi thu bằng chứng.
 *
 * Ném lỗi khi dữ liệu bẩn — và đó KHÔNG phải FAIL của sản phẩm, là `INVALIDATED` của
 * phép đo. Thông điệp nói rõ điều đó để người đọc báo cáo không quy oan cho dev.
 */
export async function chotBuoc(nhan) {
  const src = await browser.getPageSource();
  const focus = currentFocus();
  const kq = globalThis.veSinh.kiem(nhan, src, focus, APP.package);

  if (!kq.sach) {
    const files = await thu(browser, `INVALIDATED_${nhan}`, { kemLogcat: true });
    throw new Error(
      `E-01b · DỮ LIỆU BẨN tại "${nhan}" → lượt này là INVALIDATED, KHÔNG phải bug sản phẩm.\n` +
        kq.viPham.map((v) => `   · ${v}`).join('\n') +
        `\n   Bằng chứng: ${files.join(' · ')}`,
    );
  }

  const files = await thu(browser, nhan); // `E-03`: PASS cũng phải có ảnh
  return { ...kq, files };
}
