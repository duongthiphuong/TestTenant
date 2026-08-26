/**
 * Cấu hình máy đích. Một chỗ duy nhất — đổi máy thì sửa ở đây, không sửa rải rác.
 *
 * Vì sao không set biến môi trường toàn cục: `E-02` đòi mỗi lượt chạy phải chứng minh
 * được nó bắn vào đúng hệ nào. Biến toàn cục nằm ngoài repo thì người sau clone về
 * chạy ra kết quả khác mà không biết vì sao. Ở đây thì nó nằm trong git.
 */
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * MuMu ship sẵn adb (36.0.0). TUYỆT ĐỐI không cài thêm Google platform-tools bản khác:
 * hai adb server khác version sẽ liên tục kill nhau ("adb server version doesn't match")
 * và device rớt giữa batch.
 *
 * `.mumu-sdk/platform-tools` là directory junction trỏ về nx_main của MuMu — cùng một
 * binary, không phải bản sao, nên không bao giờ lệch version.
 *
 * Tạo lại junction (không cần quyền admin):
 *   mklink /J "%USERPROFILE%\.mumu-sdk\platform-tools" "C:\Program Files\Netease\MuMuPlayer\nx_main"
 */
export const ANDROID_HOME =
  process.env.ANDROID_HOME || path.join(os.homedir(), '.mumu-sdk');
export const ADB = path.join(ANDROID_HOME, 'platform-tools', 'adb.exe');

/**
 * MuMu phơi CÙNG MỘT máy ảo qua nhiều transport: `emulator-5554`, `127.0.0.1:16384`,
 * `127.0.0.1:7555`. `adb devices` trả 3 dòng nhưng chỉ có 1 máy.
 *
 * Không pin udid thì Appium hoặc báo "more than one device", hoặc — tệ hơn — bám vào
 * transport đang `offline` rồi fail hàng loạt không rõ lý do. Pin cứng ở đây.
 *
 * Lấy cổng đúng: MuMuManager.exe info -v all  →  trường `adb_port`.
 */
export const UDID = process.env.MOBILE_UDID || '127.0.0.1:16384';

/** App under test. Giá trị lấy bằng `cmd package resolve-activity`, KHÔNG đoán (`K-01`). */
export const APP = {
  package: 'com.digitalgov.mobile',
  activity: 'com.digitalgov.mobile.MainActivity',
};

/** Nơi đổ kết quả — theo quy ước kho: kết quả sống trong projects/<Dự án>/ */
export const RESULTS_DIR = path.join(ROOT, '..', 'projects', 'DiGo', 'results', 'mobile');

export const APPIUM = {
  host: '127.0.0.1',
  port: Number(process.env.APPIUM_PORT || 4723),
};

export { ROOT };
