import http from 'k6/http';
import { check, sleep } from 'k6';
import { tenantForVu } from '../../shared-data/langson-tenants.js';

export const options = {
  stages: [
  { duration: '1m', target: 600 },
  { duration: '30m', target: 600 },
  { duration: '1m', target: 0 },
]
};

export default function () {
    const url = `${tenantForVu()}/`;
    if (__ITER === 0) {
        console.log(`VU ${__VU} đọc ${url}`);
    }

    const res = http.get(url, { tags: { name: 'ReadHome' } });

    check(res, {
        'Status 200': (r) => r.status === 200,
    });

    if (res.status !== 200) {
        console.log(`Lỗi ${res.status} - ${url}`);
    }

    sleep(Math.random() * 3 + 2); // nghỉ ngẫu nhiên 2-5 giây
}