import http from 'k6/http';
import { check } from 'k6';
import { LANGSON_TENANTS, LANGSON_USER } from '../../shared-data/langson-tenants.js';
import { loginSso } from '../../shared-data/sso-login.js';

// ============================================================
// Dọn tin [QA-AUTOTEST] trên từng tenant Lạng Sơn
// ============================================================

const USERNAME = __ENV.QC_USER || LANGSON_USER;
const PASSWORD = __ENV.QC_PASS || '';

if (!USERNAME || !PASSWORD) {
  throw new Error('Thiếu biến môi trường QC_USER / QC_PASS. Chạy: k6 run -e QC_USER=... -e QC_PASS=... cleanup-news.js');
}
const TITLE_FILTER = __ENV.TITLE_FILTER || 'QA-AUTOTEST';

export const options = {
  scenarios: {
    cleanup: {
      executor: 'per-vu-iterations',
      vus: 1,
      iterations: 1,
      maxDuration: '30m',
    },
  },
};

function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

function cleanupTenant(BASE_URL) {
  http.cookieJar().clear(BASE_URL);
  http.cookieJar().clear('https://auth.qchub.vn');
  console.log(`[CLEANUP] Đăng nhập ${BASE_URL}...`);
  if (!loginSso(BASE_URL, USERNAME, PASSWORD)) {
    console.error(`[CLEANUP] Đăng nhập thất bại ${BASE_URL}`);
    return;
  }

  let deletedCount = 0;
  const MAX_DELETES = 300;

  while (deletedCount < MAX_DELETES) {
    const listUrl = `${BASE_URL}/Admin/EducationTrainingPortal/TinTuc?ten=${encodeURIComponent(TITLE_FILTER)}&sort=newest&page=1&pageSize=100`;
    const listRes = http.get(listUrl);
    const token = extractToken(listRes.body);

    if (listRes.status !== 200 || !token) {
      console.error('[CLEANUP] Không tải được danh sách tin bài hoặc thiếu token.');
      break;
    }

    // Tìm tất cả ID bài viết trên trang
    const matches = listRes.body.match(/\/TinTuc\/Edit\/([a-zA-Z0-9]+)/gi) || [];
    const ids = [...new Set(matches.map((m) => m.replace('/TinTuc/Edit/', '')))];

    if (ids.length === 0) {
      console.log(`[CLEANUP] Không còn bài viết nào chứa từ khóa "${TITLE_FILTER}". Đã dọn sạch!`);
      break;
    }

    const targetId = ids[0];
    const delUrl = `${BASE_URL}/Admin/EducationTrainingPortal/TinTuc/Delete/${targetId}`;
    const delRes = http.post(
      delUrl,
      {
        ten: TITLE_FILTER,
        chuyenMuc: '',
        trangThaiBienTap: '',
        sort: 'newest',
        page: '1',
        pageSize: '100',
        hienThi: '',
        __RequestVerificationToken: token,
      },
      { headers: { Referer: listUrl }, redirects: 0 }
    );

    const delOk = check(delRes, {
      'Delete TinTuc -> 302': (r) => r.status === 302 && !(r.headers['Location'] || '').includes('/Error/403'),
    });

    if (delOk) {
      deletedCount++;
      console.log(`[CLEANUP] Đã xóa bài viết ${targetId} thành công (${deletedCount}/${ids.length})`);
    } else {
      console.error(`[CLEANUP] Xóa bài viết ${targetId} thất bại. Status: ${delRes.status}`);
      break;
    }
  }

  console.log(`[CLEANUP] ${BASE_URL}: đã xóa ${deletedCount} bài.`);
}

export default function () {
  for (const base of LANGSON_TENANTS) {
    cleanupTenant(base);
  }
}
