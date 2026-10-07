// Chạy 92 case PUB-01 đã có kỳ vọng QA quyết (decisions.md D-08, D-09). Chỉ đọc, không tạo dữ liệu.
// node run-pub01-qdqa.mjs [--only=PUB01_040,PUB01_056] [--no-excel]
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/qctec/Downloads/QC/node_modules/playwright");
const ExcelJS = require("C:/Users/qctec/AppData/Local/Temp/qc-xlsx/node_modules/exceljs");
const fs = require("fs");
const path = require("path");

const BASE = "https://ubmattran-caobang.ddns.net";
const XLSX = process.env.PUB_XLSX || "C:/Users/qctec/Downloads/QC/projects/MTTQ/testcases/testcase_MTTQ.xlsx";
const SHEET = process.env.PUB_SHEET || "PUB-01 Dashboard công khai";
const RUN_ID = process.env.PUB_RUN_ID || "2026-10-02-run2-qdqa";
const ROOT = process.env.PUB_ROOT || "C:/Users/qctec/Downloads/QC/projects/MTTQ/results/dashboard-cong-khai";
const PREV = process.env.PUB_PREV || path.join(ROOT, "2026-10-02-run", "ket-qua.json");
const OUT = path.join(ROOT, RUN_ID);
const EV = path.join(OUT, "evidence");
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").replace("--only=", "").split(",").filter(Boolean);
const NO_EXCEL = process.argv.includes("--no-excel");
// QA tạm thời bypass (decisions.md D-10): gõ chuỗi dài làm đơ trang. Gỡ khỏi danh sách này khi QA cho đo lại.
const BYPASS = new Set(["PUB01_086", "PUB01_110", "PUB01_134", "PUB01_158", "PUB01_182"]);

const COMBOS = [
  { key: "Cấp giải quyết", id: "#cvFilterLevel", param: "HandlingLevel", pick: "Tỉnh", mid: "ỉnh" },
  { key: "Lĩnh vực", id: "#cvFilterCategory", param: "CategoryId", pick: "Giáo dục – Đào tạo", mid: "dục" },
  { key: "Trạng thái", id: "#cvFilterStatus", param: "Status", pick: "Đã công khai kết quả", mid: "công khai" },
  { key: "Đơn vị xử lý", id: "#cvFilterOu", param: "AssignedOrganizationUnitId", pick: "Ban Quản lý Khu kinh tế tỉnh Cao Bằng", mid: "kinh tế" },
  { key: "Địa bàn", id: "#cvFilterWard", param: "AreaWardId", pick: "Xã Bảo Lâm", mid: "Bảo" },
];
const YEARS = ["Năm 2026", "Năm 2025", "Năm 2024", "Năm 2023", "Năm 2022"];
const MONTHS = ["Cả năm", ...Array.from({ length: 12 }, (_, i) => "Tháng " + (i + 1))];
const KNOWN_BAD = /Đang tải|Đang tìm kiếm|Loading|Vui lòng thử lại/i;
const LEAK = /SqlException|System\.Exception|stack trace|Invalid column|\bat\s+\S+\.cs|[A-Z]:\\|\/var\/|\/app\/|Exception/i;

function tagOf(exp) {
  const m = String(exp).match(/\[QĐ-QA (Q-[A-Z0-9-]+|PENDING)\]/);
  return m ? m[1] : "";
}

export function ruleOf(name, tag) {
  if (tag === "Q-CATALOG" && name.startsWith("Droplist Năm")) return "CAT-YEAR";
  if (tag === "Q-CATALOG" && name.startsWith("Droplist Tháng")) return "CAT-MONTH";
  if (name.includes("Chỉ điền một đầu") && name.startsWith("Từ ngày")) return "ONE-FROM";
  if (name.includes("Chỉ điền một đầu")) return "ONE-TO";
  if (name.includes("Đủ [N]")) return "PAGE-EDGE";
  if (name.includes("Sang trang sau") || name.includes("Về trang trước")) return "PAGE-NAV";
  if (name.includes("Số dòng mặc định")) return "PAGE-SIZE";
  if (name.includes("Số trang 0")) return "PAGE-BAD";
  if (name.includes("giữ nguyên bộ lọc") || name.includes("Sau khi lọc vẫn chuyển trang")) return "PAGE-KEEP";
  if (name.includes("Sắp xếp rồi chuyển trang")) return "PAGE-SORT";
  if (name.includes("Chuột phải")) return "NEWTAB-MENU";
  if (name.includes("cùng tab")) return "NEWTAB";
  if (name.includes("Bấm đổi thứ tự")) return "SORT-BTN";
  return tag.replace(/^Q-/, "");
}

