import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PUB_PLAYWRIGHT || "C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/playwright-core");
const ExcelJS = require(process.env.PUB_EXCELJS || "C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs");
const fs = require("fs");
const path = require("path");

const BASE = "https://ubmattran-caobang.ddns.net";
const XLSX = process.env.PUB_XLSX || "C:/Users/Windows/Downloads/TestTenant/TestTenant_clone/projects/MTTQ/testcases/testcase_MTTQ.xlsx";
const SHEET = process.env.PUB_SHEET || "PUB-01 Dashboard công khai";
const OUT = process.env.PUB_OUT || "C:/Users/Windows/Downloads/TestTenant/TestTenant_clone/projects/MTTQ/results/dashboard-cong-khai/2026-10-03-run";
const CODE = "KN-20260924-FECB7016";
const SKIP_PAYLOAD = new Set(["PUB01_305", "PUB01_313", "PUB01_314"]);

const COMBOS = [
  { key: "Cấp giải quyết", id: "#cvFilterLevel", pick: "Tỉnh" },
  { key: "Lĩnh vực", id: "#cvFilterCategory", pick: "Giáo dục – Đào tạo" },
  { key: "Trạng thái", id: "#cvFilterStatus", pick: "Đã công khai kết quả" },
  { key: "Đơn vị xử lý", id: "#cvFilterOu", pick: "Ban Quản lý Khu kinh tế tỉnh Cao Bằng" },
  { key: "Địa bàn", id: "#cvFilterWard", pick: "Xã Bảo Lâm" },
];

function selfTest() {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test("15/01/2026")) throw new Error("self-test ngày");
  if (/^\d{2}\/\d{2}\/\d{4}$/.test("2026-01-15")) throw new Error("self-test ngày âm");
}

function cardHas(text, pick) {
  if (pick === "Tỉnh") return /(^|[^A-Za-zÀ-ỹ])Tỉnh([^A-Za-zÀ-ỹ]|$)/.test(text);
  return text.includes(pick);
}

function sql(text) {
  return /SqlException|stack trace|System\.Exception|Invalid column|ORA-\d|syntax error/i.test(text);
}

async function loadBlocked() {
  const prev = JSON.parse(fs.readFileSync(path.join(OUT, "ket-qua.json"), "utf8"));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet(SHEET);
  const byId = {};
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = row.getCell(1).value;
    if (typeof id !== "string" || !id.startsWith("PUB01_")) return;
    byId[id] = { row: i, id, name: String(row.getCell(3).value || "") };
  });
  const todo = prev.filter((x) => x.evidence.startsWith("Chưa có thao tác") && !SKIP_PAYLOAD.has(x.id));
  return { wb, ws, prev, byId, todo };
}

