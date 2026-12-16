/**
 * Hard mutate P0 — QA-AUTOTEST-D- trên form Edit (iframe hoặc full page).
 * 2026-12-16 v4: fill theo name= trong frame/Edit
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  ROOT,
  BASE,
  ACC_ALIAS,
  loadAccounts,
  login,
  gotoCheck,
  fillVisibleSearch,
  snap,
  writeResultMd,
  writeExcelResults,
  chromium,
} from "./lib/deep-common.mjs";

const PRE = "QA-AUTOTEST-D";
const STAMP = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

const TARGETS = [
  {
    sheet: "Tiep-nhan-CTV",
    id: "TN_CTV_45",
    kind: "reception_ui",
    listVerify: "/Admin/Merit/CongDuc/CongDuc",
  },
  {
    sheet: "DT-Quan-ly-cong-duc",
    id: "QT_57",
    kind: "edit_form",
    list: "/Admin/Merit/CongDuc/CongDuc",
    edit: "/Admin/Merit/CongDuc/CongDuc/Edit",
    openText: /Ghi nhận công đức/i,
    saveText: /Lưu\s*&\s*cấp phiếu|Lưu và cấp/i,
    fill: async (ctx, marker) => {
      await fillNamed(ctx, "DonorName", marker);
      await fillNamed(ctx, "DonorPlace", "QA mutate LS");
      await fillNamed(ctx, "DonorPhone", "0901000009");
      await fillNamed(ctx, "Content", `${PRE} mutate`);
      await fillNamed(ctx, "Amount", "100000");
      await clickChip(ctx, "100.000");
      return ["DonorName", "Amount"];
    },
  },
  {
    sheet: "DT-Quan-ly-thu",
    id: "TCQ_75",
    kind: "edit_form",
    list: "/Admin/Merit/CongDuc/Thu",
    edit: "/Admin/Merit/CongDuc/Thu/Edit",
    openText: /Thêm|Lập phiếu thu/i,
    saveText: /Lưu\s*&\s*chốt|Lưu và chốt/i,
    fill: async (ctx, marker) => {
      await fillNamed(ctx, "Name", marker);
      await fillNamed(ctx, "Source", "QA mutate");
      await fillNamed(ctx, "Amount", "100000");
      await clickChip(ctx, "100.000");
      return ["Name", "Amount"];
    },
  },
  {
    sheet: "DT-Quan-ly-chi",
    id: "TCQ_82",
    kind: "edit_form",
    list: "/Admin/Merit/CongDuc/Chi",
    edit: "/Admin/Merit/CongDuc/Chi/Edit",
    openText: /Thêm|Lập phiếu chi/i,
    saveText: /Lưu\s*&\s*gửi duyệt|Lưu và gửi/i,
    fill: async (ctx, marker) => {
      await fillNamed(ctx, "Name", marker);
      await fillNamed(ctx, "Description", `${PRE} chi`);
      await fillNamed(ctx, "Amount", "50000");
      await clickChip(ctx, "50.000");
      return ["Name", "Amount"];
    },
  },
  {
    sheet: "DT-Diem-tiep-nhan",
    id: "DTN_19",
    kind: "edit_form",
    list: "/Admin/Merit/CongDuc/DiemTiepNhan",
    edit: "/Admin/Merit/CongDuc/DiemTiepNhan/Edit",
    openText: /\+ Thêm điểm|Thêm điểm/i,
    saveText: /^Lưu$|Lưu điểm/i,
    fill: async (ctx, marker) => {
      const byName =
        (await ctx.locator('input[name="Name"], input[name="Title"], input[name="PointName"]').count()) > 0
          ? ctx.locator('input[name="Name"], input[name="Title"], input[name="PointName"]').first()
          : ctx.getByPlaceholder(/Bàn tiếp nhận|Chính điện|VD:/i).first();
      await setVal(ctx, byName, marker);
      const short = ctx
        .locator('input[name="ShortName"], input[name="Code"]')
        .or(ctx.getByPlaceholder(/Điểm 01|Tên ngắn/i))
        .first();
      if ((await short.count()) > 0) await setVal(ctx, short, marker.slice(0, 36));
      return ["Name"];
    },
  },
  {
    sheet: "DT-Loai-hien-vat",
    id: "LHV_01",
    kind: "edit_form",
    list: "/Admin/Merit/CongDuc/HienVat",
    edit: "/Admin/Merit/CongDuc/HienVat/Edit",
    openText: /\+ Thêm loại|Thêm loại hiện vật/i,
    saveText: /^Lưu$|Lưu loại/i,
    fill: async (ctx, marker) => {
      const byName =
        (await ctx.locator('input[name="Name"], input[name="Title"]').count()) > 0
          ? ctx.locator('input[name="Name"], input[name="Title"]').first()
          : ctx.getByPlaceholder(/VD:|tên|loại/i).first();
      await setVal(ctx, byName, marker);
      return ["Name"];
    },
  },
  {
    sheet: "DT-Tai-khoan-nhan",
    id: "TKN_01",
    kind: "page_form",
    list: "/Admin/Merit/CongDuc/TaiKhoan",
    create: "/Admin/Merit/CongDuc/TaiKhoan/Edit",
    openText: /Thêm|Tạo/i,
    saveText: /Lưu|Save/i,
    fill: async (ctx, marker) => {
      const code = `D${Date.now().toString().slice(-8)}`;
      await fillNamed(ctx, "FundName", marker);
      await fillNamed(ctx, "AccountNo", code);
      await fillNamed(ctx, "BankName", "VietinBank");
      await fillNamed(ctx, "AccountName", marker);
      await fillNamed(ctx, "FundCode", code);
      const bank = ctx.locator('select[name="BankBin"]').first();
      if ((await bank.count()) > 0) {
        const opt = bank.locator("option:not([value=''])").nth(1);
        if ((await opt.count()) > 0)
          await bank.selectOption(await opt.getAttribute("value")).catch(() => {});
      }
      const fund = ctx.locator('input[name="FundIds"][type="checkbox"]').first();
      if ((await fund.count()) > 0) await fund.check().catch(() => {});
      const active = ctx.locator('input[name="IsActive"][type="checkbox"]').first();
      if ((await active.count()) > 0 && !(await active.isChecked()))
        await active.check().catch(() => {});
      return ["FundName", "AccountNo"];
    },
  },
  {
    sheet: "Man-hinh-khach",
    id: "CD_33",
    kind: "blocked_captcha",
    note: "Public /cong-duc tạo QR cần CAPTCHA tay",
  },
];

function markerFor(id) {
  return `${PRE}-${id}-${Date.now().toString().slice(-8)}`;
}

async function setVal(scope, locator, value) {
  const el = locator.first();
  if ((await el.count()) === 0) return false;
  await el.click({ timeout: 4000 }).catch(() => {});
  await el.fill("").catch(() => {});
  const ok = await el
    .evaluate((node, val) => {
      const proto =
        node.tagName === "TEXTAREA"
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype;
      const desc = Object.getOwnPropertyDescriptor(proto, "value");
      if (desc?.set) desc.set.call(node, val);
      else node.value = val;
      node.dispatchEvent(new Event("input", { bubbles: true }));
      node.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, String(value))
    .catch(() => false);
  if (!ok) await el.fill(String(value)).catch(() => {});
  return true;
}

async function fillNamed(ctx, name, value) {
  const el = ctx.locator(`input[name="${name}"], textarea[name="${name}"]`).first();
  return setVal(ctx, el, value);
}

async function clickChip(ctx, lab) {
  const chip = ctx
    .locator("button, a, [role=button]")
    .filter({ hasText: new RegExp(`^\\s*${lab.replace(/\./g, "\\.")}\\s*$`) })
    .first();
  if ((await chip.count()) > 0) {
    await chip.click({ force: true }).catch(() => {});
    return true;
  }
  return false;
}

async function clickSave(ctx, page, saveText) {
  // iframe Edit: nút primary đôi khi offsetWidth=0 → tránh :visible
  let btn = ctx.locator("button[type=submit], input[type=submit]").filter({ hasText: saveText }).first();
  if ((await btn.count()) === 0) {
    btn = ctx.locator("button, input[type=submit]").filter({ hasText: saveText }).first();
  }
  if ((await btn.count()) === 0) {
    btn = ctx
      .locator("button[type=submit], button.rc-btn--primary, button.btn-primary")
      .filter({ hasText: /Lưu|cấp phiếu|chốt|gửi duyệt|Tạo/i })
      .first();
  }
  if ((await btn.count()) === 0) return { clicked: false, ok: false, reason: "no save btn" };
  await btn.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" })).catch(() => {});
  await page.waitForTimeout(200);
  await btn.click({ force: true, timeout: 8000 }).catch(async () => {
    await btn.evaluate((el) => el.click());
  });
  await page.waitForTimeout(2500);
  // iframe may navigate/close — check main + remaining frames
  let body = await page.locator("body").innerText().catch(() => "");
  for (const f of page.frames()) {
    if (f === page.mainFrame()) continue;
    const t = await f.locator("body").innerText().catch(() => "");
    if (t) body += "\n" + t;
  }
  const ok = /thành công|đã lưu|đã tạo|đã ghi nhận|đã chốt|đã gửi|created|saved/i.test(body);
  const err = /bắt buộc|vui lòng nhập|validation|không hợp lệ/i.test(body.slice(0, 3000));
  return {
    clicked: true,
    ok: ok || !err,
    bodySnippet: body.replace(/\s+/g, " ").slice(0, 220),
  };
}

/** Prefer iframe Edit form; fallback navigate full-page Edit. */
async function openEditContext(page, t) {
  await gotoCheck(page, t.list);
  await page.waitForTimeout(500);
  const cta = page.locator("a,button").filter({ hasText: t.openText }).first();
  if ((await cta.count()) > 0) {
    await cta.click().catch(() => {});
    await page.waitForTimeout(1500);
  }
  // wait for iframe Edit
  let frame = null;
  for (let i = 0; i < 10; i++) {
    frame = page.frames().find((f) => /\/Edit(\?|$)/i.test(f.url()));
    if (frame) break;
    await page.waitForTimeout(300);
  }
  if (frame) {
    await frame.waitForLoadState("domcontentloaded").catch(() => {});
    await page.waitForTimeout(400);
    return { ctx: frame, via: "iframe:" + frame.url().slice(-40), page };
  }
  try {
    const fl = page.frameLocator(`iframe[src*="Edit"]`);
    await fl.locator('input[name], textarea[name]').first().waitFor({ timeout: 4000 });
    return { ctx: fl, via: "frameLocator", page };
  } catch {}
  // full page edit
  const r = await gotoCheck(page, t.edit || t.create);
  if (!r.is404 && !r.is500) return { ctx: page, via: "fullpage", page };
  return null;
}

