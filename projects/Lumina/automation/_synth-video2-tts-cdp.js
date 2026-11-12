'use strict';
/**
 * Sinh TTS Video2 qua Chrome CDP (session thật) — Playwright storageState mất sessionid.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const PORT = process.env.EVERAI_CDP_PORT || '9333';
const OUT =
  process.env.LUMINA_VIDEO2_AUDIO_OUT ||
  path.join(__dirname, '..', 'results', `video2-audio-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
const AUDIO_DIR = path.join(OUT, 'audio');
fs.mkdirSync(AUDIO_DIR, { recursive: true });

const NARRATION = [
  {
    id: '01',
    text:
      'Xin chào. Video này hướng dẫn bạn tạo bộ dữ liệu trên hệ thống Lumina. Bộ dữ liệu giống như một hộp đựng tài liệu: bạn bỏ file vào đây để sau đó nhờ trợ lý AI đọc và trả lời câu hỏi.',
  },
  {
    id: '02',
    text:
      'Đây là trang chủ. Trên thanh menu bên trái có các chức năng chính. Mình nhấn vào mục Bộ dữ liệu để mở danh sách.',
  },
  {
    id: '03',
    text:
      'Trang Bộ dữ liệu hiện các bộ đã có. Phía trên có lọc nhanh Tất cả, Cá nhân và Nhóm — giúp xem riêng bộ của mình hoặc bộ dùng chung trong nhóm.',
  },
  {
    id: '04',
    text:
      'Bên cạnh còn Lọc theo chủ sở hữu — khi danh sách dài, bạn lọc theo người tạo bộ dữ liệu cho dễ tìm.',
  },
  {
    id: '05',
    text:
      'Ô tìm kiếm phía trên cũng rất tiện. Ví dụ mình gõ pháp chế — danh sách thu hẹp đúng bộ có chữ đó. Xóa từ khóa là hiện lại toàn bộ.',
  },
  {
    id: '06',
    text: 'Để tạo bộ mới, nhìn góc trên bên phải và nhấn nút màu đỏ Tạo bộ dữ liệu.',
  },
  {
    id: '07',
    text: 'Cửa sổ Tạo bộ dữ liệu mới hiện ra. Phía trên là Ảnh đại diện — có thể chọn biểu tượng hoặc giữ mặc định.',
  },
  {
    id: '08',
    text: 'Tiếp theo là ô Tên bộ dữ liệu, thông tin bắt buộc. Ví dụ mình nhập: Tài liệu hướng dẫn nội bộ.',
  },
  {
    id: '09',
    text:
      'Phần Phạm vi quyết định ai được dùng bộ này. Cá nhân thì chỉ mình bạn. Nếu chọn Nhóm, hệ thống hiện mục Chọn nhóm — thành viên nhóm đó sẽ dùng chung bộ dữ liệu. Mình chọn Nhóm để bạn thấy, rồi quay lại Cá nhân cho bản demo này.',
  },
  {
    id: '10',
    text:
      'Ô Mô tả không bắt buộc. Phần Loại thực thể gồm Tổ chức, Người, Địa điểm, Sự kiện, Danh mục — lần đầu có thể giữ mặc định.',
  },
  {
    id: '11',
    text:
      'Cuối cửa sổ có tùy chọn Tự động tạo Trợ lý AI mặc định. Hệ thống thường đã tích sẵn: giữ nguyên thì sau khi tạo bộ sẽ có luôn trợ lý gắn kèm. Video sau mình sẽ tạo trợ lý riêng, nên ở đây mình bỏ chọn ô này.',
  },
  {
    id: '12',
    text: 'Khi đã điền xong, nhấn nút Tạo màu đỏ để hoàn tất.',
  },
  {
    id: '13',
    text:
      'Nếu thành công, phía trên hiện Đã tạo thành công. Hệ thống mở trang chi tiết; tên bộ có chữ Dữ liệu trong ngoặc vuông phía trước.',
  },
  {
    id: '14',
    text:
      'Phần quan trọng là khung tải tài liệu ở giữa. Bạn kéo file thả vào hoặc nhấn để chọn. Có thể tải lên cùng lúc nhiều file. Hệ thống hỗ trợ PDF, Word, Excel, văn bản và ảnh.',
  },
  {
    id: '15',
    text:
      'Bây giờ mình tải lên hai tài liệu mẫu cùng lúc, nội dung rõ ràng để sau này hỏi trợ lý AI đúng theo nội dung đó.',
  },
  {
    id: '16',
    text:
      'Sau khi tải lên, từng tài liệu hiện trong danh sách với trạng thái Đang phân tích. Hãy chờ đến khi chuyển sang Sẵn sàng thì hỏi đáp mới tốt.',
  },
  {
    id: '17',
    text:
      'Bạn có thể mở bộ lọc trạng thái ở phía trên để xem riêng file đang xử lý, đã sẵn sàng, hoặc bị lỗi.',
  },
  {
    id: '18',
    text:
      'Vậy là bạn đã tạo bộ dữ liệu và tải tài liệu lên Lumina. Ở video tiếp theo, mình sẽ dùng bộ này để tạo trợ lý AI và hỏi đáp. Cảm ơn bạn đã xem.',
  },
];

function splitText(text, maxLen = 480) {
  const parts = [];
  let rest = String(text).trim();
  while (rest.length) {
    if (rest.length <= maxLen) {
      parts.push(rest);
      break;
    }
    let cut = Math.max(rest.lastIndexOf('. ', maxLen), rest.lastIndexOf(', ', maxLen), rest.lastIndexOf(' ', maxLen));
    if (cut < 40) cut = maxLen;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return parts.filter(Boolean);
}

function ffprobeDuration(file) {
  const r = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file],
    { encoding: 'utf8' },
  );
  return Math.max(0.1, parseFloat(String(r.stdout).trim()) || 0.1);
}

async function createAndDownload(page, text, outFile) {
  const create = await page.evaluate(async ({ text }) => {
    const csrf =
      document.querySelector('input[name=csrfmiddlewaretoken]')?.value ||
      (document.cookie.match(/(?:^|; )csrftoken=([^;]+)/) || [])[1] ||
      '';
    const res = await fetch('/text-to-speech/create-request', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(csrf ? { 'X-CSRFToken': decodeURIComponent(csrf) } : {}),
      },
      body: JSON.stringify({
        input_text: text,
        audio_type: 'mp3',
        speed: '1.0',
        pitch: '1.0',
        volume: '100',
        bitrate: '128 kbps',
        speaker_id: 'vi_female_thuytrang_mb',
      }),
    });
    return await res.text();
  }, { text });
  let j = null;
  try {
    j = JSON.parse(create);
  } catch {}
  if (!j || j.status !== 1 || !j.result?.request_id) {
    throw new Error('create fail: ' + String(create).slice(0, 280));
  }
  const rid = j.result.request_id;
  let link = null;
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(1500);
    const poll = await page.evaluate(async (requestId) => {
      const res = await fetch('/text-to-speech/get-request?request_id=' + encodeURIComponent(requestId), {
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
      return await res.text();
    }, rid);
    let pj = null;
    try {
      pj = JSON.parse(poll);
    } catch {}
    const status = String(pj?.result?.status || '').toLowerCase();
    const progress = Number(pj?.result?.progress || 0);
    link = pj?.result?.url || pj?.result?.audio_link || null;
    if (!link && (status.includes('hoàn thành') || progress >= 100)) {
      link = 'https://www.everai.vn/text-to-speech/download?request_id=' + rid;
    }
    if (link) break;
  }
  if (!link) throw new Error('timeout ' + rid);
  let buf = Buffer.from(await (await page.request.get(link)).body());
  if (buf.length < 800) {
    buf = Buffer.from(await (await page.request.get('https://www.everai.vn/text-to-speech/download?request_id=' + rid)).body());
  }
  fs.writeFileSync(outFile, buf);
}

async function tts(page, text, outFile) {
  const parts = splitText(text, 480);
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    const pf = outFile.replace(/\.mp3$/i, `.p${i}.mp3`);
    await createAndDownload(page, parts[i], pf);
    await page.waitForTimeout(2000);
    files.push(pf);
  }
  if (files.length === 1) fs.copyFileSync(files[0], outFile);
  else {
    const list = outFile.replace(/\.mp3$/i, '.txt');
    fs.writeFileSync(list, files.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
    const r = spawnSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', outFile], {
      encoding: 'utf8',
    });
    if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  }
}

(async () => {
  console.log('AUDIO_OUT', AUDIO_DIR);
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
  const context = browser.contexts()[0];
  if (!context) throw new Error('Không có CDP context — mở Chrome debug :9333 và login EverAI');
  let page = context.pages().find((p) => /everai\.vn/i.test(p.url())) || context.pages()[0];
  if (!page) page = await context.newPage();
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(1200);

  const meta = [];
  for (const step of NARRATION) {
    const dest = path.join(AUDIO_DIR, `${step.id}.mp3`);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 800) {
      const dur = ffprobeDuration(dest);
      meta.push({ ...step, file: dest, duration: dur });
      console.log(`  skip ${step.id}: ${dur.toFixed(2)}s`);
      continue;
    }
    await tts(page, step.text, dest);
    const dur = ffprobeDuration(dest);
    meta.push({ ...step, file: dest, duration: dur });
    console.log(`  audio ${step.id}: ${dur.toFixed(2)}s`);
  }
  fs.writeFileSync(path.join(OUT, 'narration-meta.json'), JSON.stringify(meta, null, 2));
  console.log('DONE', OUT);
  console.log('RESUME_PATH', AUDIO_DIR);
  await browser.close().catch(() => null);
})().catch((e) => {
  console.error('FATAL', e.message || e);
  process.exit(1);
});