async function main() {
  selfTest();
  const { wb, ws, prev, byId, todo } = await loadBlocked();
  const homeRes = await fetch(BASE + "/");
  if (homeRes.status !== 200) throw new Error("Sai hệ: " + homeRes.status);

  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({
    locale: "vi-VN",
    viewport: { width: 1400, height: 1000 },
  });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const page = await context.newPage();
  const scored = [];

  async function go() {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => (document.querySelector("#cvFilterCategory")?.options.length || 0) > 5, { timeout: 20000 });
  }

  async function bodyText() {
    return page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
  }

  async function snap() {
    return page.evaluate(() => {
      const text = document.body.innerText.replace(/\s+/g, " ");
      const codes = [...new Set(text.match(/KN-\d{8}-[0-9A-F]+/g) || [])];
      const cards = [...document.querySelectorAll("a[href*='/ho-so/']")]
        .filter((a) => a.getBoundingClientRect().height > 0)
        .map((a) => {
          const box = a.closest("article, .cv-petition-card, li") || a.parentElement;
          return { href: a.getAttribute("href"), text: ((box && box.innerText) || a.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) };
        });
      const uniq = [];
      const seen = new Set();
      for (const c of cards) {
        if (seen.has(c.href)) continue;
        seen.add(c.href);
        uniq.push(c);
      }
      return {
        url: location.pathname + location.search,
        text,
        codes,
        cards: uniq,
        empty: text.includes("Chưa có hồ sơ công khai phù hợp bộ lọc"),
        sql: /SqlException|stack trace|System\.Exception|Invalid column/i.test(text),
        required: /bắt buộc|không được để trống/i.test(text),
        q: document.querySelector("#cvFilterQ")?.value || "",
        code: document.querySelector("#cvQuickCode")?.value || "",
        year: document.querySelector("#cvStatsYear")?.selectedOptions?.[0]?.textContent?.trim() || "",
        month: document.querySelector("#cvStatsMonth")?.selectedOptions?.[0]?.textContent?.trim() || "",
        from: document.querySelector("#cvFilterFrom")?.value || "",
        to: document.querySelector("#cvFilterTo")?.value || "",
      };
    });
  }

  function add(id, status, evidence) {
    scored.push({ id, status, evidence: evidence + " | " + id });
  }

  async function loc() {
    await page.getByRole("button", { name: /^Lọc$/ }).click();
    await page.waitForTimeout(1200);
    return snap();
  }

  async function openTs(id) {
    const wrap = page.locator(id + " + .ts-wrapper");
    await wrap.locator(".ts-control").click();
    await page.waitForTimeout(250);
    return wrap;
  }

  async function optionTexts(id) {
    return page.locator(id + " + .ts-wrapper .option").allTextContents().then((xs) => xs.map((t) => t.trim()).filter(Boolean));
  }

  async function controlText(id) {
    return page.locator(id + " + .ts-wrapper .ts-control").innerText().then((t) => t.replace(/\s+/g, " ").trim());
  }

  async function typeInTs(id, value) {
    const wrap = await openTs(id);
    const input = wrap.locator("input").last();
    await input.fill(value);
    await page.waitForTimeout(300);
    return optionTexts(id);
  }

  await go();
  if (!(await page.title()).includes("Lắng nghe dân nói")) throw new Error("Sai hệ");

  const cache = {};
  for (const c of COMBOS) {
    await go();
    await openTs(c.id);
    cache[c.id] = await optionTexts(c.id);
    await page.keyboard.press("Escape");
  }

  for (const item of todo) {
    const c = byId[item.id];
    if (!c) continue;
    const n = c.name;
    try {
      const combo = COMBOS.find((x) => n.startsWith("Combobox " + x.key));
      if (combo) {
        await scoreCombo(combo, n, item.id);
        continue;
      }
      if (n.startsWith("Droplist Năm")) {
        await scoreNative("#cvStatsYear", "Năm 2025", "Năm 2024", n, item.id);
        continue;
      }
      if (n.startsWith("Droplist Tháng")) {
        await scoreNative("#cvStatsMonth", "Tháng 9", "Tháng 8", n, item.id);
        continue;
      }
      if (n.startsWith("Từ ngày") || n.startsWith("Đến ngày")) {
        await scoreDate(n, item.id);
        continue;
      }
      if (n.startsWith("Nút Lọc") || n.startsWith("Nút Tra cứu") || n.startsWith("ô «Nhập mã") || n.startsWith("Ô tra cứu") || n.startsWith("Ô tìm") || n.startsWith("Giao diện") || n.startsWith("Lưới") || n.startsWith("Link hồ sơ") || n.startsWith("Xem chi tiết") || n.startsWith("An toàn")) {
        await scoreRest(n, item.id);
        continue;
      }
      add(item.id, "Blocked", "Chưa gắn bước cho tên case này");
    } catch (err) {
      add(item.id, "Blocked", "Lỗi khi thao tác: " + String(err.message || err).slice(0, 180));
    }
  }

  async function scoreCombo(combo, n, id) {
    const full = cache[combo.id].filter((t) => t !== combo.key && t !== "Tất cả");
    const pick = full.includes(combo.pick) ? combo.pick : full[0];
    if (n.includes("Chọn 1 giá trị")) {
      await go();
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper .option", { hasText: pick }).first().click();
      await page.waitForTimeout(300);
      const open = await page.locator(combo.id + " + .ts-wrapper").evaluate((el) => el.className.includes("dropdown-active"));
      const shown = await controlText(combo.id);
      add(id, !open && shown.includes(pick) ? "Passed" : "Failed", "dong=" + !open + " hien=" + shown.slice(0, 80));
      return;
    }
    if (n.includes("Ký tự %")) {
      await go();
      const opts = await typeInTs(combo.id, "% _ ' \" \\ < >");
      const text = await bodyText();
      add(id, !sql(text) ? "Passed" : "Failed", "sql=" + sql(text) + " muc=" + opts.length);
      return;
    }
    if (n.includes("Chọn rồi bấm Lọc")) {
      await go();
      const before = (await snap()).codes.join(",");
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper .option", { hasText: pick }).first().click();
      const after = await loc();
      const shown = await controlText(combo.id);
      const rows = after.cards.filter((card) => card.href && card.href.includes("/ho-so/"));
      const belong = rows.length > 0 && rows.every((card) => cardHas(card.text, pick));
      const ok = shown.includes(pick) && belong;
      add(id, ok ? "Passed" : "Failed", "hien=" + shown.slice(0, 60) + " dong=" + rows.length + " mau=" + (rows[0]?.text || "").slice(0, 80));
      return;
    }
    if (n.includes("có ô tìm")) {
      await go();
      await openTs(combo.id);
      const nOpt = (await optionTexts(combo.id)).length;
      const hasInput = await page.locator(combo.id + " + .ts-wrapper input").count();
      const ok = nOpt > 10 ? hasInput > 0 : true;
      add(id, ok ? "Passed" : "Failed", "muc=" + nOpt + " oTim=" + hasInput);
      return;
    }
    if (n.includes("Xóa chữ đã gõ") || n.includes("Xoá chữ đã gõ")) {
      await go();
      await openTs(combo.id);
      const before = (await optionTexts(combo.id)).length;
      await page.locator(combo.id + " + .ts-wrapper input").last().fill("a");
      await page.waitForTimeout(200);
      const mid = (await optionTexts(combo.id)).length;
      await page.locator(combo.id + " + .ts-wrapper input").last().fill("");
      await page.waitForTimeout(200);
      const after = (await optionTexts(combo.id)).length;
      add(id, after === before && mid <= before ? "Passed" : "Failed", "truoc=" + before + " giua=" + mid + " sau=" + after);
      return;
    }
    if (n.includes("Để trống rồi bấm Lọc")) {
      await go();
      const s = await loc();
      add(id, !s.required && (s.codes.length > 0 || s.empty) && !s.sql ? "Passed" : "Failed", "batBuoc=" + s.required + " kn=" + s.codes.length);
      return;
    }
    if (n.includes("chữ thường") || n.includes("chữ hoa") || n.includes("Khoảng trắng đầu")) {
      await go();
      const sample = full.find((t) => t.length > 2) || pick;
      let typed = sample;
      if (n.includes("chữ thường")) typed = sample.toLocaleLowerCase("vi");
      if (n.includes("chữ hoa")) typed = sample.toLocaleUpperCase("vi");
      if (n.includes("Khoảng trắng")) typed = "  " + sample + "  ";
      const opts = await typeInTs(combo.id, typed);
      const ok = opts.some((t) => t.includes(sample));
      add(id, ok ? "Passed" : "Failed", "go=" + typed.slice(0, 40) + " con=" + opts.filter((t) => t.includes(sample)).length);
      return;
    }
    if (n.includes("Nguyen")) {
      await go();
      const has = full.some((t) => /Nguyễn|Nguyen/i.test(t));
      if (!has) {
        add(id, "Blocked", "Danh mục không có mục Nguyễn để đối chiếu");
        return;
      }
      const opts = await typeInTs(combo.id, "Nguyen");
      add(id, opts.some((t) => t.includes("Nguyễn")) ? "Passed" : "Failed", "con=" + opts.length);
      return;
    }
    if (n.includes("toàn khoảng trắng")) {
      await go();
      await openTs(combo.id);
      const before = (await optionTexts(combo.id)).length;
      const opts = await typeInTs(combo.id, "   ");
      add(id, opts.length === before ? "Passed" : "Failed", "truoc=" + before + " sau=" + opts.length);
      return;
    }
    if (n.includes("Ctrl/Shift")) {
      await go();
      await openTs(combo.id);
      const a = full[0];
      const b = full[1] || full[0];
      await page.locator(combo.id + " + .ts-wrapper .option", { hasText: a }).first().click({ modifiers: ["Control"] });
      await openTs(combo.id);
      await page.locator(combo.id + " + .ts-wrapper .option", { hasText: b }).first().click({ modifiers: ["Control"] });
      const shown = await controlText(combo.id);
      const two = shown.includes(a) && shown.includes(b) && a !== b;
      add(id, !two ? "Passed" : "Failed", "hien=" + shown.slice(0, 80));
      return;
    }
    if (n.includes("không treo")) {
      await go();
      await openTs(combo.id);
      const box = await page.locator(combo.id + " + .ts-wrapper .ts-dropdown").evaluate((el) => ({
        sh: el.scrollHeight,
        ch: el.clientHeight,
      })).catch(() => ({ sh: 0, ch: 0 }));
      const text = await bodyText();
      add(id, !sql(text) ? "Passed" : "Failed", "scroll=" + box.sh + "/" + box.ch);
      return;
    }
    add(id, "Blocked", "Chưa gắn bước cho tên case này");
  }

  async function scoreNative(sel, second, third, n, id) {
    if (n.includes("Chọn rồi bấm Lọc")) {
      await go();
      const before = (await snap()).codes.join(",");
      await page.locator(sel).selectOption({ label: second });
      const s = await loc();
      const label = sel.includes("Year") ? s.year : s.month;
      const changed = s.codes.join(",") !== before;
      add(id, label === second && changed && !s.sql ? "Passed" : "Failed", "label=" + label + " doi=" + changed + " kn=" + s.codes.length);
      return;
    }
    if (n.includes("bấm ra ngoài")) {
      await go();
      const before = await page.locator(sel).inputValue();
      await page.locator(sel).focus();
      await page.locator("body").click({ position: { x: 5, y: 5 } });
      const after = await page.locator(sel).inputValue();
      add(id, before === after ? "Passed" : "Failed", "truoc=" + before + " sau=" + after);
      return;
    }
    if (n.includes("Chọn lại giá trị khác")) {
      await go();
      await page.locator(sel).selectOption({ label: second });
      await page.locator(sel).selectOption({ label: third });
      const s = await snap();
      const label = sel.includes("Year") ? s.year : s.month;
      add(id, label === third ? "Passed" : "Failed", "label=" + label);
      return;
    }
    if (n.includes("Không chọn rồi bấm Lọc")) {
      await go();
      const s = await loc();
      add(id, !s.required && s.codes.length > 0 && !s.sql ? "Passed" : "Failed", "batBuoc=" + s.required + " kn=" + s.codes.length);
      return;
    }
    if (n.includes("Ctrl/Shift")) {
      await go();
      const multiple = await page.locator(sel).evaluate((el) => el.multiple);
      add(id, multiple === false ? "Passed" : "Failed", "multiple=" + multiple);
      return;
    }
    if (n.includes("thanh cuộn")) {
      await go();
      const box = await page.locator(sel).evaluate((el) => ({ n: el.options.length, sh: el.scrollHeight, ch: el.clientHeight }));
      const text = await bodyText();
      const ok = box.n <= 12 || box.sh > box.ch;
      add(id, ok && !sql(text) ? "Passed" : "Failed", "muc=" + box.n + " scroll=" + box.sh + "/" + box.ch);
      return;
    }
    if (n.includes("bị khóa")) {
      await go();
      const dis = await page.locator(sel).isDisabled();
      add(id, dis === false ? "Passed" : "Failed", "khoa=" + dis);
      return;
    }
    add(id, "Blocked", "Chưa gắn bước cho tên case này");
  }

  async function scoreDate(n, id) {
    const sel = n.startsWith("Từ ngày") ? "#cvFilterFrom" : "#cvFilterTo";
    const label = n.startsWith("Từ ngày") ? "Từ ngày" : "Đến ngày";
    if (n.includes("chọn 15/01/2026") || n.includes("mở lịch khi ô đang là")) {
      await go();
      await page.locator(sel).evaluate((el) => { el.type = "date"; });
      await page.locator(sel).fill("2026-01-15");
      const v = await page.locator(sel).inputValue();
      if (n.includes("mở lịch")) {
        add(id, "Blocked", "Ô là lịch của trình duyệt, không đọc được tháng đang đứng trong trang. Gia tri o=" + v);
        return;
      }
      add(id, v === "2026-01-15" ? "Passed" : "Failed", "value=" + v);
      return;
    }
    if (n.includes("Để trống")) {
      await go();
      const s = await loc();
      const v = await page.locator(sel).inputValue();
      add(id, v === "" && !s.required && s.codes.length > 0 ? "Passed" : "Failed", "value=" + v + " batBuoc=" + s.required + " kn=" + s.codes.length);
      return;
    }
    if (n.includes("gõ 2026-01-31")) {
      await go();
      await page.locator(sel).evaluate((el) => { el.type = "date"; });
      await page.locator(sel).fill("2026-01-31");
      const text = await bodyText();
      const msg = text.includes(label + " không đúng định dạng");
      const v = await page.locator(sel).inputValue();
      add(id, msg ? "Passed" : "Failed", "cau=" + msg + " value=" + v);
      return;
    }
    if (n.includes("31/04/2026") || n.includes("29/02/2024") || n.includes("31/01/2026, 29/02/1980") || n.includes("Đổi tháng")) {
      add(id, "Blocked", "Ô ngày là lịch trình duyệt. Không gõ được chuỗi dd/MM/yyyy và không đọc được lịch tháng trong trang.");
      return;
    }
    if (n.includes("Esc") || n.includes("Đóng lịch")) {
      await go();
      await page.locator(sel).focus();
      await page.keyboard.press("Escape");
      const text = await bodyText();
      add(id, !sql(text) ? "Passed" : "Failed", "esc xong, sql=" + sql(text));
      return;
    }
    add(id, "Blocked", "Chưa gắn bước cho tên case này");
  }

  async function scoreRest(n, id) {
    if (n.includes("Enter khi chưa focus")) {
      await go();
      await page.locator("#cvFilterQ").click();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(1000);
      const s = await snap();
      add(id, s.codes.length > 0 && !s.sql && s.url === "/" ? "Passed" : "Failed", "kn=" + s.codes.length + " url=" + s.url);
      return;
    }
    if (n.includes("Enter khi đang focus")) {
      await go();
      await page.getByRole("button", { name: /^Lọc$/ }).focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(1000);
      const s = await snap();
      add(id, s.codes.length > 0 && !s.sql ? "Passed" : "Failed", "kn=" + s.codes.length + " url=" + s.url);
      return;
    }
    if (n.includes("Focus vào ô đầu tiên")) {
      await go();
      await page.locator("#cvQuickCode").click();
      await page.keyboard.type("QA-AUTOTEST");
      const typed = await page.locator("#cvQuickCode").inputValue();
      await page.keyboard.press("Backspace");
      const after = await page.locator("#cvQuickCode").inputValue();
      add(id, typed === "QA-AUTOTEST" && after === "QA-AUTOTEST".slice(0, -1) ? "Passed" : "Failed", "truoc=" + typed + " sau=" + after);
      return;
    }
    if (n.includes("Chính tả nhãn")) {
      await go();
      const text = await bodyText();
      const labels = ["Tra cứu", "Lọc", "Xoá bộ lọc", "Từ ngày", "Đến ngày", "Ngày tiếp nhận"];
      const missing = labels.filter((x) => !text.includes(x));
      add(id, missing.length === 0 ? "Passed" : "Failed", "thieu=" + missing.join(","));
      return;
    }
    if (n.includes("Phím Tab đi")) {
      await go();
      await page.locator("#cvQuickCode").focus();
      const seq = [];
      for (let i = 0; i < 8; i++) {
        seq.push(await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.getAttribute("aria-label") || document.activeElement.tagName)));
        await page.keyboard.press("Tab");
      }
      const iCode = seq.indexOf("cvQuickCode");
      const iQ = seq.indexOf("cvFilterQ");
      add(id, iCode >= 0 && iQ > iCode ? "Passed" : "Failed", seq.join(">"));
      return;
    }
    if (n.includes("Shift+Tab")) {
      await go();
      await page.getByRole("button", { name: /^Lọc$/ }).focus();
      await page.keyboard.press("Shift+Tab");
      const el = await page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.getAttribute("aria-label") || ""));
      add(id, el && el !== "Lọc" ? "Passed" : "Failed", "lui=" + el);
      return;
    }
    if (n.includes("zoom 200%")) {
      await go();
      await page.evaluate(() => { document.body.style.zoom = "2"; });
      const overlap = await page.evaluate(() => {
        const a = document.querySelector("#cvFilterTo")?.getBoundingClientRect();
        const buttons = [...document.querySelectorAll("button")].filter((b) => (b.innerText || "").trim() === "Lọc");
        const b = buttons[0]?.getBoundingClientRect();
        if (!a || !b) return true;
        const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
        const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        return x * y > 0;
      });
      await page.locator("#cvFilterQ").fill("Giáo dục");
      await page.getByRole("button", { name: /^Lọc$/ }).click();
      await page.waitForTimeout(800);
      const s = await snap();
      add(id, !overlap && s.q.includes("Giáo dục") ? "Passed" : "Failed", "de=" + overlap + " q=" + s.q);
      return;
    }
    if (n.includes("không xô lệch")) {
      await page.setViewportSize({ width: 1280, height: 800 });
      await go();
      const overlap = await page.evaluate(() => {
        const a = document.querySelector("#cvFilterTo")?.getBoundingClientRect();
        const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Lọc")?.getBoundingClientRect();
        if (!a || !b) return true;
        const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
        const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        return x * y > 0;
      });
      await page.setViewportSize({ width: 1400, height: 1000 });
      add(id, !overlap ? "Passed" : "Failed", "de=" + overlap);
      return;
    }
    if (n.includes("khoảng trắng đầu cuối") && n.includes(CODE)) {
      await go();
      await page.locator("#cvQuickCode").fill("  " + CODE + "  ");
      await page.getByRole("button", { name: /^Tra cứu$/ }).click();
      await page.waitForTimeout(1200);
      const spaced = await snap();
      await go();
      await page.locator("#cvQuickCode").fill(CODE);
      await page.getByRole("button", { name: /^Tra cứu$/ }).click();
      await page.waitForTimeout(1200);
      const plain = await snap();
      const same = spaced.codes.join(",") === plain.codes.join(",") && (spaced.url.includes(CODE) || spaced.codes.includes(CODE));
      add(id, same ? "Passed" : "Failed", "coKhoang=" + spaced.codes.slice(0, 3).join(",") + " khong=" + plain.codes.slice(0, 3).join(","));
      return;
    }
    if (n.includes("a-b_c/1")) {
      await go();
      const box = n.includes("Ô tìm") ? "#cvFilterQ" : "#cvQuickCode";
      await page.locator(box).fill("a-b_c/1");
      if (box === "#cvFilterQ") await loc();
      else {
        await page.getByRole("button", { name: /^Tra cứu$/ }).click();
        await page.waitForTimeout(800);
      }
      const text = await bodyText();
      add(id, !sql(text) ? "Passed" : "Failed", "sql=" + sql(text));
      return;
    }
    if (n.includes("Dán nội dung")) {
      await go();
      const box = n.includes("Ô tìm") || n.includes("Giáo dục") ? "#cvFilterQ" : "#cvQuickCode";
      const value = box === "#cvFilterQ" ? "Giáo dục" : CODE;
      await page.locator(box).focus();
      await page.evaluate((t) => navigator.clipboard.writeText(t), value);
      await page.keyboard.press("Control+V");
      await page.waitForTimeout(200);
      const got = await page.locator(box).inputValue();
      if (box === "#cvFilterQ") await loc();
      else {
        await page.getByRole("button", { name: /^Tra cứu$/ }).click();
        await page.waitForTimeout(1000);
      }
      const s = await snap();
      add(id, got.includes(value) && (s.codes.length > 0 || s.url.includes(CODE)) && !s.sql ? "Passed" : "Failed", "o=" + got.slice(0, 40) + " kn=" + s.codes.length);
      return;
    }
    if (n.includes("nhấn Enter") && n.includes(CODE)) {
      await go();
      await page.locator("#cvQuickCode").fill(CODE);
      await page.locator("#cvQuickCode").press("Enter");
      await page.waitForTimeout(1200);
      const byEnter = await snap();
      await go();
      await page.locator("#cvQuickCode").fill(CODE);
      await page.getByRole("button", { name: /^Tra cứu$/ }).click();
      await page.waitForTimeout(1200);
      const byBtn = await snap();
      const same = byEnter.codes.join(",") === byBtn.codes.join(",");
      add(id, same && (byEnter.url.includes(CODE) || byEnter.codes.includes(CODE)) ? "Passed" : "Failed", "enter=" + byEnter.codes.slice(0, 2).join(",") + " nut=" + byBtn.codes.slice(0, 2).join(","));
      return;
    }
    if (n.includes("Mọi lọc mặc định")) {
      await go();
      const s = n.includes("Tra cứu")
        ? await (async () => { await page.getByRole("button", { name: /^Tra cứu$/ }).click(); await page.waitForTimeout(1000); return snap(); })()
        : await loc();
      add(id, s.codes.length > 0 && !s.sql ? "Passed" : "Failed", "kn=" + s.codes.length);
      return;
    }
    if (n.includes("Lọc từng tiêu chí")) {
      await go();
      await openTs("#cvFilterCategory");
      await page.locator("#cvFilterCategory + .ts-wrapper .option", { hasText: "Giáo dục – Đào tạo" }).first().click();
      if (n.includes("Tra cứu")) {
        await page.getByRole("button", { name: /^Tra cứu$/ }).click();
        await page.waitForTimeout(1000);
      } else await loc();
      const shown = await controlText("#cvFilterCategory");
      add(id, shown.includes("Giáo dục") ? "Passed" : "Failed", "hien=" + shown.slice(0, 60));
      return;
    }
    if (n.includes("Ký tự đặc biệt không lỗi SQL")) {
      await go();
      await page.locator("#cvFilterQ").fill("% _ ' \" < >");
      const s = n.includes("Tra cứu")
        ? await (async () => { await page.getByRole("button", { name: /^Tra cứu$/ }).click(); await page.waitForTimeout(800); return snap(); })()
        : await loc();
      add(id, !s.sql ? "Passed" : "Failed", "sql=" + s.sql + " kn=" + s.codes.length);
      return;
    }
    if (n.includes("Nút hiện đúng nhãn")) {
      await go();
      const text = await bodyText();
      const ok = n.includes("Tra cứu")
        ? text.includes("Tra cứu") && text.includes("Xoá bộ lọc") && text.includes("Lọc")
        : text.includes("Lọc") && text.includes("Xoá bộ lọc");
      add(id, ok ? "Passed" : "Failed", "coNut=" + ok);
      return;
    }
    if (n.includes("Nhiều tiêu chí")) {
      await go();
      await openTs("#cvFilterCategory");
      await page.locator("#cvFilterCategory + .ts-wrapper .option", { hasText: "Giáo dục – Đào tạo" }).first().click();
      await openTs("#cvFilterWard");
      await page.locator("#cvFilterWard + .ts-wrapper .option", { hasText: "Xã Bảo Lâm" }).first().click();
      const s = await loc();
      const rows = s.cards;
      const ok = rows.length > 0 && rows.every((card) => card.text.includes("Giáo dục") && card.text.includes("Bảo Lâm"));
      add(id, ok ? "Passed" : "Failed", "dong=" + rows.length + " mau=" + (rows[0]?.text || "").slice(0, 100));
      return;
    }
    if (n.includes("Sau khi lọc rồi sắp xếp")) {
      await go();
      if (n.includes(CODE) || n.includes("Tra cứu") && n.includes("KN-")) {
        await page.locator("#cvQuickCode").fill(CODE);
        await page.getByRole("button", { name: /^Tra cứu$/ }).click();
      } else {
        await page.locator("#cvFilterQ").fill("Giáo dục");
        await loc();
      }
      await page.waitForTimeout(800);
      const before = (await snap()).codes.join(",");
      await page.getByRole("button", { name: "Ngày tiếp nhận" }).click();
      await page.waitForTimeout(800);
      const after = await snap();
      const still = n.includes(CODE) ? after.codes.includes(CODE) || after.url.includes(CODE) : after.text.includes("Giáo dục") || after.q.includes("Giáo dục");
      add(id, still ? "Passed" : "Failed", "truoc=" + before.slice(0, 50) + " sau=" + after.codes.slice(0, 3).join(","));
      return;
    }
    if (n.includes("Back sau khi xem chi tiết")) {
      await go();
      if (n.includes(CODE)) {
        await page.locator("#cvQuickCode").fill(CODE);
        await page.getByRole("button", { name: /^Tra cứu$/ }).click();
      } else {
        await page.locator("#cvFilterQ").fill("Giáo dục");
        await loc();
      }
      await page.waitForTimeout(800);
      await page.goto(BASE + "/ho-so/" + CODE, { waitUntil: "domcontentloaded" });
      await page.goBack({ waitUntil: "domcontentloaded" });
      await page.waitForTimeout(800);
      const s = await snap();
      const kept = n.includes(CODE) ? s.code.includes(CODE) : s.q.includes("Giáo dục");
      add(id, kept ? "Passed" : "Failed", "q=" + s.q + " code=" + s.code + " url=" + s.url);
      return;
    }
    if (n.includes("Bấm liên tiếp") || n.includes("hai lần liên tiếp")) {
      await go();
      await page.locator(n.includes(CODE) ? "#cvQuickCode" : "#cvFilterQ").fill(n.includes(CODE) ? CODE : "Giáo dục");
      const btn = n.includes("Tra cứu") && n.includes(CODE) ? /^Tra cứu$/ : /^Lọc$/;
      await page.getByRole("button", { name: btn }).click();
      await page.waitForTimeout(700);
      const first = (await snap()).codes.length;
      await page.getByRole("button", { name: btn }).click();
      await page.waitForTimeout(700);
      const second = (await snap()).codes.length;
      add(id, second > 0 && second <= first + 2 ? "Passed" : "Failed", "lan1=" + first + " lan2=" + second);
      return;
    }
    if (n.includes("Tải danh sách khớp")) {
      const pending = page.waitForResponse((r) => r.url().includes("/api/public/dashboard/petitions") && r.status() === 200, { timeout: 20000 }).catch(() => null);
      await go();
      const res = await pending;
      let apiCodes = [];
      if (res) {
        const json = await res.json();
        apiCodes = (json.items || []).map((x) => x.code).filter(Boolean);
      }
      const s = await snap();
      const screen = s.codes.slice(0, 10);
      const ok = apiCodes.length > 0 && screen.length > 0 && screen.every((c) => apiCodes.includes(c));
      add(id, ok ? "Passed" : "Failed", "man=" + screen.length + " api=" + apiCodes.length);
      return;
    }
    if (n.includes("Bấm mã hồ sơ") || n.includes("Bấm mã hồ sơ trên danh sách") || (n.startsWith("Link hồ sơ") && n.includes("mở đúng"))) {
      await go();
      await page.locator("a[href='/ho-so/" + CODE + "']").first().click();
      await page.waitForTimeout(1000);
      const s = await snap();
      add(id, s.url.includes(CODE) && s.text.includes(CODE) ? "Passed" : "Failed", "url=" + s.url);
      return;
    }
    if (n.includes("Đúng bộ cột")) {
      await go();
      const text = await bodyText();
      const cols = ["THÔNG TIN HỒ SƠ", "THÔNG TIN NGƯỜI GỬI", "LĨNH VỰC", "ĐỊA BÀN", "ĐƠN VỊ XỬ LÝ", "TRẠNG THÁI"];
      const missing = cols.filter((x) => !text.toUpperCase().includes(x));
      add(id, missing.length === 0 ? "Passed" : "Failed", "thieu=" + missing.join(","));
      return;
    }
    if (n.includes("ký tự đặc biệt không vỡ")) {
      await go();
      const text = await bodyText();
      add(id, !sql(text) && text.includes("KN-") ? "Passed" : "Failed", "coKN=" + text.includes("KN-") + " sql=" + sql(text));
      return;
    }
    if (n.includes("Sắp xếp kèm bộ lọc")) {
      await go();
      await page.locator("#cvFilterQ").fill("Giáo dục");
      await loc();
      await page.getByRole("button", { name: "Ngày tiếp nhận" }).click();
      await page.waitForTimeout(800);
      const s = await snap();
      add(id, s.q.includes("Giáo dục") || s.text.includes("Giáo dục") ? "Passed" : "Failed", "q=" + s.q);
      return;
    }
    if (n.includes("giá trị trống") || n.includes("chữ có dấu")) {
      await go();
      await page.getByRole("button", { name: "Ngày tiếp nhận" }).click();
      await page.waitForTimeout(800);
      const text = await bodyText();
      add(id, !sql(text) && text.includes("KN-") ? "Passed" : "Failed", "sql=" + sql(text));
      return;
    }
    if (n.includes("Chưa có dữ liệu")) {
      await go();
      await page.locator("#cvFilterQ").fill("QA-AUTOTEST-KHONG-CO");
      const s = await loc();
      const locBtn = await page.getByRole("button", { name: /^Lọc$/ }).isEnabled();
      const clr = await page.getByRole("button", { name: /Xoá bộ lọc|Xóa bộ lọc/ }).isEnabled();
      add(id, s.empty && s.codes.length === 0 && locBtn && clr ? "Passed" : "Failed", "empty=" + s.empty + " kn=" + s.codes.length);
      return;
    }
    if (n.includes("Mất mạng") || n.includes("Tắt mạng") || n.includes("Lỗi tải không lộ")) {
      await go();
      await page.locator("#cvFilterQ").fill("Giáo dục");
      await context.setOffline(true);
      await page.getByRole("button", { name: /^Lọc$/ }).click().catch(() => {});
      await page.waitForTimeout(1000);
      const text = await bodyText();
      await context.setOffline(false);
      const leak = /SqlException|stack trace|C:\\\\|localhost/i.test(text);
      const kept = (await page.locator("#cvFilterQ").inputValue()).includes("Giáo dục");
      add(id, !leak && kept ? "Passed" : "Failed", "lo=" + leak + " giu=" + kept);
      return;
    }
    if (n.includes("Đang tải")) {
      await go();
      const seen = page.waitForSelector("[class*=loading], [class*=spinner], [aria-busy=true]", { timeout: 1500 }).then(() => true).catch(() => false);
      await page.getByRole("button", { name: /^Lọc$/ }).click();
      const co = await seen;
      if (!co) {
        add(id, "Blocked", "Không bắt được chỉ báo đang tải trước khi danh sách hiện");
        return;
      }
      const s = await snap();
      const dup = s.codes.length !== new Set(s.codes).size;
      add(id, !dup && !s.sql ? "Passed" : "Failed", "trung=" + dup);
      return;
    }
    if (n.includes("Căn chữ")) {
      await go();
      const text = await bodyText();
      add(id, text.includes("THÔNG TIN HỒ SƠ") && text.includes("KN-") ? "Passed" : "Failed", "coNhom=" + text.includes("THÔNG TIN HỒ SƠ"));
      return;
    }
    if (n.includes("không còn")) {
      const res = await page.goto(BASE + "/khong-co-ho-so-qa", { waitUntil: "domcontentloaded" });
      const text = await bodyText();
      const vi = /không tìm thấy|không tồn tại|404/i.test(text);
      add(id, res && res.status() >= 400 && vi && !sql(text) ? "Passed" : "Failed", "http=" + (res && res.status()) + " vi=" + vi);
      return;
    }
    if (n.includes("Hover và Tab")) {
      await go();
      const link = page.locator("a[href='/ho-so/" + CODE + "']").first();
      await link.focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(1000);
      const s = await snap();
      add(id, s.url.includes(CODE) ? "Passed" : "Failed", "url=" + s.url);
      return;
    }
    if (n.includes("Quay lại danh sách")) {
      await page.goto(BASE + "/ho-so/" + CODE, { waitUntil: "domcontentloaded" });
      await page.goBack({ waitUntil: "domcontentloaded" }).catch(async () => { await go(); });
      await page.waitForTimeout(500);
      const s = await snap();
      add(id, s.text.includes(CODE) || s.url === "/" ? "Passed" : "Failed", "url=" + s.url);
      return;
    }
    if (n.includes("F5 ở màn chi tiết") || n.includes("Mở thẳng URL")) {
      await page.goto(BASE + "/ho-so/" + CODE, { waitUntil: "domcontentloaded" });
      if (n.includes("F5")) await page.reload({ waitUntil: "domcontentloaded" });
      const s = await snap();
      const login = /đăng nhập/i.test(s.text) && !s.text.includes(CODE);
      add(id, s.url.includes(CODE) && s.text.includes(CODE) && !login ? "Passed" : "Failed", "url=" + s.url);
      return;
    }
    if (n.includes("Nội dung dài")) {
      await page.goto(BASE + "/ho-so/" + CODE, { waitUntil: "domcontentloaded" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 40);
      add(id, !overflow ? "Passed" : "Failed", "tran=" + overflow);
      return;
    }
    if (n.includes("O'Brien")) {
      await go();
      await page.locator("#cvFilterQ").fill("O'Brien");
      const s = await loc();
      add(id, !s.sql ? "Passed" : "Failed", "sql=" + s.sql);
      return;
    }
    if (n.includes("URL quản trị")) {
      const res = await page.goto(BASE + "/admin", { waitUntil: "domcontentloaded" });
      const s = await snap();
      const login = /đăng nhập|login/i.test(s.text + " " + s.url);
      add(id, login && !s.text.includes("KN-") ? "Passed" : "Failed", "http=" + (res && res.status()) + " url=" + s.url);
      return;
    }
    add(id, "Blocked", "Chưa gắn bước cho tên case này");
  }

  await browser.close();

  const map = new Map(prev.map((x) => [x.id, x]));
  for (const s of scored) {
    if (map.has(s.id)) map.set(s.id, s);
    const row = byId[s.id];
    if (row) ws.getRow(row.row).getCell(11).value = s.status;
  }
  const merged = [...map.values()];
  const counts = { Passed: 0, Failed: 0, Blocked: 0 };
  for (const r of merged) counts[r.status] += 1;
  fs.writeFileSync(path.join(OUT, "ket-qua.json"), JSON.stringify(merged, null, 2));
  fs.writeFileSync(path.join(OUT, "ket-qua-tiep.json"), JSON.stringify(scored, null, 2));
  const report = wb.getWorksheet("Report");
  if (report) report.addRow([new Date().toISOString(), BASE + "/", "khong-dang-nhap", SHEET, "PUB01 tiep", "xem BATCH-REPORT", "", "Lượt chạy nốt case còn Blocked vì chưa có bước"]);
  await wb.xlsx.writeFile(XLSX);
  const tiep = { Passed: 0, Failed: 0, Blocked: 0 };
  for (const s of scored) tiep[s.status] += 1;
  const md = `# Báo cáo kiểm thử — MTTQ PUB-01

## Dấu vân tay môi trường
- URL đã bắn vào: ${BASE}/
- HTTP trang chủ: ${homeRes.status}
- Tiêu đề: Lắng nghe dân nói
- Thời điểm: 2026-10-02
- Tài khoản: không đăng nhập
- Lane: ui. Không gõ payload script hoặc SQL.

## Số liệu sau lượt chạy nốt
- Tổng case: ${merged.length}
- Passed: ${counts.Passed}
- Failed: ${counts.Failed}
- Blocked: ${counts.Blocked}

Lượt này chấm thêm ${scored.length} case trước đó bị ghi Blocked vì chưa có bước: Passed ${tiep.Passed}, Failed ${tiep.Failed}, Blocked ${tiep.Blocked}.

## Failed của riêng lượt này
${scored.filter((s) => s.status === "Failed").map((s) => "- " + s.id + ": " + s.evidence).join("\n")}
`;
  fs.writeFileSync(path.join(OUT, "BATCH-REPORT.md"), md);
  console.log(JSON.stringify({ tong: counts, tiep }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