async function verifyInList(page, listPath, marker) {
  await gotoCheck(page, listPath);
  await page.waitForTimeout(500);
  await fillVisibleSearch(page, marker);
  await page.waitForTimeout(1000);
  const body = await page.locator("body").innerText().catch(() => "");
  return { found: body.includes(marker) };
}

async function tryCleanup(page, listPath, marker) {
  await gotoCheck(page, listPath);
  await fillVisibleSearch(page, marker);
  await page.waitForTimeout(600);
  const row = page.locator(`tr:has-text("${marker}")`).first();
  if ((await row.count()) === 0) return { cleaned: false, reason: "no row" };
  const del = row.locator('a:has-text("Xóa"), button:has-text("Xóa"), a[href*="Delete"]').first();
  if ((await del.count()) === 0) return { cleaned: false, reason: "no delete" };
  page.once("dialog", (d) => d.accept().catch(() => {}));
  await del.click().catch(() => {});
  await page.waitForTimeout(800);
  const confirm = page.locator('button:has-text("Xóa"), button:has-text("Đồng ý")').first();
  if ((await confirm.count()) > 0) await confirm.click().catch(() => {});
  return { cleaned: true };
}

async function mutateReceptionUi(page, marker, evDir, id, listVerify) {
  await gotoCheck(page, "/tiep-nhan-cong-duc");
  await page.waitForTimeout(1000);
  const card = page.locator("text=Bàn tiếp nhận chính").first();
  if ((await card.count()) > 0) {
    await card.click().catch(() => {});
    await page.waitForTimeout(300);
  }
  const start = page.getByRole("button", { name: /Bắt đầu tiếp nhận/i }).first();
  if ((await start.count()) > 0) {
    await start.click().catch(() => {});
    await page.waitForTimeout(1800);
  }
  await snap(page, evDir, `${id}_form`);
  await fillNamed(page, "DonorName", marker).catch(() => {});
  // reception may use placeholders without name
  const name = page.getByPlaceholder(/Bà Trần Thị Mai/i).first();
  if ((await name.count()) > 0) await setVal(page, name, marker);
  await page.getByPlaceholder(/quê quán|Lộc Bình|địa chỉ/i).first().fill("QA mutate LS").catch(() => {});
  await page.getByPlaceholder(/0912345678/i).first().fill("0901000009").catch(() => {});
  await page.getByPlaceholder(/Cầu bình an/i).first().fill(`${PRE} mutate`).catch(() => {});
  await clickChip(page, "100.000");
  await page.getByPlaceholder(/Tiền khách đưa|khách đưa/i).first().fill("100000").catch(() => {});
  const saved = await clickSave(page, page, /Tạo phiếu\s*&\s*in|Tạo phiếu/i);
  await snap(page, evDir, `${id}_after_save`);
  const verified = await verifyInList(page, listVerify, marker);
  await snap(page, evDir, `${id}_list`);
  return {
    status: verified.found ? "PASS" : "FAIL",
    note: `saveOk=${saved.ok}; listHit=${verified.found}; marker=${marker}`,
    evidence: path.join(evDir, `${id}_after_save.png`),
  };
}

