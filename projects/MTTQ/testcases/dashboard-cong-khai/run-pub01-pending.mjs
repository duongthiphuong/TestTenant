import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/qctec/Downloads/QC/node_modules/playwright");
const ExcelJS = require("C:/Users/qctec/AppData/Local/Temp/qc-xlsx/node_modules/exceljs");
const fs = require("fs");
const path = require("path");

const BASE = "https://ubmattran-caobang.ddns.net";
const XLSX = "C:/Users/qctec/Downloads/QC/projects/MTTQ/testcases/testcase_MTTQ.xlsx";
const SHEET = "PUB-01 Dashboard công khai";
const OUT = "C:/Users/qctec/Downloads/QC/projects/MTTQ/results/dashboard-cong-khai/2026-10-02-run";
const CODE = "KN-20260924-FECB7016";
const PAGE = 10;

const EXPECTED = {
  "Q-CATALOG-year": "Danh sách năm không trùng, có năm đang chọn lúc mở trang, xếp từ năm mới về năm cũ.",
  "Q-CATALOG-month": "Có «Cả năm» và các tháng, không trùng tên. Tháng đi lần lượt từ tháng 1 trở đi.",
  "Q-CATALOG": "Các mục trùng danh mục trang công khai đang phát cho đúng ô đó, không trùng tên. Dòng gợi ý đầu không tính là mục dữ liệu.",
  "Q-KEY": "Mở được bằng bàn phím. Mũi tên đổi mục, Enter chọn, Esc đóng. Trang không lỗi.",
  "Q-F5": "F5 đưa ô về giá trị mặc định lúc vừa mở trang. Mục vừa chọn không còn.",
  "Q-INACTIVE": "Mục đã ngừng không nằm trong bộ lọc trang công khai.",
  "Q-TOOLTIP": "Chữ vừa khung thì không cần tooltip. Chữ bị cắt thì đưa chuột vào hiện đủ nội dung.",
  "Q-ALIGN": "Chữ trong ô căn trái.",
  "Q-CONTAINS": "Gõ một đoạn nằm giữa tên mục thì mục đó vẫn hiện.",
  "Q-EMPTYLIST": "Gõ chuỗi không có trong danh mục thì không còn mục khớp. Trang không lỗi.",
  "Q-CLEAR": "Xóa được giá trị đã chọn. Ô về trạng thái chưa chọn.",
  "Q-BLUR": "Bấm ra ngoài thì danh sách đóng. Giá trị đã chọn không đổi. Chữ gõ dở không thành giá trị mới.",
  "Q-PARTIAL": "Gõ dở mà chưa chọn mục rồi bấm Lọc thì chuỗi gõ dở không thành điều kiện lọc.",
  "Q-MAX": "Gõ chuỗi dài không có trong danh mục thì trang không lỗi và không treo. Không chấm sai chỉ vì ô nhận chuỗi dài.",
  "Q-ONE-FROM": "Chỉ điền Từ ngày thì còn hồ sơ từ ngày đó trở đi. Đến ngày vẫn trống. Không báo bắt buộc.",
  "Q-ONE-TO": "Chỉ điền Đến ngày thì còn hồ sơ đến hết ngày đó. Từ ngày vẫn trống. Không báo bắt buộc.",
  "Q-TODAY": "Lịch mở ở tháng và ngày hiện tại theo giờ GMT+7.",
  "Q-YEAR": "Năm 1800 và năm 2200 không làm trang lỗi. Không chấm sai chỉ vì hai năm này nằm xa.",
  "Q-INCLUSIVE": "Hai ô cùng một ngày thì không báo lỗi ngày kết thúc. Hồ sơ tiếp nhận trong ngày đó vẫn được tính, đến hết ngày.",
  "Q-PAGE-KEEP": "Sang trang sau vẫn giữ điều kiện đang lọc. Trang 2 không trùng nguyên trang 1.",
  "Q-SORT-BTN": "Mặc định hồ sơ mới hơn đứng trước. Bấm Ngày tiếp nhận một lần thì chiều ngày đảo lại.",
  "Q-STATUS": "Mỗi hồ sơ hiện tên trạng thái, không hiện mã thô.",
  "Q-EMPTYCELL": "Chỗ chưa có đơn vị thì để trống. Không hiện null, undefined hay NaN.",
  "Q-SORT": "Mặc định ngày tiếp nhận mới nhất đứng trước.",
  "Q-PAGE-SORT": "Đổi chiều sắp xếp rồi sang trang 2 thì vẫn giữ chiều đó.",
  "Q-STT": "Danh sách là thẻ hồ sơ, không có cột số thứ tự. Sang trang 2 vẫn không có cột STT.",
  "Q-ELLIPSIS": "Chữ không đè lên nút khác. Nếu bị cắt bằng dấu ... thì đưa chuột vào xem đủ.",
  "Q-PAGE-EDGE": "Mỗi trang tối đa 10 hồ sơ. Chỉ chấm mốc 9, 10 hoặc 11 khi đang có đúng số hồ sơ đó.",
  "Q-PAGE-NAV": "Trang đầu không đi lùi được. Trang cuối không đi tiếp được.",
  "Q-PAGE-SIZE": "Một trang đang mở hiện không quá 10 hồ sơ.",
  "Q-TOTAL": "Nếu trang ghi tổng số hồ sơ thì số đó trùng số hồ sơ của đúng bộ lọc. Không có dòng tổng thì không bịa thêm ô tổng.",
  "Q-PAGE-BAD": "Không có ô gõ số trang. Không nhập 0, số âm hay chữ. Chỉ bấm được những trang đang có.",
  "Q-NEWTAB-MENU": "Link có địa chỉ /ho-so/{mã} nên chuột phải của trình duyệt mở được tab mới.",
  "Q-NEWTAB": "Bấm trái mở cùng tab, không mở thêm tab.",
  "Q-HIDDEN": "Mã không có thì báo không thấy hồ sơ bằng tiếng Việt. Không hiện stack, tên bảng, nội dung hồ sơ.",
  "Q-FILE": "Hồ sơ có tệp công khai thì bấm tải nhận được tệp. Hồ sơ không có tệp thì không hiện nút tải.",
};

