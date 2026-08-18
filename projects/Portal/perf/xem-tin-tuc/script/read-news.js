import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
  { duration: '1m', target: 600 },
  { duration: '30m', target: 600 },
  { duration: '1m', target: 0 },
]
};

const urls = [
    'https://qc-test.qchub.vn/bai-viet/soi-noi-cac-hoat-dong-chao-mung-thang-thanh-nien-nam-2021-html-1cbd387d',

    'https://qc-test.qchub.vn/bai-viet/truong-thcs-tt-na-sam-to-chuc-le-khai-giang-truc-tuyen-nam-h-html-ddd862c8',

    'https://qc-test.qchub.vn/bai-viet/so-gddt-lang-son-dat-giai-thuong-ve-chuyen-doi-so-viet-nam-nam-2024-html-6145430d',

    'https://qc-test.qchub.vn/bai-viet/hoi-nghi-boi-duong-hieu-truong-truong-mam-non-nam-hoc-2024-2025-html-a28c68e4',

    'https://qc-test.qchub.vn/bai-viet/hoi-nghi-tong-ket-de-an-tang-cuong-tieng-viet-cho-tre-mam-no-html-50756258',

    'https://qc-test.qchub.vn/bai-viet/hoi-nghi-tong-ket-de-an-xay-dung-xa-hoi-hoc-tap-giai-doan-20-html-ab1c6b4c',

    'https://qc-test.qchub.vn/bai-viet/hoi-nghi-boi-duong-nang-cao-nang-luc-ung-xu-su-pham-dao-duc-html-db134a3c',

    'https://qc-test.qchub.vn/bai-viet/to-chuc-dien-dan-thanh-nien-voi-van-hoa-giao-thong-theo-chu-html-caf574dd',

    'https://qc-test.qchub.vn/bai-viet/tong-ket-cong-tac-y-te-bao-hiem-y-te-truong-hoc-nam-hoc-2019-html-62e95574',

    'https://qc-test.qchub.vn/bai-viet/huong-ve-ngay-hoi-cua-toan-dan-bau-chon-cho-nganh-giao-duc-lang-son2-html-aac57e3f'
];

export default function () {
    const url = urls[Math.floor(Math.random() * urls.length)];

    const res = http.get(url);

    check(res, {
        'Status 200': (r) => r.status === 200,
    });

    if (res.status !== 200) {
        console.log(`Lỗi ${res.status} - ${url}`);
    }

    sleep(Math.random() * 3 + 2); // nghỉ ngẫu nhiên 2-5 giây
}