import http from 'k6/http';
import { check } from 'k6';

function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

function extractInputValue(html, name) {
  if (!html) return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`name="${escaped}"[^>]*?value="([^"]*)"`);
  const m = html.match(re);
  return m ? m[1].replace(/&amp;/g, '&') : null;
}

function extractFormAction(html) {
  if (!html) return null;
  const m = html.match(/<form[^>]*action="([^"]*)"/);
  return m ? m[1].replace(/&amp;/g, '&') : null;
}

function resolveAction(action, pageUrl) {
  if (!action) return pageUrl;
  if (/^https?:\/\//i.test(action)) return action;
  const origin = String(pageUrl || '').match(/^https?:\/\/[^/]+/);
  if (action.startsWith('/') && origin) return origin[0] + action;
  return action;
}

// Tenant trường không có form /Login. Vào quản trị đi /Portal/Sso/SignIn
// rồi tới auth.qchub.vn. k6 không chạy JavaScript tự gửi form, nên bước
// cuối phải tự POST code và id_token về /signin-oidc.
export function loginSso(baseUrl, username, password) {
  const start = http.get(`${baseUrl}/Portal/Sso/SignIn?ReturnUrl=%2FAdmin`, {
    tags: { name: 'SsoSignIn' },
    timeout: '30s',
  });

  const onIdp = start.url.includes('auth.qchub.vn') && start.body && start.body.includes('LoginInput.Password');
  if (!onIdp) {
    console.error(`[VU ${__VU}] SSO không tới trang đăng nhập. Trạng thái ${start.status}, URL ${start.url}`);
    return false;
  }

  const token = extractToken(start.body);
  const returnUrl = extractInputValue(start.body, 'ReturnUrl');
  const returnUrlHash = extractInputValue(start.body, 'ReturnUrlHash') || '';
  const selectedTenant = extractInputValue(start.body, 'SelectedTenant');
  const prefix = extractInputValue(start.body, 'prefix') || '';
  if (!token || !returnUrl || !selectedTenant) {
    console.error(`[VU ${__VU}] Không đọc được form đăng nhập SSO`);
    return false;
  }

  const afterLogin = http.post(
    resolveAction(extractFormAction(start.body), start.url),
    {
      ReturnUrl: returnUrl,
      ReturnUrlHash: returnUrlHash,
      SelectedTenant: selectedTenant,
      prefix,
      'LoginInput.UserNameOrEmailAddress': username,
      'LoginInput.Password': password,
      'LoginInput.RememberMe': 'false',
      Action: 'Login',
      __RequestVerificationToken: token,
    },
    { tags: { name: 'IdpLogin' }, timeout: '30s' }
  );

  const formAction = resolveAction(extractFormAction(afterLogin.body), afterLogin.url);
  const code = extractInputValue(afterLogin.body, 'code');
  const idToken = extractInputValue(afterLogin.body, 'id_token');
  const state = extractInputValue(afterLogin.body, 'state');
  const iss = extractInputValue(afterLogin.body, 'iss');
  if (!formAction || !code || !idToken) {
    console.error(`[VU ${__VU}] Đăng nhập SSO thất bại. Trạng thái ${afterLogin.status}, URL ${afterLogin.url}`);
    return false;
  }

  http.post(
    formAction,
    { code, id_token: idToken, state, iss, culture: 'vi', 'ui-culture': 'vi' },
    { tags: { name: 'SigninOidcCallback' }, timeout: '30s' }
  );

  const admin = http.get(`${baseUrl}/Admin`, {
    redirects: 0,
    tags: { name: 'GetAdmin' },
    timeout: '30s',
  });
  const location = admin.headers.Location || admin.headers.location || '';
  const ok = check(admin, {
    'Đăng nhập SSO xong, vào được Admin': (r) =>
      r.status === 200 || (r.status === 302 && !/Sso\/SignIn|Account\/Login/i.test(location)),
  });
  if (!ok) {
    console.error(`[VU ${__VU}] Sau SSO vẫn chưa vào Admin. Trạng thái ${admin.status}, chuyển tới ${location}`);
  }
  return ok;
}