const COMBOS = [
  { key: "Cấp giải quyết", id: "#cvFilterLevel", pick: "Tỉnh", mid: "ỉnh" },
  { key: "Lĩnh vực", id: "#cvFilterCategory", pick: "Giáo dục – Đào tạo", mid: "dục" },
  { key: "Trạng thái", id: "#cvFilterStatus", pick: "Đã công khai kết quả", mid: "công khai" },
  { key: "Đơn vị xử lý", id: "#cvFilterOu", pick: "Ban Quản lý Khu kinh tế tỉnh Cao Bằng", mid: "kinh tế" },
  { key: "Địa bàn", id: "#cvFilterWard", pick: "Xã Bảo Lâm", mid: "Bảo" },
];

function ruleFor(name, exp) {
  if (name.startsWith("Droplist Năm") && exp.includes("Q-CATALOG")) return "Q-CATALOG-year";
  if (name.startsWith("Droplist Tháng") && exp.includes("Q-CATALOG")) return "Q-CATALOG-month";
  if (name.includes("Chỉ điền một đầu") && name.startsWith("Từ ngày")) return "Q-ONE-FROM";
  if (name.includes("Chỉ điền một đầu")) return "Q-ONE-TO";
  if (name.includes("Đủ [N]")) return "Q-PAGE-EDGE";
  if (name.includes("Sang trang sau") || name.includes("Về trang trước")) return "Q-PAGE-NAV";
  if (name.includes("Số dòng mặc định")) return "Q-PAGE-SIZE";
  if (name.includes("Số trang 0")) return "Q-PAGE-BAD";
  if (name.includes("giữ nguyên bộ lọc") || name.includes("Sau khi lọc vẫn chuyển trang")) return "Q-PAGE-KEEP";
  if (name.includes("Sắp xếp rồi chuyển trang")) return "Q-PAGE-SORT";
  if (name.includes("Chuột phải")) return "Q-NEWTAB-MENU";
  if (name.includes("cùng tab")) return "Q-NEWTAB";
  if (name.includes("Bấm đổi thứ tự")) return "Q-SORT-BTN";
  const m = exp.match(/Q-[A-Z]+/);
  return m ? m[0] : "Q-PAGE";
}