async function mutateEditForm(page, t, marker, evDir) {
  const opened = await openEditContext(page, t);
  if (!opened) {
    return {
      status: "FAIL",
      note: "Không mở form Edit/iframe",
      evidence: await snap(page, evDir, `${t.id}_no_open`),
    };
  }
  const { ctx } = opened;
  await snap(page, evDir, `${t.id}_form`);
  const steps = await t.fill(ctx, marker);
  // read back DonorName/Name
  let readBack = "";
  try {
    const n = ctx.locator('input[name="DonorName"], input[name="Name"]').first();
    if ((await n.count()) > 0) readBack = await n.inputValue().catch(() => "");
  } catch {}
  const saved = await clickSave(ctx, page, t.saveText);
  await snap(page, evDir, `${t.id}_after_save`);
  const verified = await verifyInList(page, t.list, marker);
  await snap(page, evDir, `${t.id}_list`);
  let cleanup = { cleaned: false };
  if (verified.found) cleanup = await tryCleanup(page, t.list, marker);
  return {
    status: verified.found ? "PASS" : "FAIL",
    note: `via=${opened.via}; steps=${steps.join(",")}; readBack=${readBack.slice(0, 40)}; saveOk=${saved.ok}; listHit=${verified.found}; cleanup=${cleanup.cleaned}; marker=${marker}`,
    evidence: path.join(evDir, `${t.id}_after_save.png`),
  };
}

