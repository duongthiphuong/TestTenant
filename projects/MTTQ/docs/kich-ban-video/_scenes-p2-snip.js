timings.push(await sync('02', async () => {
      const edit = page.getByRole('link', { name: /Sửa|Chỉnh sửa/i }).or(page.getByRole('button', { name: /Sửa|Chỉnh sửa/i })).first();
      if (await edit.count()) {
        await pointClick(page, edit);
        await sleep(700);
        const cancel = page.getByRole('button', { name: /Đóng|Hủy|Quay lại/i }).or(page.getByRole('link', { name: /Đóng|Hủy|Quay lại/i })).first();
        if (await cancel.count()) await pointClick(page, cancel);
        else if (petitionId) await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
      }
    }));

    timings.push(await sync('03', async () => {
      const huy = page.locator('button:visible, a.btn:visible').filter({ hasText: /Hủy tiếp nhận/i }).first();
      if (await huy.count()) {
        await pointTo(page, huy);
        await sleep(400);
      }
    }));

    timings.push(await sync('04', async () => {
      const phoi = page.locator('button:visible, a.btn:visible').filter({ hasText: /phối hợp/i }).first();
      if (await phoi.count()) {
        await pointClick(page, phoi);
        await sleep(700);
        const close = page.locator('.modal.show button:visible').filter({ hasText: /Đóng|Hủy|Close/i }).first();
        if (await close.count()) await pointClick(page, close);
        else await page.keyboard.press('Escape').catch(() => {});
      }
    }));

    async function dismissOpenModals() {
      const hist = page.locator('#modalRoutingStepHistory.show');
      if (await hist.isVisible().catch(() => false)) {
        const close = hist.locator('button:visible').filter({ hasText: /Đóng|Close|Hủy/i }).first();
        if (await close.count()) await close.click().catch(() => {});
        else await page.keyboard.press('Escape').catch(() => {});
        await page.waitForSelector('#modalRoutingStepHistory.show', { state: 'hidden', timeout: 8000 }).catch(() => {});
        await sleep(250);
      }
      const modal = page.locator('#modalExecuteTransition.show, .modal.show').first();
      if (await modal.isVisible().catch(() => false)) {
        const confirm = modal.locator('button:visible').filter({ hasText: /Đồng ý|Xác nhận|Thực hiện|Chuyển|OK|Có|Lưu/i }).first();
        if (await confirm.isVisible().catch(() => false)) await pointClick(page, confirm);
        else {
          const close = modal.locator('button:visible').filter({ hasText: /Đóng|Close|Hủy/i }).first();
          if (await close.count()) await close.click().catch(() => {});
          else await page.keyboard.press('Escape').catch(() => {});
        }
        await sleep(600);
        return true;
      }
      return false;
    }

    async function clickLabeledForward(rePrefer) {
      await dismissOpenModals();
      if (rePrefer) {
        const b = page.locator('button:visible, a.btn:visible, [data-action-code]:visible').filter({ hasText: rePrefer }).filter({ hasNotText: /phối hợp|trả lại|hủy tiếp nhận/i }).first();
        if (await b.count()) {
          await pointTo(page, b);
          await sleep(280);
          await pointClick(page, b);
          await dismissOpenModals();
          await sleep(700);
          await ensureCursorDom(page);
          const label = ((await b.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
          console.log('forward-label', label);
          return true;
        }
      }
      const pick = await page.evaluate(() => {
        const scored = [...document.querySelectorAll('[data-action-code]')]
          .map((el) => {
            const code = el.getAttribute('data-action-code') || '';
            const label = (el.getAttribute('data-action-label') || el.textContent || '').trim();
            const m = code.match(/^B(\d+)_B(\d+)$/);
            if (!m || !(+m[2] > +m[1])) return null;
            if (/trả lại|hủy|trung ương|phối hợp/i.test(label)) return null;
            const r = el.getBoundingClientRect();
            if (r.width < 2) return null;
            return { code, label, span: +m[2] - +m[1] };
          })
          .filter(Boolean)
          .sort((a, b) => a.span - b.span);
        return scored[0] || null;
      });
      if (!pick) return false;
      console.log('forward', pick.code, pick.label);
      const btn = page.locator(`[data-action-code="${pick.code}"]`).first();
      await pointTo(page, btn);
      await sleep(250);
      await pointClick(page, btn);
      await dismissOpenModals();
      await sleep(700);
      await ensureCursorDom(page);
      return true;
    }

    timings.push(await sync('05', async () => {
      if (petitionId && !/Detail|Workspace/i.test(page.url())) {
        await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
      }
      let ok = await clickLabeledForward(/Gửi MTTQ phân loại/i);
      if (!ok) ok = await clickLabeledForward(/^Gửi /i);
      if (!ok) ok = await clickLabeledForward();
    }));

    timings.push(await sync('06', async () => {
      const st = page.locator('.cv-status, .badge, [class*="status"]').first();
      if (await st.count()) await pointTo(page, st);
      await page.mouse.move(900, 400, { steps: 10 });
      await sleep(350);
    }));

    timings.push(await sync('07', async () => {
      const ok = await clickLabeledForward(/HĐND|Hội đồng/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('08', async () => {
      const ok = await clickLabeledForward(/UBND|Ủy ban nhân dân/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('09', async () => {
      const ok = await clickLabeledForward(/Giao sở|Giao đơn vị|sở\/ngành|chuyên môn/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('10', async () => {
      let ok = await clickLabeledForward(/Tiếp nhận/i);
      if (!ok) ok = await clickLabeledForward(/Gửi đánh giá|đánh giá/i);
      if (!ok) await clickLabeledForward();
      await clickLabeledForward(/Gửi đánh giá|đánh giá/i);
    }));

    timings.push(await sync('11', async () => {
      await dismissOpenModals();
      const b = page.locator('button:visible, a.btn:visible').filter({ hasText: /Nhập kết quả|Kết quả giải quyết/i }).first();
      if (await b.count()) {
        await pointTo(page, b);
        await sleep(300);
        await pointClick(page, b);
      }
      await ensureCursorDom(page);
      const ta = page.locator('textarea:visible').first();
      if (await ta.count()) await typeInto(page, ta, RESULT, 35);
      const save = page.getByRole('button', { name: /Lưu|Xác nhận/i }).first();
      if (await save.count()) await pointClick(page, save);
      await sleep(700);
    }));

    timings.push(await sync('12', async () => {
      const b = page.locator('button:visible, a.btn:visible, [data-action-code]:visible').filter({ hasText: /Phân loại/i }).first();
      if (await b.count()) {
        await pointTo(page, b);
        await sleep(350);
        await pointClick(page, b);
        await sleep(700);
        await dismissOpenModals();
        const close = page.locator('.modal.show button:visible').filter({ hasText: /Đóng|Hủy|Lưu|Xác nhận/i }).first();
        if (await close.isVisible().catch(() => false)) await pointClick(page, close);
      } else console.warn('12 không thấy Phân loại');
    }));

    /** Công tắc CK trên chi tiết: #VisibilityPublicToggle / #PetitionResultIsPublicToggle */
    async function togglePublicSwitch(toggleId) {
      const input = page.locator(`#${toggleId}`).first();
      const wrap = page.locator(`label[for="${toggleId}"], #${toggleId}`).first();
      const target = (await wrap.count()) ? wrap : input;
      if (!(await input.count())) {
        console.warn('thiếu toggle', toggleId);
        return false;
      }
      await page.evaluate((id) => {
        const el = document.getElementById(id)?.closest('.cv-detail-kv, .form-check, form, div') || document.getElementById(id);
        try { el?.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (_) { el?.scrollIntoView?.(true); }
      }, toggleId);
      await sleep(300);
      await pointTo(page, target);
      await sleep(750);
      const checked = await input.isChecked().catch(() => false);
      if (!checked) {
        await pointClick(page, target);
        await page.waitForLoadState('domcontentloaded').catch(() => {});
        await sleep(900);
        await ensureCursorDom(page);
      } else {
        await sleep(500);
      }
      return true;
    }

    timings.push(await sync('13', async (cue) => {
      await cue(0.3);
      const ok = await togglePublicSwitch('VisibilityPublicToggle');
      if (!ok) console.warn('13 thiếu CK hồ sơ (VisibilityPublicToggle)');
      await cue(0.92);
    }));

    timings.push(await sync('14', async (cue) => {
      await cue(0.3);
      const ok = await togglePublicSwitch('PetitionResultIsPublicToggle');
      if (!ok) console.warn('14 thiếu CK kết quả (PetitionResultIsPublicToggle)');
      await cue(0.92);
    }));

    timings.push(await sync('15', async () => {
      await page.mouse.move(1100, 520, { steps: 12 });
      await page.mouse.wheel(0, 250);
      await sleep(500);
    }));

