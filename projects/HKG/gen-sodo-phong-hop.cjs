/**
 * Sinh 1 PNG sơ đồ phòng họp đẹp (kiểu hội trường hành chính)
 * → shared/seed-documents/hanh-chinh/so-do/ (D-106)
 * Chạy: node projects/HKG/gen-sodo-phong-hop.cjs
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const OUT_DIR = path.join(__dirname, '..', '..', 'shared', 'seed-documents', 'hanh-chinh', 'so-do');
const OUT = path.join(OUT_DIR, '11_SoDo_PhongHop_HoiTruong.png');

const HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8"/>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1400px; height: 900px;
    font-family: 'Be Vietnam Pro', 'Segoe UI', sans-serif;
    background: linear-gradient(160deg, #f4f7fb 0%, #e8eef6 55%, #dde7f2 100%);
    color: #1a2b3c;
  }
  .sheet {
    width: 1400px; height: 900px;
    padding: 36px 48px 28px;
    position: relative;
  }
  .header { text-align: center; margin-bottom: 18px; }
  .org {
    font-size: 13px; font-weight: 700; letter-spacing: 0.08em;
    color: #1e4d8c; text-transform: uppercase;
  }
  .title {
    margin-top: 6px; font-size: 26px; font-weight: 700; color: #0f2744;
  }
  .sub {
    margin-top: 4px; font-size: 14px; color: #5a6f86;
  }
  .badge {
    display: inline-block; margin-top: 10px;
    padding: 4px 14px; border-radius: 999px;
    background: #1e4d8c; color: #fff; font-size: 12px; font-weight: 600;
  }
  .stage {
    position: relative;
    height: 700px;
    border: 2px solid #c5d3e4;
    border-radius: 18px;
    background:
      radial-gradient(ellipse at 50% 18%, rgba(30,77,140,0.06), transparent 55%),
      #ffffff;
    box-shadow: 0 10px 28px rgba(20,40,70,0.08);
    overflow: hidden;
  }
  .door {
    position: absolute; left: 50%; bottom: 0; transform: translateX(-50%);
    width: 120px; height: 18px; background: #8aa0b8; border-radius: 8px 8px 0 0;
    display: flex; align-items: center; justify-content: center;
    color: #fff; font-size: 10px; font-weight: 600; letter-spacing: 0.04em;
  }
  .screen {
    position: absolute; left: 50%; top: 28px; transform: translateX(-50%);
    width: 280px; height: 36px; border-radius: 6px;
    background: linear-gradient(180deg, #2a3f57, #1a2b3c);
    color: #cfe0f5; font-size: 12px; font-weight: 600;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  }
  .podium {
    position: absolute; left: 50%; top: 78px; transform: translateX(-50%);
    width: 160px; height: 44px; border-radius: 10px;
    background: linear-gradient(180deg, #d4a017, #b8860b);
    border: 2px solid #9a7209;
    display: flex; align-items: center; justify-content: center;
    color: #fff; font-size: 13px; font-weight: 700;
    box-shadow: 0 4px 10px rgba(154,114,9,0.25);
  }
  .chair {
    position: absolute; width: 46px; height: 46px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700;
    border: 2px solid transparent;
    box-shadow: 0 2px 6px rgba(0,0,0,0.12);
  }
  .chair.lead {
    width: 58px; height: 58px; font-size: 11px;
    background: #1e4d8c; color: #fff; border-color: #163a6b;
  }
  .chair.sec {
    background: #2f6fad; color: #fff; border-color: #245887;
  }
  .chair.guest {
    background: #e8f1fb; color: #1e4d8c; border-color: #9bb8d9;
  }
  .chair.support {
    background: #f3f4f6; color: #4b5563; border-color: #c5cbd3;
    width: 40px; height: 40px; font-size: 11px;
  }
  .table-u {
    position: absolute; left: 50%; top: 175px; transform: translateX(-50%);
    width: 760px; height: 380px;
    border: 14px solid #c9a66b;
    border-bottom: none;
    border-radius: 28px 28px 0 0;
    background: linear-gradient(180deg, rgba(232,214,176,0.35), rgba(232,214,176,0.12));
    box-shadow: inset 0 0 0 2px rgba(255,255,255,0.35);
  }
  .table-u::after {
    content: 'BÀN HỌP CHÍNH';
    position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%);
    font-size: 15px; font-weight: 700; letter-spacing: 0.12em;
    color: rgba(122, 90, 40, 0.55);
  }
  .legend {
    position: absolute; right: 22px; top: 22px;
    background: rgba(255,255,255,0.92);
    border: 1px solid #d5e0ec; border-radius: 12px;
    padding: 12px 14px; width: 190px;
    font-size: 12px; color: #334155;
  }
  .legend h4 { font-size: 12px; margin-bottom: 8px; color: #0f2744; }
  .leg { display: flex; align-items: center; gap: 8px; margin: 6px 0; }
  .dot { width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid #999; }
  .meta {
    margin-top: 14px; display: flex; justify-content: space-between;
    font-size: 12px; color: #5a6f86;
  }
  .meta b { color: #1e4d8c; }
</style>
</head>
<body>
<div class="sheet">
  <div class="header">
    <div class="org">Ủy ban nhân dân Thành phố · Ban Chỉ đạo CCHC</div>
    <div class="title">Sơ đồ chỗ ngồi — Hội trường lớn tầng 5</div>
    <div class="sub">Phòng họp số 2 · Trực tiếp kết hợp trực tuyến · Sức chứa 24 chỗ</div>
    <div class="badge">QA · File mẫu sơ đồ phòng họp</div>
  </div>

  <div class="stage">
    <div class="screen">MÀN HÌNH / CAMERA</div>
    <div class="podium">BỤC PHÁT BIỂU</div>
    <div class="table-u"></div>
    <div class="door">LỐI VÀO</div>

    <div class="legend">
      <h4>Chú thích</h4>
      <div class="leg"><span class="dot" style="background:#1e4d8c;border-color:#163a6b"></span>Chủ trì</div>
      <div class="leg"><span class="dot" style="background:#2f6fad;border-color:#245887"></span>Thư ký</div>
      <div class="leg"><span class="dot" style="background:#e8f1fb;border-color:#9bb8d9"></span>Đại biểu</div>
      <div class="leg"><span class="dot" style="background:#f3f4f6;border-color:#c5cbd3"></span>Hỗ trợ kỹ thuật</div>
    </div>

    <!-- Chủ trì / Thư ký -->
    <div class="chair lead" style="left:671px;top:150px">CT</div>
    <div class="chair sec" style="left:620px;top:168px">TK</div>
    <div class="chair sec" style="left:734px;top:168px">TK2</div>

    <!-- Cạnh trái U (01–08 từ trên xuống) -->
    <div class="chair guest" style="left:268px;top:200px">01</div>
    <div class="chair guest" style="left:248px;top:260px">02</div>
    <div class="chair guest" style="left:236px;top:320px">03</div>
    <div class="chair guest" style="left:228px;top:380px">04</div>
    <div class="chair guest" style="left:228px;top:440px">05</div>
    <div class="chair guest" style="left:236px;top:500px">06</div>
    <div class="chair guest" style="left:248px;top:560px">07</div>
    <div class="chair guest" style="left:268px;top:620px">08</div>

    <!-- Cạnh phải U (09–16 từ trên xuống) -->
    <div class="chair guest" style="left:1086px;top:200px">09</div>
    <div class="chair guest" style="left:1106px;top:260px">10</div>
    <div class="chair guest" style="left:1118px;top:320px">11</div>
    <div class="chair guest" style="left:1126px;top:380px">12</div>
    <div class="chair guest" style="left:1126px;top:440px">13</div>
    <div class="chair guest" style="left:1118px;top:500px">14</div>
    <div class="chair guest" style="left:1106px;top:560px">15</div>
    <div class="chair guest" style="left:1086px;top:620px">16</div>

    <!-- Đáy U mở (17–20) -->
    <div class="chair guest" style="left:380px;top:640px">17</div>
    <div class="chair guest" style="left:480px;top:640px">18</div>
    <div class="chair guest" style="left:880px;top:640px">19</div>
    <div class="chair guest" style="left:980px;top:640px">20</div>

    <!-- Hỗ trợ kỹ thuật góc -->
    <div class="chair support" style="left:48px;top:640px">HT1</div>
    <div class="chair support" style="left:100px;top:640px">HT2</div>
    <div class="chair support" style="left:1260px;top:640px">HT3</div>
    <div class="chair support" style="left:1312px;top:640px">HT4</div>
  </div>

  <div class="meta">
    <div>Định dạng: <b>PNG</b> · Dùng gắn «Sơ đồ phòng họp» / «Sắp xếp chỗ ngồi»</div>
    <div>Tổng chỗ đánh số: <b>20 đại biểu + CT/TK + 4 hỗ trợ</b></div>
  </div>
</div>
</body>
</html>`;

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  await page.setContent(HTML, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT, type: 'png', clip: { x: 0, y: 0, width: 1400, height: 900 } });
  await browser.close();
  const st = fs.statSync(OUT);
  console.log(JSON.stringify({ ok: true, path: OUT, bytes: st.size }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