async function mutatePageForm(page, t, marker, evDir) {
  let via = "create-url";
  if (t.create) {
    const r = await gotoCheck(page, t.create);
    if (r.is404 || r.is500) {
      await gotoCheck(page, t.list);
      const cta = page.locator("a,button").filter({ hasText: t.openText }).first();
      if ((await cta.count()) > 0) {
        await cta.click().catch(() => {});
        await page.waitForTimeout(1200);
        via = "cta";
      }
    } else {
      await page.waitForTimeout(600);
    }
  } else {
    await gotoCheck(page, t.list);
    const cta = page.locator("a,button").filter({ hasText: t.openText }).first();
    if ((await cta.count()) > 0) {
      await cta.click().catch(() => {});
      await page.waitForTimeout(1000);
      via = "cta";
    }
  }
  await snap(page, evDir, `${t.id}_form`);
  const steps = await t.fill(page, marker);
  if (!steps.length) {
    return {
      status: "FAIL",
      note: `Không fill được via=${via}`,
      evidence: await snap(page, evDir, `${t.id}_empty`),
    };
  }
  const saved = await clickSave(page, page, t.saveText);
  await snap(page, evDir, `${t.id}_after_save`);
  // also search partial marker (code may truncate)
  const verified = await verifyInList(page, t.list, marker);
  await snap(page, evDir, `${t.id}_list`);
  let cleanup = { cleaned: false };
  if (verified.found) cleanup = await tryCleanup(page, t.list, marker);
  return {
    status: verified.found ? "PASS" : "FAIL",
    note: `via=${via}; steps=${steps.join(",")}; saveOk=${saved.ok}; listHit=${verified.found}; cleanup=${cleanup.cleaned}; marker=${marker}`,
    evidence: path.join(evDir, `${t.id}_after_save.png`),
  };
}

