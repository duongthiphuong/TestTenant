import http from 'k6/http';

const BASE_URL = 'https://qc-test.qchub.vn';
const USERNAME = __ENV.QC_USER || 'quantriqc';
const PASSWORD = __ENV.QC_PASS;

export const options = {
  scenarios: {
    find_menu: {
      executor: 'per-vu-iterations',
      vus: 1,
      iterations: 1,
    },
  },
};

function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

export default function () {
  const loginUrl = `${BASE_URL}/Login?returnurl=%2FAdmin`;
  const getLoginRes = http.get(loginUrl);
  const token = extractToken(getLoginRes.body);

  http.post(
    loginUrl,
    {
      'LoginForm.UserName': USERNAME,
      'LoginForm.Password': PASSWORD,
      'LoginForm.RememberMe': 'false',
      __RequestVerificationToken: token,
    },
    { redirects: 2 }
  );

  const adminRes = http.get(`${BASE_URL}/Admin`);
  const html = adminRes.body;

  // Find all <a> tags inside <aside> or throughout the document
  const linkMatches = html.match(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi) || [];
  console.log('Total <a> tags found in /Admin:', linkMatches.length);

  linkMatches.forEach(tag => {
    const text = tag.replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ');
    const hrefMatch = tag.match(/href="([^"]+)"/i);
    const href = hrefMatch ? hrefMatch[1] : '';
    if (
      text.toLowerCase().includes('giao diện') ||
      text.toLowerCase().includes('cấu hình') ||
      text.toLowerCase().includes('trang') ||
      text.toLowerCase().includes('theme') ||
      href.toLowerCase().includes('layout') ||
      href.toLowerCase().includes('settings') ||
      href.toLowerCase().includes('theme')
    ) {
      console.log(`[MENU] "${text}" -> href: ${href}`);
    }
  });
}
