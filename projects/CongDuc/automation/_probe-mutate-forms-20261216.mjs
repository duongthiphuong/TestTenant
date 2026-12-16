/** Probe modal field structure for hard mutate */
import fs from "fs";
import path from "path";
import {
  ROOT,
  ACC_ALIAS,
  loadAccounts,
  login,
  gotoCheck,
  chromium,
} from "./lib/deep-common.mjs";

const out = path.join(ROOT, "results", "probe-mutate-forms-20261216");
fs.mkdirSync(out, { recursive: true });

async function dumpDialog(page, name) {
  await page.waitForTimeout(800);
  const data = await page.evaluate(() => {
    const root =
      document.querySelector('[role="dialog"]') ||
      document.querySelector(".modal.show") ||
      document.querySelector(".modal") ||
      document.body;
    const els = [...root.querySelectorAll("input, textarea, select, button")].slice(0, 60);
    return {
      rootTag: root.tagName + (root.className || "").toString().slice(0, 80),
      url: location.href,
      fields: els.map((el) => ({
        tag: el.tagName,
        type: el.type || "",
        name: el.name || "",
        id: el.id || "",
        ph: el.placeholder || "",
        val: String(el.value || "").slice(0, 40),
        text: (el.innerText || "").slice(0, 40),
        aria: el.getAttribute("aria-label") || "",
        visible: !!(el.offsetWidth || el.offsetHeight),
        ro: el.readOnly,
        dis: el.disabled,
      })),
    };
  });
  fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(data, null, 2));
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
  console.log(name, "fields", data.fields.filter((f) => f.visible && f.tag !== "BUTTON").length);
  return data;
}

const accounts = loadAccounts();
const acc = accounts[ACC_ALIAS] || accounts.host_admin;
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await login(page, acc.user, acc.pass);

// QT_57
await gotoCheck(page, "/Admin/Merit/CongDuc/CongDuc");
await page.locator("a,button").filter({ hasText: /Ghi nhận công đức/i }).first().click().catch(() => {});
await dumpDialog(page, "QT_57");

// TCQ_75
await gotoCheck(page, "/Admin/Merit/CongDuc/Thu");
await page.locator("a,button").filter({ hasText: /Thêm|Lập phiếu thu|Phiếu thu/i }).first().click().catch(() => {});
await dumpDialog(page, "TCQ_75");

// TCQ_82
await gotoCheck(page, "/Admin/Merit/CongDuc/Chi");
await page.locator("a,button").filter({ hasText: /Thêm|Lập phiếu chi|Phiếu chi/i }).first().click().catch(() => {});
await dumpDialog(page, "TCQ_82");

// DTN
await gotoCheck(page, "/Admin/Merit/CongDuc/DiemTiepNhan");
await page.locator("a,button").filter({ hasText: /Thêm/i }).first().click().catch(() => {});
await dumpDialog(page, "DTN_19");
await gotoCheck(page, "/Admin/Merit/CongDuc/DiemTiepNhan/Create");
await dumpDialog(page, "DTN_19_create");

// LHV
await gotoCheck(page, "/Admin/Merit/CongDuc/HienVat");
await page.locator("a,button").filter({ hasText: /Thêm/i }).first().click().catch(() => {});
await dumpDialog(page, "LHV_01");

await browser.close();
console.log("wrote", out);