async function main() {
  const outDir = path.join(ROOT, "results", `run-hard-mutate-p0-${STAMP.slice(0, 10)}`);
  const evDir = path.join(outDir, "evidence");
  fs.mkdirSync(evDir, { recursive: true });

  const accounts = loadAccounts();
  const acc = accounts[ACC_ALIAS] || accounts.host_admin;
  if (!acc) throw new Error(`Missing ${ACC_ALIAS}/host_admin`);

  const results = [];
  const record = (sheet, id, status, note, evidence = "") => {
    results.push({ wave: "HARD-MUTATE", sheet, id, status, note, evidence });
    console.log(`[MUT][${status.padEnd(8)}] ${sheet}/${id}: ${String(note).slice(0, 160)}`);
  };

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  if (!(await login(page, acc.user, acc.pass))) {
    record("(sheet)", "LOGIN", "FAIL", "Login failed");
    await browser.close();
    writeResultMd({
      outDir,
      title: "Hard mutate P0",
      wave: "HARD-MUTATE",
      results,
      scopeNote: `PRE=${PRE}`,
    });
    return;
  }
  record("(sheet)", "LOGIN", "PASS", `logged in as ${acc.user}`);

  for (const t of TARGETS) {
    const marker = markerFor(t.id);
    try {
      if (t.kind === "blocked_captcha") {
        record(t.sheet, t.id, "BLOCKED", t.note, "");
        continue;
      }
      let r;
      if (t.kind === "reception_ui") r = await mutateReceptionUi(page, marker, evDir, t.id, t.listVerify);
      else if (t.kind === "edit_form") r = await mutateEditForm(page, t, marker, evDir);
      else if (t.kind === "page_form") r = await mutatePageForm(page, t, marker, evDir);
      else r = { status: "NOT TEST", note: t.kind, evidence: "" };
      record(t.sheet, t.id, r.status, r.note, r.evidence || "");
    } catch (e) {
      record(t.sheet, t.id, "FAIL", `exception: ${String(e.message || e).slice(0, 180)}`);
      await snap(page, evDir, `${t.id}_ex`).catch(() => "");
    }
  }

  await browser.close();
  writeResultMd({
    outDir,
    title: "Hard mutate P0 — QA-AUTOTEST-D (v4 iframe/Edit)",
    wave: "HARD-MUTATE",
    results,
    scopeNote: `PRE=${PRE}; Edit iframe named fields; CAPTCHA public BLOCKED`,
  });
  const xls = await writeExcelResults(results, STAMP);
  console.log("Excel:", xls);
  const pass = results.filter((r) => r.status === "PASS").length;
  const fail = results.filter((r) => r.status === "FAIL").length;
  const blocked = results.filter((r) => r.status === "BLOCKED").length;
  console.log(`DONE mutate PASS=${pass} FAIL=${fail} BLOCKED=${blocked} → ${outDir}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
