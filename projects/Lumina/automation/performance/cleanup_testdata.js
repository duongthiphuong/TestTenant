'use strict';
/**
 * DỌN DẸP DỮ LIỆU SAU LOAD TEST LUMINA (Tuân thủ luật D-01 & D-02)
 * Quét toàn bộ datasets mang tiền tố QA-AUTOTEST-LOAD-* và xóa dứt điểm.
 * 
 * Cách chạy:
 *   node cleanup_testdata.js
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const BASE_URL = (process.env.LUMINA_BASE_URL || 'https://lumina.qctechnology.vn').replace(/\/+$/, '');
const EMAIL = process.env.LUMINA_USER_EMAIL || 'user_A@example.test';
const PASSWORD = process.env.LUMINA_USER_PASSWORD || '';

function request(url, options = {}, data = null) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const client = u.protocol === 'https:' ? https : http;
    const req = client.request(u, options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function getToken() {
  if (process.env.LUMINA_AUTHORIZATION) {
    const auth = process.env.LUMINA_AUTHORIZATION.trim();
    return auth.startsWith('Bearer ') ? auth : `Bearer ${auth}`;
  }
  const tokenFile = path.join(__dirname, '.token');
  if (fs.existsSync(tokenFile)) {
    const fToken = fs.readFileSync(tokenFile, 'utf8').trim();
    if (fToken) return fToken.startsWith('Bearer ') ? fToken : `Bearer ${fToken}`;
  }
  console.log(`[Cleanup] Đang đăng nhập vào ${BASE_URL}...`);
  const res = await request(`${BASE_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  }, { email: EMAIL, password: PASSWORD });

  if (res.status !== 200) {
    throw new Error(`Đăng nhập thất bại: HTTP ${res.status}`);
  }

  const token = res.headers['authorization'] || res.body?.data?.access_token || res.body?.data?.token || res.body?.token;
  if (!token) throw new Error('Không lấy được Token!');
  return token.startsWith('Bearer ') ? token : `Bearer ${token}`;
}

async function run() {
  try {
    const token = await getToken();
    const headers = {
      'Authorization': token,
      'Content-Type': 'application/json',
    };

    console.log('[Cleanup] Đang quét danh sách Dataset QA-AUTOTEST-LOAD-*...');
    const listRes = await request(`${BASE_URL}/api/v1/datasets?page=1&page_size=100`, {
      method: 'GET',
      headers,
    });

    const datasets = listRes.body?.data || [];
    const targets = datasets.filter(d => (d.name || '').includes('QA-AUTOTEST-LOAD'));

    if (targets.length === 0) {
      console.log('[Cleanup] Không có dataset rác nào cần dọn!');
      return;
    }

    console.log(`[Cleanup] Tìm thấy ${targets.length} dataset cần xóa.`);
    const targetIds = targets.map(d => d.id);

    // Xóa theo batch 20 cái
    for (let i = 0; i < targetIds.length; i += 20) {
      const batch = targetIds.slice(i, i + 20);
      const delRes = await request(`${BASE_URL}/api/v1/datasets`, {
        method: 'DELETE',
        headers,
      }, { ids: batch });

      console.log(`[Cleanup] Đã xóa batch ${i / 20 + 1}: ${batch.length} datasets - Status: ${delRes.status}`);
    }

    // Verify theo luật D-02
    const verifyRes = await request(`${BASE_URL}/api/v1/datasets?page=1&page_size=100`, {
      method: 'GET',
      headers,
    });
    const remaining = (verifyRes.body?.data || []).filter(d => (d.name || '').includes('QA-AUTOTEST-LOAD'));
    if (remaining.length === 0) {
      console.log('[Cleanup] ✓ HOÀN TẤT VÀ XÁC NHẬN SẠCH MÔI TRƯỜNG (D-02 PASS)');
    } else {
      console.warn(`[Cleanup] ⚠ Cảnh báo: Còn ${remaining.length} dataset chưa xóa sạch!`);
    }

  } catch (err) {
    console.error('[Cleanup] Lỗi:', err.message);
  }
}

run();
