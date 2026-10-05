'use strict';
// HTTP client tối thiểu cho MTTQ Cao Bằng — cookie jar + antiforgery + parse form.
// Không dùng browser: toàn bộ case phân quyền chỉ cần HTTP, chạy nhanh hơn agent vài chục lần.
//
// Vì sao tự viết cookie jar thay vì dùng thư viện: đăng nhập ABP trả về chuỗi 3–4 redirect
// và Set-Cookie nằm rải ở các hop giữa; `fetch` với redirect:'follow' nuốt mất chúng.
// Phải đi từng hop bằng redirect:'manual' mới giữ đủ cookie phiên.

const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');

class Client {
  constructor(label = '') {
    this.jar = new Map();
    this.label = label;
  }

  /**
   * Cookie phải được lưu theo CẶP (name, path) — không phải chỉ theo name.
   *
   * Vì sao quan trọng: `GET /admin/Petitions/CreateManual` trả về đồng thời
   *   Set-Cookie: .AspNetCore.Antiforgery.xxx=; expires=1970...; path=/admin
   *   Set-Cookie: XSRF-TOKEN=<giá trị mới>
   * Lệnh xoá kia chỉ áp cho cookie đặt ở `path=/admin`, KHÔNG đụng tới cookie cùng tên
   * đặt ở `path=/` (được cấp lúc GET trang đăng nhập). Bản đầu của jar này bỏ qua path
   * nên xoá nhầm cookie antiforgery gốc → mọi POST form sau đó bị 400
   * (302 → /admin/Error?httpStatusCode=400). Mất khá lâu mới lần ra.
   */
  cookieHeader(reqPath = '/') {
    const seen = new Map(); // name → value; path dài hơn (cụ thể hơn) thắng
    const entries = [...this.jar.entries()].sort((a, b) => a[0].path.length - b[0].path.length);
    for (const [key, value] of entries) {
      if (!pathMatches(reqPath, key.path)) continue;
      seen.set(key.name, value);
    }
    return [...seen.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }

  absorb(res) {
    const raw = res.headers.getSetCookie?.() ?? [];
    for (const line of raw) {
      const parts = line.split(';');
      const pair = parts[0];
      const i = pair.indexOf('=');
      if (i < 0) continue;
      const name = pair.slice(0, i).trim();
      const value = pair.slice(i + 1).trim();
      const pathAttr = parts.slice(1).find((p) => /^\s*path=/i.test(p));
      const cookiePath = pathAttr ? pathAttr.split('=')[1].trim() : '/';

      const key = this._key(name, cookiePath);
      if (!value) this.jar.delete(key);
      else this.jar.set(key, value);
    }
  }

  /** Trả về key đã tồn tại trong jar (giữ tham chiếu) hoặc tạo mới — Map so sánh theo tham chiếu. */
  _key(name, path) {
    for (const k of this.jar.keys()) if (k.name === name && k.path === path) return k;
    return { name, path };
  }

  /** Lấy giá trị cookie theo tên, ưu tiên path cụ thể nhất. */
  cookie(name) {
    let best = null;
    for (const [k, v] of this.jar.entries()) {
      if (k.name !== name) continue;
      if (!best || k.path.length > best.path.length) best = { path: k.path, value: v };
    }
    return best ? best.value : undefined;
  }

  /** Đi từng hop redirect để không mất Set-Cookie ở các hop giữa. */
  async request(path, opts = {}) {
    let url = path.startsWith('http') ? path : BASE + path;
    let res;
    for (let hop = 0; hop < 10; hop++) {
      const headers = { ...(opts.headers || {}) };
      const cookie = this.cookieHeader(new URL(url).pathname);
      if (cookie) headers.Cookie = cookie;
      res = await fetch(url, { ...opts, headers, redirect: 'manual' });
      this.absorb(res);
      if (res.status < 300 || res.status >= 400) break;
      const loc = res.headers.get('location');
      if (!loc) break;
      url = new URL(loc, url).toString();
      // Sau redirect luôn là GET, không mang lại body của POST
      opts = { method: 'GET', headers: opts.headers };
    }
    res.finalUrl = url;
    return res;
  }

  async get(path, headers) {
    return this.request(path, { method: 'GET', headers });
  }

  async postForm(path, fields, headers = {}) {
    const body = new URLSearchParams(fields).toString();
    return this.request(path, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
  }

  /**
   * Gửi multipart/form-data. BẮT BUỘC dùng cho form khai báo enctype="multipart/form-data"
   * (vd /admin/Petitions/CreateManual) — gửi urlencoded vào form multipart thì ASP.NET Core
   * không đọc được antiforgery token và trả 400 kèm redirect /admin/Error?httpStatusCode=400.
   * Không tự đặt Content-Type: fetch phải tự sinh boundary.
   */
  async postMultipart(path, fields, headers = {}) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) fd.append(k, v ?? '');
    return this.request(path, { method: 'POST', headers, body: fd });
  }