function iso(d) {
  const m = String(d).match(/(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}
function monotonic(arr, dir) {
  for (let i = 1; i < arr.length; i++) {
    if (dir === "desc" && arr[i] > arr[i - 1]) return false;
    if (dir === "asc" && arr[i] < arr[i - 1]) return false;
  }
  return arr.length > 1;
}
function localDate(utc) {
  return new Date(new Date(utc).getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function selfTest() {
  const t = (c, m) => {
    if (!c) throw new Error("self-test: " + m);
  };
  t(tagOf("2. abc [QĐ-QA Q-F5]") === "Q-F5", "tag F5");
  t(tagOf("2. abc [QĐ-QA PENDING]") === "PENDING", "tag pending");
  t(ruleOf("Droplist Năm — Danh sách giá trị đủ, không trùng", "Q-CATALOG") === "CAT-YEAR", "cat year");
  t(ruleOf("Từ ngày — Chỉ điền một đầu của cặp Từ–Đến", "PENDING") === "ONE-FROM", "one from");
  t(ruleOf("Phân trang — Đủ [N]+1 bản ghi, trang 2 có 1 dòng", "Q-PAGE") === "PAGE-EDGE", "edge");
  t(ruleOf("Droplist Năm — F5 sau khi chọn", "Q-F5") === "F5", "f5");
  t(iso("24/09/2026") === "2026-09-24", "iso");
  t(monotonic(["2026-09-24", "2026-09-23"], "desc") && !monotonic(["2026-09-23", "2026-09-24"], "desc"), "monotonic");
  t(localDate("2026-09-23T17:30:00Z") === "2026-09-24", "gmt+7");
  t(KNOWN_BAD.test("Đang tải…") && !KNOWN_BAD.test("Chưa có hồ sơ"), "bad strings");
}

async function main() {
  selfTest();
  fs.mkdirSync(EV, { recursive: true });
  const t0 = new Date().toISOString();
  const prev = JSON.parse(fs.readFileSync(PREV, "utf8"));

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet(SHEET);
  const head = {};
  ws.getRow(1).eachCell((c, i) => (head[String(c.value).trim()] = i));
  const cId = head["ID"],
    cName = head["Tên Test Case (scenario)"],
    cExp = head["Kết quả mong đợi"],
    cRes = head["Kết quả Dev"];
  const cases = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = row.getCell(cId).value;
    if (typeof id !== "string" || !/^PUB01_\d+$/.test(id)) return;
    const exp = String(row.getCell(cExp).value || "");
    const tag = tagOf(exp);
    if (!tag) return;
    if (ONLY.length ? !ONLY.includes(id) : BYPASS.has(id)) return;
    const name = String(row.getCell(cName).value || "");
    cases.push({ row: i, id, name, tag, rule: ruleOf(name, tag) });
  });

  const home = await fetch(BASE + "/");
  if (home.status !== 200) throw new Error("Cổng môi trường: HTTP " + home.status);

  const browser = await chromium.launch({ headless: true });
  let ctx;
  let page;
  const reqs = [];
  const pageErrors = [];
  async function newPage() {
    ctx = await browser.newContext({ locale: "vi-VN", timezoneId: "Asia/Ho_Chi_Minh", viewport: { width: 1400, height: 1000 } });
    page = await ctx.newPage();
    page.on("request", (r) => {
      if (/dashboard\/petitions/.test(r.url())) reqs.push(decodeURIComponent(r.url()).replace(/^.*petitions\?/, ""));
    });
    page.on("pageerror", (e) => pageErrors.push(String(e.message).slice(0, 100)));
    page.on("response", (r) => {
      if (r.status() >= 500) pageErrors.push("HTTP " + r.status() + " " + r.url().slice(0, 80));
    });
    page.setDefaultTimeout(10000);
  }
  // Trang đơ thì page.close() cũng treo; đóng cả context có giới hạn thời gian rồi dựng trang mới để case sau không bị nhiễm.
  async function resetPage() {
    await Promise.race([ctx.close().catch(() => {}), new Promise((r) => setTimeout(r, 8000))]);
    await newPage();
  }
  await newPage();
  const title = await (async () => {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    return page.title();
  })();
  if (!title.includes("Lắng nghe dân nói")) throw new Error("Sai hệ: " + title);

  const results = [];
  const add = (c, status, evidence, extra = {}) => results.push({ id: c.id, rule: c.rule, status, evidence, ...extra });

  async function go() {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => (document.querySelector("#cvFilterCategory")?.options.length || 0) > 5 && document.querySelectorAll(".cv-table tbody tr .cv-table__code").length > 0, { timeout: 30000 });
  }
  // Đọc BẢNG đang hiển thị ở màn desktop (.cv-table). Danh sách thẻ .cv-petition-card chỉ là bản mobile, display:none ở 1400px.
  async function snap() {
    return page.evaluate(() => {
      const cards = [...document.querySelectorAll(".cv-table tbody tr")]
        .filter((r) => r.querySelector(".cv-table__code"))
        .map((r) => {
          const code = r.querySelector(".cv-table__code");
          // Tiêu đề hồ sơ có thể chứa ngày khác (VD «Quyết định … ngày 29/12/2025»), nên chỉ đọc ngày ở ô «Ngày tiếp nhận».
          const dateText = r.querySelector(".cv-table__field-value")?.textContent || "";
          return {
            code: code.textContent.trim(),
            status: r.querySelector(".cv-status")?.textContent.trim() || "",
            date: (dateText.match(/\d{2}\/\d{2}\/\d{4}/) || [""])[0],
            unit: r.children[4]?.textContent.trim() ?? null,
            href: r.querySelector(".cv-row-action")?.getAttribute("href") || "",
            lookup: code.getAttribute("href") || "",
          };
        });
      const pager = [...document.querySelectorAll("#cvPagination button")].map((b) => ({ t: b.textContent.trim(), nav: b.dataset.nav || "", page: b.dataset.page || "", dis: b.disabled, act: b.classList.contains("is-active") }));
      const text = document.body.innerText.replace(/\s+/g, " ");
      return {
        cards,
        pager,
        text,
        q: document.querySelector("#cvFilterQ")?.value || "",
        from: document.querySelector("#cvFilterFrom")?.value || "",
        to: document.querySelector("#cvFilterTo")?.value || "",
        year: document.querySelector("#cvStatsYear")?.selectedOptions?.[0]?.textContent.trim() || "",
        month: document.querySelector("#cvStatsMonth")?.selectedOptions?.[0]?.textContent.trim() || "",
        empty: /Chưa có hồ sơ công khai phù hợp/.test(text),
      };
    });
  }
  async function api(qs) {
    return page.evaluate(async (q) => {
      const r = await fetch("/api/public/dashboard/petitions?" + q);
      return { status: r.status, j: r.ok ? await r.json() : null };
    }, qs);
  }
  const wrap = (id) => page.locator(id + " + .ts-wrapper");
  async function openTs(id) {
    await wrap(id).locator(".ts-control").click();
    await page.waitForTimeout(200);
  }
  async function pickTs(id, text) {
    await openTs(id);
    await wrap(id).locator(".option", { hasText: text }).first().click();
    await page.waitForTimeout(200);
  }
  async function tsOptions(id) {
    return (await wrap(id).locator(".option").allTextContents()).map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean);
  }
  async function loc() {
    const w = page.waitForResponse((r) => /dashboard\/petitions/.test(r.url()), { timeout: 10000 }).catch(() => null);
    await page.getByRole("button", { name: /^Lọc$/ }).click();
    const res = await w;
    await page.waitForTimeout(500);
    const s = await snap();
    return { s, q: reqs[reqs.length - 1] || "", status: res ? res.status() : 0 };
  }
  async function setDates(from, to) {
    for (const id of ["#cvFilterFrom", "#cvFilterTo"]) await page.locator(id).evaluate((el) => (el.type = "date"));
    if (from) await page.locator("#cvFilterFrom").fill(from);
    if (to) await page.locator("#cvFilterTo").fill(to);
  }
  async function clickPage(n) {
    const w = page.waitForResponse((r) => /dashboard\/petitions/.test(r.url()), { timeout: 10000 }).catch(() => null);
    await page.locator(`#cvPagination button[data-page="${n}"]`).click();
    await w;
    await page.waitForTimeout(400);
    return snap();
  }
  async function clickNav(dir) {
    const w = page.waitForResponse((r) => /dashboard\/petitions/.test(r.url()), { timeout: 10000 }).catch(() => null);
    await page.locator(`#cvPagination button[data-nav="${dir}"]`).click();
    await w;
    await page.waitForTimeout(400);
    return snap();
  }
  async function shot(c, locatorFn) {
    try {
      const file = path.join(EV, c.id + "__ket-qua.png");
      const loc = await locatorFn();
      await loc.screenshot({ path: file });
      return path.relative(ROOT, file).replace(/\\/g, "/");
    } catch {
      return "";
    }
  }
  const panel = () => page.locator("#cvFilterQ").locator("xpath=ancestor::*[.//*[@id='cvFilterTo']][1]");
  const pagerBox = () => page.locator("#cvPagination");
  const comboOf = (name) => COMBOS.find((c) => name.includes(c.key));
  async function ring(sel) {
    return page.evaluate((s) => {
      const el = document.querySelector(s);
      if (!el) return "";
      const cs = getComputedStyle(el);
      return [cs.boxShadow, cs.outlineStyle, cs.outlineWidth, cs.borderTopColor].join("|");
    }, sel);
  }
  async function findWard(n) {
    return page.evaluate(async (target) => {
      const opts = [...document.querySelectorAll("#cvFilterWard option")].filter((o) => o.value);
      for (const o of opts) {
        const r = await fetch("/api/public/dashboard/petitions?SkipCount=0&MaxResultCount=1&AreaWardId=" + encodeURIComponent(o.value));
        const j = await r.json();
        if (j.totalCount === target) return { label: o.textContent.trim(), value: o.value };
      }
      return null;
    }, n);
  }

  async function score(c) {
    const combo = comboOf(c.name);
    const isYearMonth = !combo && /^Droplist (Năm|Tháng)/.test(c.name);
    const sel = c.name.includes("Năm") ? "#cvStatsYear" : "#cvStatsMonth";

    switch (c.rule) {
      case "CAT-YEAR": {
        await go();
        const s = await snap();
        const opts = await page.locator("#cvStatsYear option").allTextContents();
        const ok = JSON.stringify(opts.map((t) => t.trim())) === JSON.stringify(YEARS) && s.year === "Năm 2026";
        add(c, ok ? "Passed" : "Failed", `co=${opts.map((t) => t.trim()).join(",")} macDinh=${s.year}`, { shot: await shot(c, panel) });
        return;
      }
      case "CAT-MONTH": {
        await go();
        const s = await snap();
        const opts = (await page.locator("#cvStatsMonth option").allTextContents()).map((t) => t.trim());
        const ok = JSON.stringify(opts) === JSON.stringify(MONTHS) && s.month === "Cả năm";
        add(c, ok ? "Passed" : "Failed", `co=${opts.length} muc: ${opts.join(",")} thieu=${MONTHS.filter((m) => !opts.includes(m)).join(",") || "khong"} macDinh=${s.month}`, { shot: await shot(c, panel) });
        return;
      }
      case "CATALOG": {
        await go();
        const labels = (await page.locator(combo.id + " option").allTextContents()).map((t) => t.trim());
        const data = labels.filter((t, i) => i > 0 && t !== "Tất cả");
        const uniq = new Set(data).size === data.length && data.length > 0;
        const raw = data.filter((t) => !t || /null|undefined|^[0-9a-f-]{24,}$/i.test(t));
        let cross = "bo-qua(khong co cot tuong ung)";
        let crossOk = true;
        const field = { "Lĩnh vực": "categoryName", "Địa bàn": "areaWardName", "Đơn vị xử lý": "assignedOrganizationUnitName", "Trạng thái": "statusLabel" }[combo.key];
        if (field) {
          const r = await api("SkipCount=0&MaxResultCount=200&Sorting=ReceivedAt%20DESC");
          const vals = [...new Set((r.j?.items || []).map((i) => i[field]).filter(Boolean))];
          const missing = vals.filter((v) => !data.includes(v));
          crossOk = r.status === 200 && missing.length === 0;
          cross = `doiChieu ${vals.length} gia tri tren danh sach, thieu trong droplist=${missing.length}${missing.length ? " (" + missing.slice(0, 3).join(" / ") + ")" : ""}`;
        }
        add(c, uniq && raw.length === 0 && crossOk ? "Passed" : "Failed", `muc=${data.length} trung=${data.length - new Set(data).size} raw=${raw.length} ${cross}`, { shot: await shot(c, panel) });
        return;
      }
      case "INACTIVE":
        add(c, "Blocked", "Không áp dụng (D-08): Năm và Tháng là giá trị theo lịch, không có trạng thái ngừng. Đề nghị loại case.", { cause: "SPEC" });
        return;
      case "KEY": {
        await go();
        if (combo) {
          const inp = wrap(combo.id).locator("input").last();
          const before = await ring(combo.id + " + .ts-wrapper .ts-control");
          await inp.focus();
          const focusRing = await ring(combo.id + " + .ts-wrapper .ts-control");
          // Chờ trạng thái mở/đóng đạt (tối đa 1,5 giây) rồi mới đọc, để không chấm theo thời điểm bấm phím.
          const settle = async (wantOpen) => {
            await page
              .waitForFunction(({ s, w }) => document.querySelector(s)?.className.includes("dropdown-active") === w, { s: combo.id + " + .ts-wrapper", w: wantOpen }, { timeout: 1500 })
              .catch(() => null);
            return wrap(combo.id).evaluate((el) => el.className.includes("dropdown-active"));
          };
          await page.keyboard.press("Escape");
          await settle(false);
          await page.keyboard.press("ArrowDown");
          const open = await settle(true);
          const a1 = (await wrap(combo.id).locator(".option.active").first().textContent().catch(() => "")) || "";
          await page.keyboard.press("ArrowDown");
          const a2 = (await wrap(combo.id).locator(".option.active").first().textContent().catch(() => "")) || "";
          await page.keyboard.press("Enter");
          const closed1 = !(await settle(false));
          const chosen = (await wrap(combo.id).locator(".ts-control").innerText()).replace(/\s+/g, " ").trim();
          await page.keyboard.press("ArrowDown");
          await settle(true);
          await page.keyboard.press("Escape");
          const closed2 = !(await settle(false));
          const after = (await wrap(combo.id).locator(".ts-control").innerText()).replace(/\s+/g, " ").trim();
          const ok = before !== focusRing && open && a1.trim() !== a2.trim() && chosen && closed1 && closed2 && after === chosen;
          add(c, ok ? "Passed" : "Failed", `vienFocus=${before !== focusRing} mo=${open} diChuyen=${a1.trim() !== a2.trim()} chon=${!!chosen} dongSauEnter=${closed1} dongSauEsc=${closed2} giuGiaTri=${after === chosen}`, { shot: await shot(c, panel) });
        } else {
          const b = await ring(sel);
          await page.locator(sel).focus();
          const f = await ring(sel);
          const v0 = await page.locator(sel).inputValue();
          await page.keyboard.press("ArrowDown");
          const v1 = await page.locator(sel).inputValue();
          await page.keyboard.press("Enter");
          await page.keyboard.press("Escape");
          const v2 = await page.locator(sel).inputValue();
          add(c, b !== f && v0 !== v1 && v2 === v1 ? "Passed" : "Failed", `vienFocus=${b !== f} doiMuc=${v0 !== v1} giuSauEsc=${v2 === v1}`, { shot: await shot(c, panel) });
        }
        return;
      }
      case "F5": {
        await go();
        let shown = "";
        let back = false;
        if (combo) {
          await pickTs(combo.id, combo.pick);
        } else {
          await page.locator(sel).selectOption({ label: c.name.includes("Năm") ? "Năm 2025" : "Tháng 9" });
        }
        await page.locator("#cvFilterQ").fill("QA-AUTOTEST-F5");
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForFunction(() => document.querySelectorAll(".cv-table tbody tr .cv-table__code").length > 0 && (document.querySelector("#cvStatsYear")?.options.length || 0) > 1, { timeout: 30000 });
        const s = await snap();
        if (combo) {
          shown = (await wrap(combo.id).locator(".ts-control").innerText()).replace(/\s+/g, " ").trim();
          back = !shown.includes(combo.pick);
        } else {
          shown = c.name.includes("Năm") ? s.year : s.month;
          back = shown === (c.name.includes("Năm") ? "Năm 2026" : "Cả năm");
        }
        const act = s.pager.find((p) => p.act)?.t;
        const ok = back && s.year === "Năm 2026" && s.month === "Cả năm" && s.q === "" && s.from === "" && s.to === "" && act === "1";
        add(c, ok ? "Passed" : "Failed", `sauF5=${shown.slice(0, 30)} nam=${s.year} thang=${s.month} oTim="${s.q}" trang=${act}`, { shot: await shot(c, panel) });
        return;
      }
      case "TOOLTIP": {
        await go();
        const target = combo ? combo.id + " + .ts-wrapper .ts-control" : sel;
        if (combo) await pickTs(combo.id, combo.pick);
        const measure = () =>
          page.evaluate((s) => {
            const el = document.querySelector(s);
            const item = el?.querySelector(".item") || el;
            if (!item) return null;
            return { clip: item.scrollWidth > item.clientWidth + 2 || el.scrollWidth > el.clientWidth + 2, title: item.getAttribute("title") || el.getAttribute("title") || "" };
          }, target);
        let m = await measure();
        let note = "1400px";
        if (m && !m.clip) {
          await page.setViewportSize({ width: 380, height: 900 });
          await page.waitForTimeout(300);
          m = await measure();
          note = "380px";
        }
        let tip = false;
        if (m?.clip && !m.title) {
          await page.locator(target).hover();
          await page.waitForTimeout(500);
          tip = (await page.locator('[role="tooltip"], .tooltip, .tippy-box').count()) > 0;
        }
        await page.setViewportSize({ width: 1400, height: 1000 });
        add(c, m && (!m.clip || m.title || tip) ? "Passed" : "Failed", `khung=${note} biCat=${m?.clip} title=${(m?.title || "").slice(0, 30)} tooltip=${tip}`, { shot: await shot(c, panel) });
        return;
      }
      case "ALIGN": {
        await go();
        const get = (s) => page.evaluate((x) => { const e = document.querySelector(x); return e ? getComputedStyle(e).textAlign.replace("start", "left") : ""; }, s);
        const mine = combo ? await get(combo.id + " + .ts-wrapper .ts-control") : await get(sel);
        const ref = await get("#cvFilterCategory + .ts-wrapper .ts-control");
        add(c, mine === "left" && ref === "left" ? "Passed" : "Failed", `canLe=${mine} thamChieu=${ref}`, { shot: await shot(c, panel) });
        return;
      }
      case "CONTAINS": {
        await go();
        const res = [];
        for (const v of [combo.mid, combo.mid.toUpperCase()]) {
          await openTs(combo.id);
          await wrap(combo.id).locator("input").last().fill(v);
          await page.waitForTimeout(300);
          const list = (await tsOptions(combo.id)).filter((t) => t !== combo.key);
          res.push(list.some((t) => t.toLowerCase().includes(combo.mid.toLowerCase())));
          await wrap(combo.id).locator("input").last().fill("");
          await page.keyboard.press("Escape");
        }
        add(c, res[0] && res[1] ? "Passed" : "Failed", `go="${combo.mid}" khop=${res[0]} hoaThuong="${combo.mid.toUpperCase()}" khop=${res[1]}`, { shot: await shot(c, panel) });
        return;
      }
      case "EMPTYLIST": {
        await go();
        await openTs(combo.id);
        await wrap(combo.id).locator("input").last().fill("QA-AUTOTEST-KHONG-CO");
        await page.waitForTimeout(400);
        const items = (await tsOptions(combo.id)).filter((t) => t !== combo.key);
        const msg = await page.locator(".ts-dropdown .no-results").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.textContent.trim()));
        const shotPath = await shot(c, panel);
        await wrap(combo.id).locator("input").last().fill("");
        await page.waitForTimeout(300);
        const back = (await tsOptions(combo.id)).length > 1;
        const text = (await snap()).text;
        add(c, items.length === 0 && msg.length > 0 && back && !LEAK.test(text) ? "Passed" : "Failed", `muc=${items.length} thongBao=${msg.length ? '"' + msg[0].slice(0, 40) + '"' : "khong"} xoaChuHienLai=${back}`, { shot: shotPath });
        return;
      }
      case "CLEAR": {
        await go();
        await pickTs(combo.id, combo.pick);
        const clearBtn = wrap(combo.id).locator(".clear-button, [class*=clear]").first();
        let way = "";
        if (await clearBtn.count()) {
          await clearBtn.click({ force: true });
          way = "nut xoa";
        } else {
          await openTs(combo.id);
          const def = wrap(combo.id).locator(".option", { hasText: new RegExp("^\\s*(Tất cả|" + combo.key + ")\\s*$") }).first();
          if (await def.count()) {
            await def.click();
            way = "chon lai mac dinh";
          }
        }
        await page.waitForTimeout(200);
        const shown = (await wrap(combo.id).locator(".ts-control").innerText()).replace(/\s+/g, " ").trim();
        const val = await page.locator(combo.id).inputValue();
        const r = await loc();
        const ok = way && val === "" && !shown.includes(combo.pick) && !r.q.includes(combo.param + "=");
        add(c, ok ? "Passed" : "Failed", `cach=${way || "khong co"} giaTri="${val}" hien=${shown.slice(0, 30)} yeuCauLoc${r.q.includes(combo.param + "=") ? " con" : " khong con"} ${combo.param}`, { shot: await shot(c, panel) });
        return;
      }
      case "BLUR": {
        await go();
        await pickTs(combo.id, combo.pick);
        await openTs(combo.id);
        await wrap(combo.id).locator("input").last().fill("zzz");
        await page.mouse.click(700, 15);
        await page.waitForTimeout(300);
        const open = await wrap(combo.id).evaluate((el) => el.className.includes("dropdown-active"));
        const shown = (await wrap(combo.id).locator(".ts-control").innerText()).replace(/\s+/g, " ").trim();
        add(c, !open && shown.includes(combo.pick.slice(0, 8)) && !shown.includes("zzz") ? "Passed" : "Failed", `mo=${open} hien="${shown.slice(0, 40)}"`, { shot: await shot(c, panel) });
        return;
      }
      case "PARTIAL": {
        await go();
        await openTs(combo.id);
        await wrap(combo.id).locator("input").last().fill(combo.mid);
        await page.mouse.click(700, 15);
        const r = await loc();
        const val = await page.locator(combo.id).inputValue();
        add(c, val === "" && !r.q.includes(combo.param + "=") && !r.q.includes(encodeURIComponent(combo.mid)) && r.status === 200 ? "Passed" : "Failed", `giaTri="${val}" yeuCau=${r.q.replace(/SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt DESC&?/, "") || "(khong loc)"}`, { shot: await shot(c, panel) });
        return;
      }
      case "MAX": {
        await go();
        await openTs(combo.id);
        const input = wrap(combo.id).locator("input").last();
        await input.fill("a".repeat(500));
        await page.waitForTimeout(400);
        const alive = await Promise.race([page.evaluate(() => 1).then(() => true), new Promise((r) => setTimeout(() => r(false), 5000))]);
        if (!alive) {
          add(c, "Failed", "Trang không phản hồi quá 5 giây sau khi gõ 500 ký tự vào ô: giao diện bị treo (kỳ vọng QA: không treo). Không chụp được ảnh vì trang đơ.", { cause: "APP-CANDIDATE" });
          await resetPage();
          return;
        }
        const len = await page.evaluate(() => document.activeElement?.value?.length ?? -1);
        const items = (await tsOptions(combo.id)).filter((t) => t !== combo.key);
        const text = (await snap()).text;
        add(c, !LEAK.test(text) && items.length === 0 && pageErrors.length === 0 ? "Passed" : "Failed", `soKyTuNhan=${len}/500 (so do, khong cham theo con so) mucConLai=${items.length} loi5xx=${pageErrors.length}`, { shot: await shot(c, panel) });
        return;
      }
      case "ONE-FROM":
      case "ONE-TO": {
        await go();
        const from = c.rule === "ONE-FROM" ? "2026-09-01" : "";
        const to = c.rule === "ONE-TO" ? "2026-09-30" : "";
        await setDates(from, to);
        const r = await loc();
        const dates = r.s.cards.map((x) => iso(x.date)).filter(Boolean);
        const bound = from || to;
        const inRange = dates.length > 0 && dates.every((d) => (from ? d >= bound : d <= bound));
        const sent = from ? r.q.includes("FromDate=" + from) && !r.q.includes("ToDate=") : r.q.includes("ToDate=" + to) && !r.q.includes("FromDate=");
        const noErr = !/bắt buộc|phải lớn hơn|không hợp lệ/i.test(r.s.text);
        add(c, sent && inRange && noErr ? "Passed" : "Failed", `yeuCau=${r.q.split("&").filter((x) => /Date/.test(x)).join("&")} soThe=${dates.length} ngay=${dates.slice(0, 3).join(",")} baoLoi=${!noErr}`, { shot: await shot(c, panel) });
        return;
      }
      case "TODAY":
        add(c, "Blocked", `Ô ngày là input type=date gốc của trình duyệt, lịch gốc không đọc được bằng DOM/ảnh headless. Đồng hồ máy chạy: ${new Date().toISOString()} (múi giờ giả lập GMT+7).`, { cause: "TOOL" });
        return;
      case "YEAR": {
        const isFrom = c.name.startsWith("Từ ngày");
        const idSel = isFrom ? "#cvFilterFrom" : "#cvFilterTo";
        const param = isFrom ? "FromDate" : "ToDate";
        const probe = async (v) => {
          await go();
          await setDates(isFrom ? v : "", isFrom ? "" : v);
          const kept = await page.locator(idSel).inputValue();
          const r = await loc();
          const err = /phải lớn hơn|không hợp lệ|ngoài khoảng/i.test(r.s.text);
          return { v, kept: kept === v, sent: r.q.includes(param + "=" + v), status: r.status, rows: r.s.cards.length, empty: r.s.empty, err };
        };
        const lowVal = "2021-01-01";
        const highVal = "2027-12-31";
        const lo = await probe(lowVal);
        const hi = await probe(highVal);
        const emptyIs = isFrom ? hi : lo;
        const fullIs = isFrom ? lo : hi;
        const okAll = [lo, hi].every((x) => x.kept && x.sent && x.status === 200 && !x.err) && emptyIs.rows === 0 && emptyIs.empty && fullIs.rows > 0 && pageErrors.length === 0;
        add(c, okAll ? "Passed" : "Failed", `${lowVal}: nhan=${lo.kept} gui=${lo.sent} the=${lo.rows} baoLoi=${lo.err}; ${highVal}: nhan=${hi.kept} gui=${hi.sent} the=${hi.rows} thongBaoTrong=${hi.empty} baoLoi=${hi.err}`, { shot: await shot(c, panel) });
        return;
      }
      case "INCLUSIVE": {
        await go();
        await setDates("2026-09-24", "2026-09-24");
        const r = await loc();
        const msg = /phải lớn hơn hoặc bằng/.test(r.s.text);
        const wide = await api("SkipCount=0&MaxResultCount=200&FromDate=2026-09-23&ToDate=2026-09-25&Sorting=ReceivedAt%20DESC");
        const expect = (wide.j?.items || []).filter((i) => localDate(i.receivedAt) === "2026-09-24").length;
        const own = await api("SkipCount=0&MaxResultCount=1&FromDate=2026-09-24&ToDate=2026-09-24");
        const dates = r.s.cards.map((x) => iso(x.date));
        const ok = !msg && own.j?.totalCount === expect && expect > 0 && dates.every((d) => d === "2026-09-24");
        add(c, ok ? "Passed" : "Failed", `baoLoi=${msg} soBanGhiTheoLoc=${own.j?.totalCount} soBanGhiTrongNgayGMT7=${expect} theTrang1=${dates.length}`, { shot: await shot(c, panel) });
        return;
      }
      case "PAGE-SIZE": {
        await go();
        const s = await snap();
        add(c, s.cards.length === 10 && reqs.some((q) => q.includes("MaxResultCount=10")) ? "Passed" : "Failed", `soTheTrang1=${s.cards.length} yeuCau=MaxResultCount=10`, { shot: await shot(c, pagerBox) });
        return;
      }
      case "PAGE-EDGE": {
        const target = c.name.includes("+1") ? 11 : /[−-]1/.test(c.name) ? 9 : 10;
        await go();
        const w = await findWard(target);
        if (!w) {
          add(c, "Blocked", `Không có Địa bàn nào đang ra đúng ${target} hồ sơ`, { cause: "DATA" });
          return;
        }
        await pickTs("#cvFilterWard", w.label);
        const r = await loc();
        const p2 = r.s.pager.filter((p) => p.page === "2").length;
        const next = r.s.pager.find((p) => p.nav === "next");
        let evid = `${w.label}: trang1=${r.s.cards.length} nutTrang2=${p2} nutSauTat=${next?.dis}`;
        let ok;
        if (target === 11) {
          const s2 = await clickPage(2);
          ok = r.s.cards.length === 10 && s2.cards.length === 1;
          evid += ` trang2=${s2.cards.length}`;
        } else {
          ok = r.s.cards.length === target && p2 === 0 && (next ? next.dis : true);
        }
        add(c, ok ? "Passed" : "Failed", evid, { shot: await shot(c, pagerBox) });
        return;
      }
      case "PAGE-NAV": {
        await go();
        const w = await findWard(11);
        if (w) {
          await pickTs("#cvFilterWard", w.label);
          await loc();
        }
        let s = await snap();
        const prev1 = s.pager.find((p) => p.nav === "prev")?.dis;
        let guard = 0;
        while (!s.pager.find((p) => p.nav === "next")?.dis && guard++ < 120) s = await clickNav("next");
        const lastActive = s.pager.find((p) => p.act)?.t;
        const nextAtEnd = s.pager.find((p) => p.nav === "next")?.dis;
        const prevAtEnd = s.pager.find((p) => p.nav === "prev")?.dis;
        let g2 = 0;
        while (!s.pager.find((p) => p.nav === "prev")?.dis && g2++ < 120) s = await clickNav("prev");
        const firstActive = s.pager.find((p) => p.act)?.t;
        const prevAtStart = s.pager.find((p) => p.nav === "prev")?.dis;
        const ok = prev1 && nextAtEnd && !prevAtEnd && prevAtStart && firstActive === "1" && guard < 120;
        add(c, ok ? "Passed" : "Failed", `pham vi=${w ? w.label : "toan bo"} trangCuoi=${lastActive} (${guard} lan Sau) sauTatOCuoi=${nextAtEnd} truocTatODau=${prevAtStart} veTrang=${firstActive}`, { shot: await shot(c, pagerBox) });
        return;
      }
      case "PAGE-KEEP":
      case "PAGE-SORT": {
        await go();
        const total = await api("SkipCount=0&MaxResultCount=1&Filter=" + encodeURIComponent("Giáo dục"));
        if (!(total.j?.totalCount > 10)) {
          add(c, "Blocked", `Bộ lọc "Giáo dục" chỉ ra ${total.j?.totalCount} hồ sơ, không đủ hai trang`, { cause: "DATA" });
          return;
        }
        const withSort = c.rule === "PAGE-SORT" || c.name.includes("sắp xếp");
        await page.locator("#cvFilterQ").fill("Giáo dục");
        await loc();
        if (withSort) {
          const w = page.waitForResponse((r) => /dashboard\/petitions/.test(r.url()), { timeout: 10000 }).catch(() => null);
          await page.locator("#cvSortReceived").click();
          await w;
          await page.waitForTimeout(400);
        }
        const p1 = await snap();
        const p2 = await clickPage(2);
        const req2 = reqs[reqs.length - 1] || "";
        const keepQ = p2.q === "Giáo dục" && req2.includes("Filter=Giáo dục") && req2.includes("SkipCount=10");
        const disjoint = !p1.cards.some((x) => p2.cards.some((y) => y.code === x.code));
        const sortKept = !withSort || req2.includes("Sorting=ReceivedAt ASC");
        const d1 = p1.cards.map((x) => iso(x.date));
        const d2 = p2.cards.map((x) => iso(x.date));
        const cont = !withSort || d2[0] >= d1[d1.length - 1];
        add(c, keepQ && disjoint && sortKept && cont ? "Passed" : "Failed", `giuOTim=${keepQ} khongTrung=${disjoint} giuSapXep=${sortKept} noiTiep=${cont} yeuCauTrang2=${req2.replace(/SkipCount=10&MaxResultCount=10&?/, "")}`, { shot: await shot(c, pagerBox) });
        return;
      }
      case "PAGE-BAD": {
        await go();
        const inputs = await page.locator("#cvPagination input").count();
        const probes = [];
        for (const q of ["0", "-1", "99999", "abc"]) {
          const res = await page.goto(BASE + "/?page=" + q, { waitUntil: "domcontentloaded" });
          await page.waitForTimeout(800);
          const s = await snap();
          probes.push(`${q}:${res.status()}/the=${s.cards.length}/${LEAK.test(s.text) ? "lo" : "sach"}`);
        }
        const fiveXX = pageErrors.length;
        const ok = inputs === 0 && probes.every((p) => /^[^:]+:200\/the=[1-9]/.test(p) && p.endsWith("sach")) && fiveXX === 0;
        add(c, ok ? "Passed" : "Failed", `oNhapTrang=${inputs} ${probes.join(" ")} loi5xx=${fiveXX}`);
        return;
      }
      case "TOTAL": {
        await go();
        const info = await page.evaluate(() => {
          const region = document.querySelector("#cvPetitionCards")?.parentElement;
          const clone = region?.cloneNode(true);
          clone?.querySelectorAll(".cv-table tbody, #cvPetitionCards").forEach((e) => e.remove());
          return (clone?.innerText || "").replace(/\s+/g, " ").slice(0, 300);
        });
        const hasTotal = /\btổng\b/i.test(info);
        add(c, "Blocked", `Vùng danh sách (tiêu đề + bảng) không có dòng tổng số hồ sơ; giao diện chỉ hiện số trang. Theo D-08 chỉ ghi TC đề xuất, không chấm Không đạt. coTong=${hasTotal}`, { cause: "SPEC" });
        return;
      }
      case "SORT": {
        await go();
        const a = await snap();
        await go();
        const b = await snap();
        const dates = a.cards.map((x) => iso(x.date));
        const asc = await api("SkipCount=0&MaxResultCount=1&Sorting=ReceivedAt%20DESC");
        const newest = localDate(asc.j?.items?.[0]?.receivedAt);
        const same = JSON.stringify(a.cards.map((x) => x.code)) === JSON.stringify(b.cards.map((x) => x.code));
        const ok = monotonic(dates, "desc") && dates[0] === newest && same && reqs.some((q) => q.includes("ReceivedAt DESC"));
        add(c, ok ? "Passed" : "Failed", `ngay=${dates.slice(0, 4).join(",")} moiNhatTheoApi=${newest} thuTuOnDinhHaiLanTai=${same}`);
        return;
      }
      case "SORT-BTN": {
        await go();
        await clickPage(2);
        const w1 = page.waitForResponse((r) => /dashboard\/petitions/.test(r.url()), { timeout: 10000 }).catch(() => null);
        await page.locator("#cvSortReceived").click();
        await w1;
        await page.waitForTimeout(500);
        const s1 = await snap();
        const q1 = reqs[reqs.length - 1] || "";
        const oldest = await api("SkipCount=0&MaxResultCount=1&Sorting=ReceivedAt%20ASC");
        const oldestDay = localDate(oldest.j?.items?.[0]?.receivedAt);
        const d1 = s1.cards.map((x) => iso(x.date));
        const w2 = page.waitForResponse((r) => /dashboard\/petitions/.test(r.url()), { timeout: 10000 }).catch(() => null);
        await page.locator("#cvSortReceived").click();
        await w2;
        await page.waitForTimeout(500);
        const s2 = await snap();
        const q2 = reqs[reqs.length - 1] || "";
        const d2 = s2.cards.map((x) => iso(x.date));
        const ok1 = q1.includes("ReceivedAt ASC") && monotonic(d1, "asc") && d1[0] === oldestDay && s1.pager.find((p) => p.act)?.t === "1";
        const ok2 = q2.includes("ReceivedAt DESC") && monotonic(d2, "desc");
        add(c, ok1 && ok2 ? "Passed" : "Failed", `bamLan1: ${q1.includes("ASC") ? "ASC" : "DESC"} ngay=${d1.slice(0, 3).join(",")} cuNhatTheoApi=${oldestDay} veTrang1=${s1.pager.find((p) => p.act)?.t === "1"}; bamLan2: ${q2.includes("DESC") ? "DESC" : "ASC"} ngay=${d2.slice(0, 3).join(",")}`);
        return;
      }
      case "STATUS": {
        await go();
        const s = await snap();
        const opts = (await page.locator("#cvFilterStatus option").allTextContents()).map((t) => t.trim()).filter((t, i) => i > 0);
        const r = await api("SkipCount=0&MaxResultCount=200&Sorting=ReceivedAt%20DESC");
        const labels = [...new Set((r.j?.items || []).map((i) => i.statusLabel))];
        const notIn = labels.filter((l) => !opts.includes(l));
        const uiBad = s.cards.filter((x) => !opts.includes(x.status) || /^[A-Z_]{4,}$/.test(x.status));
        const first = s.cards[0];
        await page.goto(BASE + first.href, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(800);
        const detail = (await snap()).text;
        const same = detail.includes(first.status);
        add(c, notIn.length === 0 && uiBad.length === 0 && same ? "Passed" : "Failed", `nhanTrenDanhSach=${labels.length} khongCoTrongDroplist=${notIn.length}${notIn.length ? " (" + notIn.join(" / ") + ")" : ""} theTrang1Sai=${uiBad.length} chiTietTrungCot=${same}`);
        return;
      }
      case "EMPTYCELL": {
        await go();
        const r = await api("SkipCount=0&MaxResultCount=200&Sorting=ReceivedAt%20DESC");
        const items = r.j?.items || [];
        const none = items.find((i) => !i.assignedOrganizationUnitName);
        const has = items.find((i) => i.assignedOrganizationUnitName);
        const check = async (it) => {
          await page.locator("#cvFilterQ").fill(it.petitionId);
          const x = await loc();
          return x.s.cards[0];
        };
        const globalBad = /\b(null|undefined|NaN)\b/.test((await snap()).text);
        if (!none) {
          add(c, "Blocked", `Trong ${items.length} hồ sơ mới nhất không có hồ sơ nào chưa gán đơn vị để đo ô trống. coNull=${globalBad}`, { cause: "DATA" });
          return;
        }
        const cardNone = await check(none);
        const cardHas = has ? await check(has) : null;
        const okNone = cardNone && (cardNone.unit === "—" || cardNone.unit === "-");
        const okHas = !cardHas || cardHas.unit === has.assignedOrganizationUnitName;
        add(c, okNone && okHas && !globalBad ? "Passed" : "Failed", `chuaGan=${cardNone ? JSON.stringify(cardNone.unit) : "khong thay the"} daGan=${cardHas ? (okHas ? "dung ten" : "sai") : "khong co mau"} coNull=${globalBad}`);
        return;
      }
      case "STT": {
        await go();
        const s = await snap();
        add(c, "Blocked", `Không áp dụng: danh sách dạng bảng 7 cột (Thông tin hồ sơ, Thông tin người gửi, Lĩnh vực, Địa bàn, Đơn vị xử lý, Trạng thái, hành động), không có cột STT (coSTT=${/\bSTT\b|Số thứ tự/.test(s.text)}). Ghi TC đề xuất nếu BA muốn cột STT.`, { cause: "SPEC" });
        return;
      }
      case "ELLIPSIS": {
        await go();
        const info = await page.evaluate(() => {
          const out = [];
          document.querySelectorAll(".cv-table td [class*=cv-table__]").forEach((el) => {
            const cs = getComputedStyle(el);
            const clipped = el.scrollWidth > el.clientWidth + 2 || (cs.overflow !== "visible" && el.scrollHeight > el.clientHeight + 2);
            if (clipped) out.push({ cls: el.className.slice(0, 40), title: el.getAttribute("title") || "" });
          });
          return { clipped: out, hScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 };
        });
        if (info.clipped.length === 0) {
          add(c, "Blocked", `Trong 10 dòng bảng trang 1 không có chữ nào vượt khung để đo cắt «...» và tooltip. Trang cuộn ngang=${info.hScroll}`, { cause: "DATA" });
          return;
        }
        const ok = !info.hScroll && info.clipped.every((x) => x.title);
        add(c, ok ? "Passed" : "Failed", `biCat=${info.clipped.length} coTitle=${info.clipped.filter((x) => x.title).length} cuonNgang=${info.hScroll}`);
        return;
      }
      case "NEWTAB-MENU": {
        await go();
        const first = (await snap()).cards[0];
        const popupP = ctx.waitForEvent("page", { timeout: 6000 }).catch(() => null);
        await page.locator("a.cv-row-action").first().click({ modifiers: ["Control"] });
        const pop = await popupP;
        const actionUrl = pop ? new URL(pop.url()).pathname : "";
        if (pop) await pop.close();
        const popupP2 = ctx.waitForEvent("page", { timeout: 6000 }).catch(() => null);
        await page.locator("a.cv-table__code").first().click({ modifiers: ["Control"] });
        const pop2 = await popupP2;
        const codeUrl = pop2 ? new URL(pop2.url()).pathname + new URL(pop2.url()).hash : "";
        if (pop2) await pop2.close();
        const okAction = first.href.startsWith("/ho-so/") && actionUrl === first.href;
        const okCode = codeUrl.startsWith("/ho-so/" + first.code);
        add(c, okAction && okCode ? "Passed" : "Failed", `XemChiTiet: href=${first.href} thẻ mới mở=${actionUrl || "không"}; Mã hồ sơ: href="${first.lookup}" thẻ mới mở=${codeUrl || "không mở"}`);
        return;
      }
      case "NEWTAB": {
        await go();
        const first = (await snap()).cards[0];
        const tabs0 = ctx.pages().length;
        await page.locator("a.cv-row-action").first().click();
        await page.waitForURL(/\/ho-so\//, { timeout: 8000 }).catch(() => null);
        const u1 = new URL(page.url()).pathname;
        const tabs1 = ctx.pages().length;
        await page.goBack({ waitUntil: "domcontentloaded" });
        await page.waitForFunction(() => document.querySelectorAll(".cv-table tbody tr .cv-table__code").length > 0, { timeout: 15000 }).catch(() => null);
        const back1 = new URL(page.url()).pathname;
        await go();
        await page.locator("a.cv-table__code").first().click();
        await page.waitForTimeout(1200);
        const u2 = new URL(page.url()).pathname;
        const tabs2 = ctx.pages().length;
        const ok = u1 === first.href && tabs1 === tabs0 && back1 === "/" && u2 === first.href && tabs2 === tabs0;
        add(c, ok ? "Passed" : "Failed", `XemChiTiet: ${u1} soThe=${tabs1}/${tabs0} Back=${back1}; MaHoSo: ${u2} soThe=${tabs2}/${tabs0}`);
        return;
      }
      case "HIDDEN": {
        const piiRe = /[\w.+-]+@[\w-]+\.[\w.-]+|\b0\d{9}\b/g;
        await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
        const homeText = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
        const baseline = new Set(homeText.match(piiRe) || []);
        const res = await page.goto(BASE + "/ho-so/KN-KHONGCO-QA-" + Date.now().toString().slice(-4), { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(800);
        const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
        const msg = /không tìm thấy|không tồn tại|không có hồ sơ|404/i.test(text);
        // Email/SĐT liên hệ của chính cổng (chân trang) có sẵn ở trang chủ nên không tính là lộ dữ liệu người dân.
        const extra = (text.match(piiRe) || []).filter((m) => !baseline.has(m));
        const pii = extra.length > 0;
        const leak = LEAK.test(text);
        const okNon = (res.status() === 404 || msg) && !leak && !pii;
        add(c, okNon ? "Blocked" : "Failed", `Mã không tồn tại: http=${res.status()} thongBaoKhongThay=${msg} loSQL/stack=${leak} loEmail/SDT=${pii}. Nhánh «đã hủy»: chưa có mã hồ sơ đã hủy để đo (thiếu dữ liệu)${okNon ? ", nên chưa kết luận Đạt cho cả case" : ""}.`, okNon ? { cause: "DATA" } : {});
        return;
      }
      case "FILE": {
        await go();
        const first = (await snap()).cards.slice(0, 10).map((x) => x.href);
        let found = null;
        for (const h of first) {
          await page.goto(BASE + h, { waitUntil: "domcontentloaded" });
          await page.waitForTimeout(600);
          const link = page.locator('a[download]:visible, a:has-text("Tải xuống"):visible, a:has-text("Xem tệp"):visible, button:has-text("Tải xuống"):visible').first();
          if (await link.count()) {
            found = { h, link };
            break;
          }
        }
        if (!found) {
          add(c, "Blocked", `Trong ${first.length} hồ sơ trang 1 không có hồ sơ nào có tệp công khai để tải`, { cause: "DATA" });
          return;
        }
        const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 8000 }).catch(() => null), found.link.click()]);
        add(c, dl ? "Passed" : "Failed", `hoSo=${found.h} taiDuoc=${!!dl} tenTep=${dl ? dl.suggestedFilename().slice(0, 40) : ""}`);
        return;
      }
      default:
        add(c, "Blocked", "Chưa gắn bước đo cho nhóm " + c.rule, { cause: "TOOL" });
    }
  }

  for (const c of cases) {
    pageErrors.length = 0;
    const n0 = results.length;
    try {
      let timer;
      await Promise.race([score(c), new Promise((_, rej) => (timer = setTimeout(() => rej(new Error("quá 90 giây")), 90000)))]).finally(() => clearTimeout(timer));
    } catch (err) {
      if (results.length === n0) add(c, "Blocked", "Lỗi khi thao tác: " + String(err.message || err).split("\n")[0].slice(0, 200), { cause: "TOOL" });
      await resetPage();
    }
    const last = results[results.length - 1];
    if (last && KNOWN_BAD.test(last.evidence)) last.status = "INVALIDATED";
    console.log(last.id, last.status, last.evidence.slice(0, 140));
  }
  await browser.close();

  const dup = results.filter((r, i) => i > 0 && r.evidence === results[i - 1].evidence && r.rule !== results[i - 1].rule);
  const hygiene = dup.length ? "KHÔNG SẠCH: " + dup.map((d) => d.id).join(",") : "SẠCH";

  const map = new Map(prev.map((x) => [x.id, { id: x.id, status: x.status, evidence: x.evidence, from: "run1" }]));
  for (const r of results) map.set(r.id, { id: r.id, status: r.status, evidence: r.evidence, from: "run2" });
  const merged = [...map.values()];
  const count = (arr) => arr.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {});
  fs.writeFileSync(path.join(OUT, "ket-qua-qdqa.json"), JSON.stringify(results, null, 2));
  fs.writeFileSync(path.join(OUT, "ket-qua-gop.json"), JSON.stringify(merged, null, 2));

  const by = (s) => results.filter((r) => r.status === s);
  const lines = [];
  lines.push("# Báo cáo kiểm thử — MTTQ PUB-01 (lượt chạy lại 92 case có kỳ vọng QA quyết)", "");
  lines.push("## Dấu vân tay môi trường");
  lines.push(`- URL đã bắn vào: ${BASE}/ (HTTP ${home.status}, tiêu đề «${title}»)`);
  lines.push("- Phiên bản hệ thống: không lấy được (hệ ngoài kho). Commit kho kiểm thử: xem git log");
  lines.push("- Tài khoản: không đăng nhập (khách công khai)");
  lines.push(`- Thời điểm: ${t0} → ${new Date().toISOString()} · Run ID: ${RUN_ID} · Trình duyệt headless Chromium, múi giờ giả lập GMT+7`);
  lines.push("- Lane: ui. Chỉ đọc, không tạo dữ liệu, không payload script/SQL.");
  lines.push("", "## Số liệu");
  lines.push(`- Lượt này: ${cases.length} case · ${JSON.stringify(count(results))}`);
  lines.push(`- Gộp với lượt trước (223 case không chạy lại): ${JSON.stringify(count(merged))} / ${merged.length}`);
  lines.push(`- Cổng dụng cụ đo: ĐẠT (self-test 10/10) · Vệ sinh dữ liệu: ${hygiene}`);
  lines.push("", "## Giới hạn của phép đo này");
  lines.push("- Kỳ vọng của 92 case là kỳ vọng QA tự quyết (decisions.md D-08, D-09), chưa phải đặc tả khách. Fail ở đây là «lệch kỳ vọng QA», chưa phải bug.");
  lines.push("- Ảnh chụp chỉ chụp vùng bộ lọc và thanh phân trang để không lưu tên người gửi. Case về danh sách/chi tiết dùng bằng chứng DOM và API.");
  lines.push("- Case FAIL chưa có video và trace; chạy lại riêng case đó khi phân tích (analyze-failure).");
  lines.push("- Lịch ngày là lịch gốc của trình duyệt nên PUB01_197 và PUB01_214 không đo được.");
  lines.push("", "## FAIL");
  for (const r of by("Failed")) lines.push(`- ${r.id} (${r.rule}): ${r.evidence}${r.shot ? " · " + r.shot : ""}`);
  lines.push("", "## BLOCKED");
  for (const r of by("Blocked")) lines.push(`- ${r.id} (${r.cause || "?"}): ${r.evidence}`);
  lines.push("", "## PASS");
  lines.push(by("Passed").map((r) => r.id).join(", "));
  lines.push("", "## Dọn dẹp", "- Không tạo dữ liệu nghiệp vụ nào, không có QA-AUTOTEST cần dọn (chuỗi QA-AUTOTEST chỉ gõ vào ô tìm/ô lọc, không lưu).");
  fs.writeFileSync(path.join(OUT, "BATCH-REPORT.md"), lines.join("\n") + "\n");

  let excel = "bỏ qua";
  if (!NO_EXCEL) {
    try {
      const wb2 = new ExcelJS.Workbook();
      await wb2.xlsx.readFile(XLSX);
      const ws2 = wb2.getWorksheet(SHEET);
      const st = new Map(merged.map((m) => [m.id, m.status]));
      ws2.eachRow((row, i) => {
        if (i === 1) return;
        const id = row.getCell(cId).value;
        if (typeof id === "string" && st.has(id)) row.getCell(cRes).value = st.get(id);
      });
      await wb2.xlsx.writeFile(XLSX);
      excel = "đã ghi";
    } catch (e) {
      excel = e.code || e.message;
    }
  }
  console.log(JSON.stringify({ luot: count(results), gop: count(merged), excel, hygiene }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