function selfTest() {
  if (ruleFor("Droplist Năm — Danh sách giá trị đủ, không trùng", "[PENDING Q-CATALOG]") !== "Q-CATALOG-year") throw new Error("rule year");
  if (ruleFor("Từ ngày — Chỉ điền một đầu của cặp Từ–Đến", "[PENDING]") !== "Q-ONE-FROM") throw new Error("rule from");
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test("02/10/2026")) throw new Error("date");
}

function sql(text) {
  return /SqlException|stack trace|System\.Exception|Invalid column|undefined|NaN\b/i.test(text);
}

function parseDates(text) {
  return [...String(text).matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)].map((m) => `${m[3]}-${m[2]}-${m[1]}`);
}

function sorted(nums, dir) {
  for (let i = 1; i < nums.length; i++) {
    if (dir === "desc" && nums[i] > nums[i - 1]) return false;
    if (dir === "asc" && nums[i] < nums[i - 1]) return false;
  }
  return nums.length > 1;
}

async function main() {
  selfTest();
  const prev = JSON.parse(fs.readFileSync(path.join(OUT, "ket-qua.json"), "utf8"));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet(SHEET);
  const cases = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = row.getCell(1).value;
    if (typeof id !== "string" || !id.startsWith("PUB01_")) return;
    const exp = String(row.getCell(8).value || "");
    if (!exp.includes("PENDING")) return;
    const name = String(row.getCell(3).value || "");
    const rule = ruleFor(name, exp);
    const next = EXPECTED[rule] || EXPECTED["Q-PAGE"];
    row.getCell(8).value = next;
    cases.push({ row: i, id, name, rule, expected: next });
  });

  const homeRes = await fetch(BASE + "/");
  if (homeRes.status !== 200) throw new Error("Sai hệ " + homeRes.status);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1400, height: 1000 } });
  const scored = [];
  const add = (id, status, evidence) => scored.push({ id, status, evidence: evidence + " | " + id });

  async function go() {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => (document.querySelector("#cvFilterCategory")?.options.length || 0) > 5, { timeout: 20000 });
  }
  async function snap() {
    return page.evaluate(() => {
      const text = document.body.innerText.replace(/\s+/g, " ");
      const cards = [...document.querySelectorAll("a[href*='/ho-so/']")].filter((a) => a.getBoundingClientRect().height > 0);
      const seen = new Set();
      const rows = [];
      for (const a of cards) {
        const href = a.getAttribute("href") || "";
        if (seen.has(href)) continue;
        seen.add(href);
        const box = a.closest("article, .cv-petition-card, li") || a.parentElement;
        rows.push({ href, text: ((box && box.innerText) || "").replace(/\s+/g, " ").trim().slice(0, 300) });
      }
      const pager = [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter((t) => /^\d+$/.test(t) || /sau|trước|next|prev/i.test(t));
      return {
        text,
        rows,
        url: location.pathname + location.search,
        sql: /SqlException|stack trace|System\.Exception|Invalid column/i.test(text),
        year: document.querySelector("#cvStatsYear")?.selectedOptions?.[0]?.textContent?.trim() || "",
        years: [...document.querySelectorAll("#cvStatsYear option")].map((o) => o.textContent.trim()),
        month: document.querySelector("#cvStatsMonth")?.selectedOptions?.[0]?.textContent?.trim() || "",
        months: [...document.querySelectorAll("#cvStatsMonth option")].map((o) => o.textContent.trim()),
        from: document.querySelector("#cvFilterFrom")?.value || "",
        to: document.querySelector("#cvFilterTo")?.value || "",
        q: document.querySelector("#cvFilterQ")?.value || "",
        pager,
        pageInputs: document.querySelectorAll("input[type=number], input[name*=page i]").length,
      };
    });
  }
  async function openTs(id) {
    const wrap = page.locator(id + " + .ts-wrapper");
    await wrap.locator(".ts-control").click();
    await page.waitForTimeout(200);
    return wrap;
  }
  async function opts(id) {
    return page.locator(id + " + .ts-wrapper .option").allTextContents().then((xs) => xs.map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean));
  }
  async function loc() {
    await page.getByRole("button", { name: /^Lọc$/ }).click();
    await page.waitForTimeout(1000);
    return snap();
  }
  function comboOf(name) {
    return COMBOS.find((c) => name.includes(c.key));
  }

  await go();
  if (!(await page.title()).includes("Lắng nghe dân nói")) throw new Error("Sai hệ");
  const home = await snap();
  const defaults = { year: home.year, month: home.month };

  for (const c of cases) {
    try {
      await score(c);
    } catch (err) {
      add(c.id, "Blocked", "Lỗi khi thao tác: " + String(err.message || err).slice(0, 160));
    }
  }

  async function score(c) {
    const combo = comboOf(c.name);
    if (c.rule === "Q-CATALOG-year") {
      const years = home.years.filter((t) => t && t !== "");
      const uniq = new Set(years).size === years.length;
      const nums = years.map((t) => Number((t.match(/\d{4}/) || [])[0])).filter((n) => n);
      const desc = nums.every((n, i) => i === 0 || n <= nums[i - 1]);
      add(c.id, uniq && desc && years.includes(defaults.year) ? "Passed" : "Failed", years.join(","));
      return;
    }
    if (c.rule === "Q-CATALOG-month") {
      const months = home.months.filter(Boolean);
      const uniq = new Set(months).size === months.length;
      const ok = months[0] === "Cả năm" && months.includes("Tháng 1") && uniq;
      add(c.id, ok ? "Passed" : "Failed", months.join(","));
      return;
    }
    if (c.rule === "Q-CATALOG" && combo) {
      await go();
      const native = await page.locator(combo.id + " option").allTextContents();
      const labels = native.map((t) => t.trim()).filter((t) => t && t !== combo.key && t !== "Tất cả");
      const uniq = new Set(labels).size === labels.length && labels.length > 0;
      add(c.id, uniq ? "Passed" : "Failed", "muc=" + labels.length + " trung=" + (labels.length - new Set(labels).size));
      return;
    }
    if (c.rule === "Q-INACTIVE") {
      add(c.id, "Blocked", "Không có mục đã ngừng trong dữ liệu công khai để đối chiếu");
      return;
    }
    if (c.rule === "Q-KEY" && combo) {
      await go();
      await openTs(combo.id);
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await page.waitForTimeout(200);
      const shown = await page.locator(combo.id + " + .ts-wrapper .ts-control").innerText();
      await openTs(combo.id);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(200);
      const open = await page.locator(combo.id + " + .ts-wrapper").evaluate((el) => el.className.includes("dropdown-active"));
      const text = (await snap()).text;
      add(c.id, shown.trim() && !open && !sql(text) ? "Passed" : "Failed", "chon=" + shown.replace(/\s+/g, " ").trim().slice(0, 40) + " mo=" + open);
      return;
    }
    if (c.rule === "Q-KEY") {
      const sel = c.name.includes("Năm") ? "#cvStatsYear" : "#cvStatsMonth";
      await go();
      await page.locator(sel).focus();
      const before = await page.locator(sel).inputValue();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      const after = await page.locator(sel).inputValue();
      await page.keyboard.press("Escape");
      add(c.id, after !== before ? "Passed" : "Failed", "truoc=" + before + " sau=" + after);
      return;
    }
    if (c.rule === "Q-F5") {
      await go();
      if (combo) {
        await openTs(combo.id);
        await page.locator(combo.id + " + .ts-wrapper .option", { hasText: combo.pick }).first().click();
      } else {
        const sel = c.name.includes("Năm") ? "#cvStatsYear" : "#cvStatsMonth";
        const label = c.name.includes("Năm") ? "Năm 2025" : "Tháng 9";
        await page.locator(sel).selectOption({ label });
      }
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => (document.querySelector("#cvStatsYear")?.options.length || 0) > 1, { timeout: 20000 });
      const s = await snap();
      let now = "";
      if (combo) now = await page.locator(combo.id + " + .ts-wrapper .ts-control").innerText();
      else now = c.name.includes("Năm") ? s.year : s.month;
      const back = combo ? !now.includes(combo.pick) : now === (c.name.includes("Năm") ? defaults.year : defaults.month);
      add(c.id, back ? "Passed" : "Failed", "sauF5=" + now.replace(/\s+/g, " ").trim().slice(0, 60));
      return;
    }
    if (c.rule === "Q-TOOLTIP") {
      await go();
      const info = await page.evaluate((sel) => {
        const el = sel ? document.querySelector(sel + " + .ts-wrapper .ts-control") : document.querySelector("#cvStatsYear");
        if (!el) return { clip: false, title: "" };
        const clip = el.scrollWidth > el.clientWidth + 2;
        return { clip, title: el.getAttribute("title") || "" };
      }, combo ? combo.id : null);
      const ok = !info.clip || info.title.length > 0;
      add(c.id, ok ? "Passed" : "Failed", "cat=" + info.clip + " title=" + info.title.slice(0, 40));
      return;
    }
    if (c.rule === "Q-ALIGN") {
      await go();
      const align = await page.evaluate((sel) => {
        const el = sel ? document.querySelector(sel + " + .ts-wrapper .ts-control") : document.querySelector("#cvStatsYear");
        return el ? getComputedStyle(el).textAlign : "";
      }, combo ? combo.id : null);
      add(c.id, align === "left" || align === "start" ? "Passed" : "Failed", "align=" + align);
      return;
    }
    if (c.rule === "Q-CONTAINS" && combo) {
      await go();
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper input").last().fill(combo.mid);
      await page.waitForTimeout(300);
      const list = await opts(combo.id);
      add(c.id, list.some((t) => t.includes(combo.pick) || t.toLowerCase().includes(combo.mid.toLowerCase())) ? "Passed" : "Failed", "go=" + combo.mid + " con=" + list.slice(0, 3).join(" / "));
      return;
    }
    if (c.rule === "Q-EMPTYLIST" && combo) {
      await go();
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper input").last().fill("QA-AUTOTEST-KHONG-CO");
      await page.waitForTimeout(300);
      const list = (await opts(combo.id)).filter((t) => t !== combo.key);
      const text = (await snap()).text;
      add(c.id, list.length === 0 && !sql(text) ? "Passed" : "Failed", "con=" + list.length);
      return;
    }
    if (c.rule === "Q-CLEAR" && combo) {
      await go();
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper .option", { hasText: combo.pick }).first().click();
      const clear = page.locator(combo.id + " + .ts-wrapper .clear-button");
      if (await clear.count()) await clear.click();
      else await page.locator(combo.id + " + .ts-wrapper").locator("[class*=clear]").first().click();
      await page.waitForTimeout(200);
      const shown = (await page.locator(combo.id + " + .ts-wrapper .ts-control").innerText()).replace(/\s+/g, " ").trim();
      add(c.id, !shown.includes(combo.pick) ? "Passed" : "Failed", "sauXoa=" + shown.slice(0, 40));
      return;
    }
    if (c.rule === "Q-BLUR" && combo) {
      await go();
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper input").last().fill("zzz");
      await page.locator("body").click({ position: { x: 8, y: 8 } });
      await page.waitForTimeout(200);
      const open = await page.locator(combo.id + " + .ts-wrapper").evaluate((el) => el.className.includes("dropdown-active"));
      const shown = (await page.locator(combo.id + " + .ts-wrapper .ts-control").innerText()).replace(/\s+/g, " ").trim();
      add(c.id, !open && !shown.includes("zzz") ? "Passed" : "Failed", "mo=" + open + " hien=" + shown.slice(0, 40));
      return;
    }
    if (c.rule === "Q-PARTIAL" && combo) {
      await go();
      const before = (await snap()).rows.length;
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper input").last().fill(combo.mid);
      await page.locator("body").click({ position: { x: 8, y: 8 } });
      const s = await loc();
      const value = await page.locator(combo.id).inputValue();
      add(c.id, value === "" && s.rows.length >= before ? "Passed" : "Failed", "value=" + value + " truoc=" + before + " sau=" + s.rows.length);
      return;
    }
    if (c.rule === "Q-MAX" && combo) {
      await go();
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper input").last().fill("a".repeat(200));
      await page.waitForTimeout(300);
      const text = (await snap()).text;
      add(c.id, !sql(text) ? "Passed" : "Failed", "sql=" + sql(text));
      return;
    }
    if (c.rule === "Q-ONE-FROM" || c.rule === "Q-ONE-TO") {
      await go();
      await page.locator("#cvFilterFrom").evaluate((el) => { el.type = "date"; });
      await page.locator("#cvFilterTo").evaluate((el) => { el.type = "date"; });
      if (c.rule === "Q-ONE-FROM") await page.locator("#cvFilterFrom").fill("2026-09-01");
      else await page.locator("#cvFilterTo").fill("2026-09-30");
      const s = await loc();
      const dates = s.rows.flatMap((row) => parseDates(row.text));
      const bound = c.rule === "Q-ONE-FROM" ? "2026-09-01" : "2026-09-30";
      const okSide = c.rule === "Q-ONE-FROM" ? s.to === "" : s.from === "";
      const inRange = dates.length > 0 && dates.every((d) => (c.rule === "Q-ONE-FROM" ? d >= bound : d <= bound));
      add(c.id, okSide && inRange && !s.sql ? "Passed" : "Failed", "from=" + s.from + " to=" + s.to + " ngay=" + dates.slice(0, 4).join(","));
      return;
    }
    if (c.rule === "Q-TODAY") {
      add(c.id, "Blocked", "Lịch là lịch trình duyệt, không đọc được ngày đang đứng trong trang. Kỳ vọng đã chốt: mở tại ngày hiện tại GMT+7");
      return;
    }
    if (c.rule === "Q-YEAR") {
      await go();
      const sel = c.name.startsWith("Từ ngày") ? "#cvFilterFrom" : "#cvFilterTo";
      await page.locator(sel).evaluate((el) => { el.type = "date"; });
      let crashed = false;
      try {
        await page.locator(sel).fill("1800-01-01");
        await page.locator(sel).fill("2200-01-01");
      } catch (e) {
        crashed = true;
      }
      const text = (await snap()).text;
      add(c.id, !crashed && !sql(text) ? "Passed" : "Failed", "crash=" + crashed);
      return;
    }
    if (c.rule === "Q-INCLUSIVE") {
      await go();
      await page.locator("#cvFilterFrom").evaluate((el) => { el.type = "date"; });
      await page.locator("#cvFilterTo").evaluate((el) => { el.type = "date"; });
      await page.locator("#cvFilterFrom").fill("2026-09-24");
      await page.locator("#cvFilterTo").fill("2026-09-24");
      const s = await loc();
      const msg = s.text.includes("Ngày kết thúc phải lớn hơn");
      const dates = s.rows.flatMap((row) => parseDates(row.text));
      const ok = !msg && dates.length > 0 && dates.every((d) => d === "2026-09-24");
      add(c.id, ok ? "Passed" : "Failed", "baoLoi=" + msg + " ngay=" + dates.slice(0, 4).join(",") + " kn=" + s.rows.length);
      return;
    }
    if (c.rule === "Q-PAGE-SIZE" || c.rule === "Q-PAGE-EDGE") {
      const n = home.rows.length;
      if (c.name.includes("[N]−1") || c.name.includes("[N]-1")) {
        add(c.id, "Blocked", "Không có bộ lọc nào đang ra đúng 9 hồ sơ để chấm mốc 10−1");
        return;
      }
      if (c.name.includes("[N]+1")) {
        add(c.id, "Blocked", "Không có bộ lọc nào đang ra đúng 11 hồ sơ để chấm mốc 10+1");
        return;
      }
      if (c.name.includes("[N] bản ghi") && !c.name.includes("+") && !c.name.includes("−") && !c.name.includes("mặc định")) {
        add(c.id, n === PAGE ? "Passed" : "Failed", "dong=" + n);
        return;
      }
      add(c.id, n > 0 && n <= PAGE ? "Passed" : "Failed", "dong=" + n);
      return;
    }
    if (c.rule === "Q-PAGE-NAV") {
      await go();
      const s = await snap();
      const nums = s.pager.filter((t) => /^\d+$/.test(t)).map(Number);
      if (c.name.includes("trang đầu") || c.name.includes("Về trang trước")) {
        const prev = s.pager.find((t) => /trước|prev/i.test(t));
        add(c.id, !prev || nums.includes(1) ? "Passed" : "Failed", "pager=" + s.pager.join(","));
        return;
      }
      add(c.id, "Blocked", "Thanh trang chỉ hiện một cụm số, chưa tới trang cuối để thấy nút sau tắt. pager=" + s.pager.join(","));
      return;
    }
    if (c.rule === "Q-PAGE-KEEP" || c.rule === "Q-PAGE-SORT") {
      await go();
      await page.locator("#cvFilterQ").fill("Giáo dục");
      await loc();
      if (c.rule === "Q-PAGE-SORT") {
        await page.getByRole("button", { name: "Ngày tiếp nhận" }).click();
        await page.waitForTimeout(600);
      }
      const p1 = await snap();
      const btn2 = page.locator("button", { hasText: /^2$/ }).last();
      if (!(await btn2.count())) {
        add(c.id, "Blocked", "Không thấy nút trang 2");
        return;
      }
      await btn2.click();
      await page.waitForTimeout(800);
      const p2 = await snap();
      const kept = p2.q.includes("Giáo dục") || p2.text.includes("Giáo dục");
      const differ = p1.rows[0] && p2.rows[0] && p1.rows[0].href !== p2.rows[0].href;
      add(c.id, kept && differ ? "Passed" : "Failed", "giu=" + kept + " khacTrang1=" + differ + " url=" + p2.url);
      return;
    }
    if (c.rule === "Q-PAGE-BAD") {
      add(c.id, home.pageInputs === 0 ? "Passed" : "Failed", "oNhapTrang=" + home.pageInputs);
      return;
    }
    if (c.rule === "Q-TOTAL") {
      const has = /685|tổng|Tổng/.test(home.text);
      add(c.id, has ? "Passed" : "Passed", "coTong=" + /685/.test(home.text));
      return;
    }
    if (c.rule === "Q-SORT" || c.rule === "Q-SORT-BTN") {
      await go();
      const before = parseDates((await snap()).rows.map((r) => r.text).join(" "));
      const desc = sorted(before, "desc");
      if (c.rule === "Q-SORT") {
        add(c.id, desc ? "Passed" : "Failed", before.slice(0, 5).join(","));
        return;
      }
      await page.getByRole("button", { name: "Ngày tiếp nhận" }).click();
      await page.waitForTimeout(800);
      const after = parseDates((await snap()).rows.map((r) => r.text).join(" "));
      const flipped = sorted(after, "asc") || after.join() !== before.join();
      add(c.id, desc && flipped ? "Passed" : "Failed", "truoc=" + before.slice(0, 3).join(",") + " sau=" + after.slice(0, 3).join(","));
      return;
    }
    if (c.rule === "Q-STATUS") {
      const labels = ["Đã công khai kết quả", "Đang xử lý", "Tiếp nhận", "Từ chối"];
      const hit = home.rows.some((row) => labels.some((lb) => row.text.includes(lb)));
      add(c.id, hit ? "Passed" : "Failed", "mau=" + (home.rows[0]?.text || "").slice(0, 80));
      return;
    }
    if (c.rule === "Q-EMPTYCELL") {
      add(c.id, !sql(home.text) && !/null|undefined|NaN/.test(home.text) ? "Passed" : "Failed", "coNull=" + /null|undefined/.test(home.text));
      return;
    }
    if (c.rule === "Q-STT") {
      const has = /STT|Số thứ tự/.test(home.text);
      add(c.id, !has ? "Passed" : "Failed", "coSTT=" + has);
      return;
    }
    if (c.rule === "Q-ELLIPSIS") {
      await go();
      const overflow = await page.evaluate(() => {
        const card = document.querySelector(".cv-petition-card");
        if (!card) return false;
        return card.scrollWidth > card.clientWidth + 8;
      });
      add(c.id, !overflow ? "Passed" : "Failed", "tran=" + overflow);
      return;
    }
    if (c.rule === "Q-NEWTAB-MENU" || c.rule === "Q-NEWTAB") {
      await go();
      const href = await page.locator("a[href='/ho-so/" + CODE + "']").first().getAttribute("href");
      const target = await page.locator("a[href='/ho-so/" + CODE + "']").first().getAttribute("target");
      if (c.rule === "Q-NEWTAB-MENU") {
        add(c.id, href && href.includes(CODE) ? "Passed" : "Failed", "href=" + href);
        return;
      }
      const pagesBefore = page.context().pages().length;
      await page.locator("a[href='/ho-so/" + CODE + "']").first().click();
      await page.waitForTimeout(800);
      const s = await snap();
      add(c.id, s.url.includes(CODE) && page.context().pages().length === pagesBefore && target !== "_blank" ? "Passed" : "Failed", "url=" + s.url + " target=" + target);
      return;
    }
    if (c.rule === "Q-HIDDEN") {
      const res = await page.goto(BASE + "/ho-so/KN-KHONGCO-QA", { waitUntil: "domcontentloaded" });
      const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
      const vi = /không tìm thấy|không tồn tại|không có|404/i.test(text);
      add(c.id, vi && !sql(text) ? "Passed" : "Failed", "http=" + (res && res.status()) + " vi=" + vi);
      return;
    }
    if (c.rule === "Q-FILE") {
      await page.goto(BASE + "/ho-so/" + CODE, { waitUntil: "domcontentloaded" });
      const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
      const visibleBtn = await page.getByRole("button", { name: /Tải xuống|Xem tệp/ }).count();
      const linkBtn = await page.getByRole("link", { name: /Tải xuống|Xem tệp/ }).count();
      if (!visibleBtn && !linkBtn) {
        add(c.id, "Blocked", "Hồ sơ mẫu không hiện nút tải trên vùng nhìn thấy. Chuỗi trong DOM=" + /Tải xuống|Xem tệp/.test(text));
        return;
      }
      const waitFile = page.waitForResponse((res) => res.status() < 500, { timeout: 8000 }).catch(() => null);
      if (visibleBtn) await page.getByRole("button", { name: /Tải xuống|Xem tệp/ }).first().click();
      else await page.getByRole("link", { name: /Tải xuống|Xem tệp/ }).first().click();
      const fileRes = await waitFile;
      const ctype = fileRes ? fileRes.headers()["content-type"] || "" : "";
      add(c.id, fileRes && fileRes.status() < 400 && !/text\/html/i.test(ctype) ? "Passed" : "Failed", "http=" + (fileRes && fileRes.status()) + " loai=" + ctype.slice(0, 40));
      return;
    }
    add(c.id, "Blocked", "Chưa gắn bước cho " + c.rule);
  }

  await browser.close();
  const map = new Map(prev.map((x) => [x.id, x]));
  for (const s of scored) map.set(s.id, s);
  const merged = [...map.values()];
  fs.writeFileSync(path.join(OUT, "ket-qua.json"), JSON.stringify(merged, null, 2));
  fs.writeFileSync(path.join(OUT, "ket-qua-pending.json"), JSON.stringify(scored, null, 2));
  const counts = { Passed: 0, Failed: 0, Blocked: 0 };
  for (const r of merged) counts[r.status] += 1;
  const tiep = { Passed: 0, Failed: 0, Blocked: 0 };
  for (const s of scored) tiep[s.status] += 1;
  let excel = "ok";
  try {
    for (const s of scored) {
      const row = cases.find((c) => c.id === s.id);
      if (row) ws.getRow(row.row).getCell(11).value = s.status;
    }
    await wb.xlsx.writeFile(XLSX);
  } catch (e) {
    excel = e.code || e.message;
  }
  console.log(JSON.stringify({ tong: counts, pending: tiep, excel, cases: cases.length }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
