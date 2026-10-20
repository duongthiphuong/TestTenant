import http from 'k6/http';
import { check } from 'k6';

// ============================================================
// Dọn dẹp tin bài kiểm thử [QA-AUTOTEST] trên qc-test.qchub.vn
// ============================================================

const BASE_URL = __ENV.TARGET_URL || __ENV.BASE_URL || 'https://qc-test.qchub.vn';
const USERNAME = __ENV.QC_USER || 'quantriqc';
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
      maxDuration: '5m',
    },
  },
};

function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

export default function () {
  console.log(`[CLEANUP] Đăng nhập ${BASE_URL}...`);
  const loginPageRes = http.get(`${BASE_URL}/Login?returnurl=%2FAdmin`);
  const loginToken = extractToken(loginPageRes.body);

  const loginRes = http.post(
    `${BASE_URL}/Login?returnurl=%2FAdmin`,
    {
      'LoginForm.UserName': USERNAME,
      'LoginForm.Password': PASSWORD,
      'LoginForm.RememberMe': 'false',
      __RequestVerificationToken: loginToken,
    },
    { redirects: 2 }
  );

  const loginOk = check(loginRes, {
    'Login successful': (r) => !r.url.includes('/Login'),
  });

  if (!loginOk) {
    console.error('[CLEANUP] Đăng nhập thất bại.');
    return;
  }

  let deletedCount = 0;
  const MAX_DELETES = 50;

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

  console.log(`[CLEANUP] Hoàn tất dọn dẹp. Tổng số bài đã xóa: ${deletedCount}`);
}
