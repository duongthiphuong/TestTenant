'use strict';
/** TTS Video3 qua Chrome CDP (EverAI session thật). */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const PORT = process.env.EVERAI_CDP_PORT || '9333';
const OUT =
  process.env.LUMINA_VIDEO3_AUDIO_OUT ||
  path.join(__dirname, '..', 'results', `video3-audio-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
const AUDIO_DIR = path.join(OUT, 'audio');
fs.mkdirSync(AUDIO_DIR, { recursive: true });

const NARRATION = [
  {
    id: '01',
    text:
      'Xin chào. Video này hướng dẫn tạo trợ lý AI trên hệ thống Lumina, gắn với bộ dữ liệu đã có, rồi đặt câu hỏi để trợ lý trả lời dựa trên tài liệu. Trước khi bắt đầu, hãy chắc chắn tài liệu trong bộ dữ liệu đã ở trạng thái Sẵn sàng.',
  },
  {
    id: '02',
    text:
      'Đây là trang chủ. Trên thanh menu bên trái, chọn mục Trợ lý AI để mở danh sách trợ lý.',
  },
  {
    id: '03',
    text:
      'Trang Trợ lý AI có dòng giới thiệu: Tạo trợ lý AI dựa trên bộ dữ liệu của bạn. Phía trên còn Lọc theo chủ sở hữu và các lựa chọn Tất cả, Cá nhân, Nhóm, Yêu thích.',
  },
  {
    id: '04',
    text: 'Để tạo trợ lý mới, nhấn nút màu đỏ Tạo trợ lý AI ở góc trên bên phải.',
  },
  {
    id: '05',
    text:
      'Cửa sổ Tạo trợ lý AI mới hiện ra. Phía trên là Ảnh đại diện — có thể chọn biểu tượng có sẵn, nhấn Tải lên, hoặc giữ mặc định.',
  },
  {
    id: '06',
    text:
      'Tiếp theo là ô Tên trợ lý, thông tin bắt buộc. Ví dụ nhập: Hỏi đáp tài liệu hướng dẫn. Ô này cũng có gợi ý mẫu sẵn.',
  },
  {
    id: '07',
    text:
      'Phần Phạm vi quyết định ai được dùng trợ lý. Mặc định là Cá nhân — chỉ mình bạn. Khi chọn Nhóm, hệ thống hiện mục Chọn nhóm bắt buộc. Mình mở danh sách nhóm, rồi chọn Nhóm phối hợp nội bộ — thành viên nhóm này sẽ dùng chung trợ lý. Bản demo giữ phạm vi Nhóm với nhóm vừa chọn.',
  },
  {
    id: '08',
    text:
      'Phần quan trọng nhất là Chọn bộ dữ liệu. Dùng ô tìm kiếm để tìm đúng bộ, rồi tích chọn. Có thể chọn một hoặc nhiều bộ; dòng Đã chọn sẽ cập nhật số lượng.',
  },
  {
    id: '09',
    text:
      'Lưu ý: chọn bộ dữ liệu không bắt buộc. Nếu bỏ trống, hệ thống sẽ tự tạo bộ dữ liệu gắn với trợ lý AI. Ở đây mình chủ động chọn bộ đã có tài liệu sẵn sàng.',
  },
  {
    id: '10',
    text: 'Khi đã chọn xong, nhấn nút Tạo màu đỏ để hoàn tất.',
  },
  {
    id: '11',
    text:
      'Sau khi tạo, hệ thống mở màn hình trò chuyện của trợ lý vừa tạo. Phía dưới là ô nhập câu hỏi để bắt đầu hỏi đáp.',
  },
  {
    id: '12',
    text:
      'Nên hỏi cụ thể theo nội dung tài liệu. Ví dụ: Mã tài liệu HD-LUMINA-2026 thuộc đơn vị nào?',
  },
  {
    id: '13',
    text: 'Sau khi gõ xong, nhấn nút gửi bên phải ô nhập, hoặc nhấn phím Enter.',
  },
  {
    id: '14',
    text:
      'Trợ lý sẽ xử lý câu hỏi dựa trên bộ dữ liệu đã gắn. Trong lúc chờ có thể thấy trạng thái Đang phân tích. Hãy đợi câu trả lời hiện ra.',
  },
  {
    id: '15',
    text:
      'Sau khi có câu trả lời, bạn có thể chia sẻ hội thoại. Nhấn Chia sẻ liên kết hội thoại. Cửa sổ Chia sẻ hội thoại có hai lựa chọn: Giữ riêng tư — chỉ bạn truy cập; hoặc Tạo liên kết công khai — ai có liên kết đều xem được. Mình chọn Tạo liên kết công khai.',
  },
  {
    id: '16',
    text:
      'Tiếp theo nhấn Tạo liên kết chia sẻ. Hệ thống báo Đã chia sẻ hội thoại và hiện đường liên kết. Nhấn Sao chép liên kết để lấy link gửi đồng nghiệp. Nếu muốn ngừng chia sẻ, chọn lại Giữ riêng tư.',
  },
  {
    id: '17',
    text:
      'Quay lại danh sách Trợ lý AI, trợ lý mới đã xuất hiện sẵn để mở lại lần sau.',
  },
  {
    id: '18',
    text:
      'Vậy là bạn đã tạo trợ lý theo phạm vi nhóm, hỏi đáp theo bộ dữ liệu, và đi hết luồng chia sẻ liên kết hội thoại trên hệ thống Lumina. Cảm ơn bạn đã xem.',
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
  if (!j || j.status !== 1 || !j.result?.request_id) throw new Error('create fail: ' + String(create).slice(0, 280));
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
  if (!context) throw new Error('Không có CDP context');
  let page = context.pages().find((p) => /everai\.vn/i.test(p.url())) || context.pages()[0];
  if (!page) page = await context.newPage();
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(1000);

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