  async json(method, path, payload) {
    const res = await this.request(path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        RequestVerificationToken: decodeURIComponent(this.cookie('XSRF-TOKEN') || ''),
      },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      /* không phải JSON — giữ null, caller tự xử lý theo status */
    }
    return { status: res.status, data, text, finalUrl: res.finalUrl };
  }

  /**
   * Đăng nhập. Trả về true/false — KHÔNG throw, để runner ghi FAIL cho đúng tài khoản
   * rồi chạy tiếp các tài khoản khác (nguyên tắc "case fail không dừng batch").
   */
  async login(user, pass) {
    this.jar.clear();
    const page = await this.get('/admin/Account/Login');
    const html = await page.text();
    const token = extractToken(html);
    if (!token) return { ok: false, reason: 'không lấy được antiforgery token' };

    const res = await this.postForm('/admin/Account/Login', {
      'LoginInput.UserNameOrEmailAddress': user,
      'LoginInput.Password': pass,
      'LoginInput.RememberMe': 'false',
      __RequestVerificationToken: token,
    });
    const ok = res.status < 400 && !res.finalUrl.includes('/Account/Login');
    return { ok, reason: ok ? null : `status ${res.status} → ${res.finalUrl}` };
  }

  async logout() {
    await this.get('/admin/Account/Logout');
    this.jar.clear();
  }
}

// ---- Trích xuất từ HTML ----
// Guard falsy trước .match(): request hỏng hoàn toàn trả body undefined, không phải chuỗi rỗng.

function extractToken(html) {
  if (!html) return null;
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
  return m ? m[1] : null;
}

/** Đọc mọi <input>/<select>/<textarea> của form → { name: {type, value, options[]} } */
function parseForm(html, formMatcher) {
  if (!html) return {};
  let scope = html;
  if (formMatcher) {
    const forms = html.match(/<form[\s\S]*?<\/form>/gi) || [];
    scope = forms.find((f) => f.includes(formMatcher)) || html;
  }
  const fields = {};

  for (const m of scope.matchAll(/<input\b[^>]*>/gi)) {
    const tag = m[0];
    const name = attr(tag, 'name');
    if (!name) continue;
    const type = (attr(tag, 'type') || 'text').toLowerCase();
    if (type === 'checkbox' || type === 'radio') {
      const checked = /\bchecked\b/i.test(tag);
      if (!fields[name]) fields[name] = { type, value: checked ? attr(tag, 'value') || 'true' : '', options: [] };
      if (checked) fields[name].value = attr(tag, 'value') || 'true';
      fields[name].options.push(attr(tag, 'value') || '');
    } else {
      fields[name] = { type, value: decodeEntities(attr(tag, 'value') || ''), options: [] };
    }
  }

  for (const m of scope.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)) {
    const name = attr('<select' + m[1] + '>', 'name');
    if (!name) continue;
    const options = [...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)].map((o) => ({
      value: decodeEntities(attr('<option' + o[1] + '>', 'value') ?? ''),
      text: decodeEntities(o[2].replace(/<[^>]*>/g, '').trim()),
      selected: /\bselected\b/i.test(o[1]),
    }));
    const sel = options.find((o) => o.selected) || options[0];
    fields[name] = { type: 'select', value: sel ? sel.value : '', options };
  }

  for (const m of scope.matchAll(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/gi)) {
    const name = attr('<textarea' + m[1] + '>', 'name');
    if (name) fields[name] = { type: 'textarea', value: decodeEntities(m[2].trim()), options: [] };
  }

  return fields;
}

/** Quy tắc path-match của RFC 6265 §5.1.4 — cookie path=/admin không gửi cho /api/... */
function pathMatches(reqPath, cookiePath) {
  if (cookiePath === '/' || reqPath === cookiePath) return true;
  if (!reqPath.startsWith(cookiePath)) return false;
  return cookiePath.endsWith('/') || reqPath[cookiePath.length] === '/';
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i'));
  return m ? m[1] : null;
}

function decodeEntities(s) {
  return String(s)
    // Entity số phải xử lý TRƯỚC entity tên: Razor mã hoá tiếng Việt thành &#x1EDB; dạng này,
    // không decode thì mọi so khớp theo text tiếng Việt (vd chọn "Tỉnh" / "Xã") đều trượt.
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    // &amp; sau cùng, nếu không "&amp;#x1EDB;" sẽ thành "&#x1EDB;" rồi mới decode — sai thứ tự
    .replace(/&amp;/g, '&');
}

/** Trang bị chặn? Nhận cả 3 kiểu: 403, redirect AccessDenied, redirect về Login. */
function isDenied(res) {
  return res.status === 403 || /AccessDenied|\/Account\/Login/i.test(res.finalUrl || '');
}

module.exports = { Client, BASE, extractToken, parseForm, isDenied, decodeEntities };
