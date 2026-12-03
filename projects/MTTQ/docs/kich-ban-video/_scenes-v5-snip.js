    timings.push(await sync('01', async () => { await page.mouse.move(980, 480, { steps: 14 }); await sleep(300); }));

    timings.push(
      await sync('02', async () => {
        const link = page.locator('a[href*="/admin/Petitions"]').filter({ hasText: /Hồ sơ|kiến nghị/i }).first();
        if (await link.count()) await pointClick(page, link);
        else await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
        await sleep(800);
      }),
    );

    timings.push(
      await sync('03', async () => {
        const search = page.locator('input[type="search"], input[placeholder*="Từ khóa" i], input[placeholder*="Tìm" i], input[name*="Filter" i]').first();
        await pointTo(page, search);
        let code = await page.evaluate(() => {
          const t = document.body.innerText || '';
          const m = t.match(/KN-\d{8}-[A-Z0-9]+/i);
          return m ? m[0] : '';
        });
        if (!code) {
          try {
            const admin = new Client('hdsd-code');
            if ((await admin.login('admin', ADMIN_PASS)).ok) {
              const q = await admin.json(
                'GET',
                `/api/app/petition?` + new URLSearchParams({ accessMode: 'Processing', sorting: 'CreationTime DESC', maxResultCount: '5', skipCount: '0' }).toString(),
              );
              const items = q.json?.items || q.json?.Items || [];
              const blob = JSON.stringify(items);
              const m = blob.match(/KN-\d{8}-[A-Z0-9]+/i);
              if (m) code = m[0];
            }
          } catch (e) {
            console.warn('searchCode', e.message);
          }
        }
        if (!code) throw new Error('Không có mã KN đầy đủ để tìm');
        console.log('searchCode', code);
        await typeInto(page, search, code, 40);
        const locBtn = page.getByRole('button', { name: /^Lọc$/i }).first();
        if (await locBtn.count()) await pointClick(page, locBtn);
        await sleep(700);
      }),
    );

    timings.push(
      await sync('04', async () => {
        const search = page
          .locator('input[type="search"], input[placeholder*="Từ khóa" i], input[placeholder*="Tìm" i], input[name*="Filter" i], input[name*="Keyword" i], #Filter, #Keyword')
          .first();
        if (await search.count()) {
          await pointTo(page, search).catch(() => {});
          await search.fill('', { timeout: 5000 }).catch(async () => {
            await page.evaluate(() => {
              const el = document.querySelector('input[type="search"], input[placeholder*="Từ khóa" i], input[name*="Filter" i]');
              if (el) {
                el.value = '';
                el.dispatchEvent(new Event('input', { bubbles: true }));
              }
            });
          });
        }
        const locBtn = page.getByRole('button', { name: /^Lọc$/i }).first();
        if (await locBtn.count()) await pointClick(page, locBtn);
        else await page.keyboard.press('Enter').catch(() => {});
        await sleep(700);
      }),
    );

    timings.push(
      await sync('05', async () => {
        const filterZone = page.locator('.card, .filter, form, section, .row').filter({ hasText: /Bộ lọc|Trạng thái|Lĩnh vực/i }).first();
        if (await filterZone.count()) {
          await pointTo(page, filterZone);
          const box = await filterZone.boundingBox();
          if (box) {
            await page.mouse.move(box.x + box.width * 0.3, box.y + 36, { steps: 10 });
            await sleep(250);
            await page.mouse.move(box.x + box.width * 0.7, box.y + 36, { steps: 10 });
          }
        }
        await sleep(300);
      }),
    );

    timings.push(
      await sync('06', async (cue) => {
        const create = page.getByRole('link', { name: /Thêm thủ công|Tạo mới/i }).or(page.getByRole('button', { name: /Thêm thủ công|Tạo mới/i })).first();
        const imp = page.getByRole('link', { name: /Import|Excel/i }).or(page.getByRole('button', { name: /Import|Excel/i })).first();
        if (await imp.count()) await pointTo(page, imp);
        await pointTo(page, create);
        await cue(0.45);
        if (await create.count()) await pointClick(page, create);
        else await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
        await sleep(900);
      }),
    );

    timings.push(
      await sync('07', async (cue) => {
        const title = page.locator('h1, h2, .lpx-content-toolbar').filter({ hasText: /Thêm hồ sơ thủ công|Thêm thủ công/i }).first();
        if (await title.count()) await pointTo(page, title);
        const saveHdr = page.locator('#CreateManualSubmitBtn, button').filter({ hasText: /^Lưu$/i }).first();
        if (await saveHdr.count()) await pointTo(page, saveHdr);
        await cue(0.5);
        const block = page.locator('h2, h3, .card-header, legend, strong').filter({ hasText: /Phân loại|Tiếp nhận/i }).first();
        if (await block.count()) await pointTo(page, block);
        await sleep(700);
      }),
    );

    timings.push(await sync('08', async (cue) => {
      await pointFieldById(page, 'SituationStatus');
      await cue(0.42);
      console.log(await pointClickEj2(page, 'SituationStatus', 'mới tiếp nhận|.'));
      await pointFieldById(page, 'SituationStatus');
      await sleep(900);
    }));
    timings.push(await sync('09', async (cue) => {
      await pointFieldById(page, 'CategoryId');
      await cue(0.42);
      console.log(await pointClickEj2(page, 'CategoryId', 'LV00|Chưa phân loại|.'));
      await pointFieldById(page, 'CategoryId');
      await sleep(900);
    }));
    timings.push(await sync('10', async (cue) => {
      await pointFieldById(page, 'ReceptionSource');
      await cue(0.42);
      console.log(await pointClickEj2(page, 'ReceptionSource', 'tiếp xúc cử tri|.'));
      await pointFieldById(page, 'ReceptionSource');
      await sleep(900);
    }));
    timings.push(await sync('11', async (cue) => {
      await pointFieldById(page, 'cvReceivedAt').catch(() => pointFieldById(page, 'ReceivedAt'));
      await cue(0.4);
      await page.evaluate(() => {
        const h = document.getElementById('cvReceivedAt') || document.getElementById('ReceivedAt');
        const i = h?.ej2_instances?.[0];
        if (i) {
          i.value = new Date();
          try { i.dataBind?.(); } catch (_) {}
        }
      });
      await pointFieldById(page, 'cvReceivedAt').catch(() => {});
      await pointFieldById(page, 'ReceivedAt').catch(() => {});
      await sleep(900);
    }));

    async function keepFieldAlive(page, selectId, ms) {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) {
        await pointFieldById(page, selectId);
        const box = await page.evaluate((id) => {
          const sel = document.getElementById(id);
          const group =
            sel?.closest('.form-group, .mb-3, .col, div')?.querySelector(
              '.e-input-group, .e-control-wrapper.e-ddl, .e-multi-select-wrapper',
            ) || sel;
          const r = group?.getBoundingClientRect?.();
          if (!r || r.width < 4) return null;
          return { x: r.x + r.width * 0.35, y: r.y + r.height / 2, x2: r.x + r.width * 0.65, y2: r.y + r.height / 2 };
        }, selectId);
        if (box) {
          await page.mouse.move(box.x, box.y, { steps: 10 });
          await sleep(280);
          await page.mouse.move(box.x2, box.y2, { steps: 10 });
        }
        await sleep(320);
      }
    }

    timings.push(
      await sync('12', async (cue) => {
        await pointFieldById(page, 'HandlingLevel');
        await cue(0.28);
        const rect = await page.evaluate(() => {
          const sel = document.getElementById('HandlingLevel');
          if (!sel) return null;
          const group = sel.closest('.form-group, .mb-3, .col, div')?.querySelector('.e-input-group, .e-ddl, .e-control-wrapper') || sel.nextElementSibling;
          const r = group?.getBoundingClientRect?.();
          if (!r || r.width < 4) return null;
          return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 18) };
        });
        if (rect) {
          await page.mouse.move(rect.x, rect.y, { steps: 14 });
          await sleep(280);
          await page.mouse.click(rect.x, rect.y);
          await sleep(500);
          // Giới thiệu có cấp xã/phường rồi chọn Tỉnh (khớp thoại)
          const xa = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item').filter({ hasText: /xã|phường/i }).first();
          const tinh = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item').filter({ hasText: /^Tỉnh$/i }).first();
          if (await xa.count()) {
            await pointTo(page, xa);
            await sleep(700);
          }
          if (await tinh.count()) await pointClick(page, tinh);
          else console.log(await pointClickEj2(page, 'HandlingLevel', '^Tỉnh$|Tỉnh'));
        } else {
          console.log(await pointClickEj2(page, 'HandlingLevel', '^Tỉnh$|Tỉnh'));
        }
        console.log('handlingLevel Tỉnh');
        await keepFieldAlive(page, 'HandlingLevel', 1600);
        await cue(0.92);
      }),
    );

    // 13: chỉ giới thiệu ô Địa bàn (không chọn)
    timings.push(await sync('13', async (cue) => {
      if (await page.locator('#AreaWardId').count()) {
        await pointFieldById(page, 'AreaWardId');
        await cue(0.35);
        await keepFieldAlive(page, 'AreaWardId', 800);
        await cue(0.9);
      }
    }));

    timings.push(await sync('14', async (cue) => {
      let unitId = null;
      for (const id of ['PrimaryOrganizationUnitId', 'PrimaryUnitId', 'HandlingUnitId', 'MainUnitId']) {
        if (await page.locator('#' + id).count()) {
          unitId = id;
          break;
        }
      }
      if (unitId) {
        await pointFieldById(page, unitId);
        await cue(0.32);
        const rect = await page.evaluate((selectId) => {
          const sel = document.getElementById(selectId);
          const group =
            sel?.closest('.form-group, .mb-3, .col, div')?.querySelector('.e-input-group, .e-ddl, .e-control-wrapper') ||
            sel?.nextElementSibling;
          const r = group?.getBoundingClientRect?.();
          if (!r || r.width < 4) return null;
          return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 18) };
        }, unitId);
        if (rect) {
          await page.mouse.click(rect.x, rect.y);
          await sleep(700);
          const items = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item');
          const n = Math.min(await items.count(), 4);
          for (let i = 0; i < n; i++) {
            await pointTo(page, items.nth(i));
            await sleep(320);
          }
          await page.keyboard.press('Escape').catch(() => {});
        }
        await pointFieldById(page, unitId);
        await sleep(500);
      } else {
        const lab = page.locator('label, .e-float-text').filter({ hasText: /Đơn vị xử lý chính/i }).first();
        if (await lab.count()) await pointTo(page, lab);
        await cue(0.5);
      }
    }));

    timings.push(
      await sync('15', async (cue) => {
        const ids = ['CoordinatingOrganizationUnitIds', 'CoordinatorUnitIds', 'CoordinatingUnitIds', 'CoopUnitIds'];
        let opened = false;
        for (const id of ids) {
          if (!(await page.locator('#' + id).count())) continue;
          await pointFieldById(page, id);
          await cue(0.28);
          const rect = await page.evaluate((selectId) => {
            const sel = document.getElementById(selectId);
            const group = sel?.closest('.form-group, .mb-3, .col, div')?.querySelector('.e-input-group, .e-multi-select-wrapper, .e-multiselect') || sel?.nextElementSibling;
            const r = group?.getBoundingClientRect?.();
            if (!r || r.width < 4) return null;
            return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 18) };
          }, id);
          if (rect) {
            await page.mouse.move(rect.x, rect.y, { steps: 14 });
            await sleep(300);
            await page.mouse.click(rect.x, rect.y);
            await sleep(700);
            const items = page.locator('.e-popup-open .e-list-item, .e-multiselect.e-popup .e-list-item');
            const n = Math.min(await items.count(), 4);
            for (let i = 0; i < n; i++) {
              await pointTo(page, items.nth(i));
              await sleep(400);
            }
            await page.keyboard.press('Escape').catch(() => {});
            await sleep(400);
            await pointFieldById(page, id);
            opened = true;
          }
          break;
        }
        if (!opened) {
          const lab = page.locator('label, .e-float-text').filter({ hasText: /Đơn vị phối hợp/i }).first();
          if (await lab.count()) await pointTo(page, lab);
        }
        await cue(0.92);
      }),
    );

    timings.push(
      await sync('16', async (cue) => {
        const anon = page.locator('#IsAnonymous, input[name="Input.IsAnonymous"]').first();
        const lab = page.locator('label:visible, .form-check:visible').filter({ hasText: /Ẩn danh/i }).first();
        if (await lab.count()) await pointTo(page, lab);
        else if (await anon.count()) await pointTo(page, anon);
        await cue(0.45);
        if (await lab.count()) await lab.click();
        else if (await anon.count()) await anon.check({ force: true }).catch(() => anon.click());
        await sleep(1000);
      }),
    );

    timings.push(
      await sync('17', async (cue) => {
        const anon = page.locator('#IsAnonymous, input[name="Input.IsAnonymous"]').first();
        const lab = page.locator('label:visible, .form-check:visible').filter({ hasText: /Ẩn danh/i }).first();
        if (await lab.count()) await pointTo(page, lab);
        await cue(0.4);
        if (await lab.count()) await lab.click();
        else if (await anon.count()) await anon.uncheck({ force: true }).catch(() => anon.click());
        await sleep(1000);
      }),
    );

    timings.push(await sync('18', async (cue) => {
      const name = page.locator('#SenderFullName, input[name="Input.SenderFullName"]').first();
      if (await name.count()) {
        await pointTo(page, name);
        await cue(0.42);
        await typeInto(page, name, SENDER, 78);
      }
    }));
    timings.push(await sync('19', async (cue) => {
      const phone = page.locator('#SenderPhone, input[name="Input.SenderPhone"]').first();
      if (await phone.count()) {
        await pointTo(page, phone);
        await cue(0.4);
        await typeInto(page, phone, PHONE, 75);
      }
    }));
    timings.push(await sync('20', async (cue) => {
      const email = page.locator('#SenderEmail, input[name="Input.SenderEmail"]').first();
      if (await email.count()) {
        await pointTo(page, email);
        await cue(0.4);
        await typeInto(page, email, EMAIL, 70);
      }
    }));
    timings.push(await sync('21', async (cue) => {
      const addr = page.locator('#SenderAddress, input[name="Input.SenderAddress"]').first();
      if (await addr.count()) {
        await pointTo(page, addr);
        await cue(0.4);
        await typeInto(page, addr, ADDR, 70);
      }
    }));

    timings.push(
      await sync('22', async (cue) => {
        // Giống Tình trạng: chuột mở list → rê option → click → giữ chip
        await pointFieldById(page, 'CitizenAudienceIds');
        await cue(0.22);
        console.log('audience', await pickCitizenAudience(page, 'nông dân'));
        await pointFieldById(page, 'CitizenAudienceIds');
        await keepFieldAlive(page, 'CitizenAudienceIds', 1600);
        await cue(0.92);
      }),
    );

    timings.push(await sync('23', async (cue) => {
      const content = page.locator('#Content, textarea[name="Input.Content"]').first();
      if (await content.count()) {
        await pointTo(page, content);
        await cue(0.4);
        await typeInto(page, content, CONTENT, 62);
      }
    }));
    timings.push(await sync('24', async (cue) => {
      const proposal = page.locator('#Proposal, textarea[name="Input.Proposal"]').first();
      if (await proposal.count()) {
        await pointTo(page, proposal);
        await cue(0.4);
        await typeInto(page, proposal, PROPOSAL, 62);
      }
    }));

    timings.push(await sync('25', async (cue) => {
      const src = page.locator('#SourceNote, textarea[name="Input.SourceNote"]').first();
      const inn = page.locator('#InternalNote, textarea[name="Input.InternalNote"]').first();
      if (await src.count()) await pointTo(page, src);
      await cue(0.4);
      if (await inn.count()) await pointTo(page, inn);
      await sleep(700);
    }));

    // 26–27: không demo đính kèm minh họa (QA)
    timings.push(await sync('26', async (cue) => {
      await cue(0.4);
      await page.mouse.wheel(0, -120);
      await sleep(600);
    }));

    timings.push(await sync('27', async (cue) => {
      const save = page.locator('#CreateManualSubmitBtn').or(page.getByRole('button', { name: /Lưu/i })).first();
      if (await save.count()) await pointTo(page, save);
      await cue(0.45);
      await sleep(700);
    }));

    timings.push(
      await sync('28', async (cue) => {
        const save = page.locator('#CreateManualSubmitBtn').or(page.getByRole('button', { name: /Lưu/i })).first();
        await pointTo(page, save);
        await cue(0.35);
        // Ẩn modal trùng + ForceCreate im (không hiện / không click chuột trên hình)
        await page.addStyleTag({
          content: '#PetitionDuplicateModal,.modal-backdrop{opacity:0!important;visibility:hidden!important;pointer-events:none!important}',
        }).catch(() => {});
        await pointClick(page, save);
        await sleep(1800);
        const forced = await page.evaluate(() => {
          const btn = document.querySelector('#PetitionDuplicateForceCreateBtn');
          if (!btn) return false;
          btn.click();
          return true;
        });
        if (forced) {
          console.warn('DUP — ForceCreate ẩn (đã dọn API trước; không hiện modal trên clip)');
          await sleep(2200);
        }
        await page.waitForURL(/\/Petitions\/(?:Detail|Workspace)\//i, { timeout: 25000 }).catch(() => {});
        let m = page.url().match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
        if (m) petitionId = m[1];
        if (!petitionId) {
          try {
            const admin = new Client('hdsd-find');
            if ((await admin.login('admin', ADMIN_PASS)).ok) {
              const q = await admin.json(
                'GET',
                `/api/app/petition?` + new URLSearchParams({ accessMode: 'Processing', filter: 'Thành', sorting: 'CreationTime DESC', maxResultCount: '10', skipCount: '0' }).toString(),
              );
              const items = q.json?.items || q.json?.Items || [];
              const hit = items.find((it) => JSON.stringify(it).includes(PHONE)) || items[0];
              if (hit?.id) {
                petitionId = hit.id;
                await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
              }
            }
          } catch (e) {
            console.warn('find', e.message);
          }
        }
        console.log('petitionId', petitionId, page.url());
        if (!petitionId) throw new Error('Không tạo được hồ sơ');
        await ensureCursorDom(page);
      }),
    );

    timings.push(await sync('29', async () => {
      await page.mouse.move(880, 340, { steps: 12 });
      await sleep(300);
      await page.mouse.move(880, 560, { steps: 12 });
      await sleep(300);
    }));

    timings.push(await sync('30', async () => {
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

    timings.push(await sync('31', async () => {
      const huy = page.locator('button:visible, a.btn:visible').filter({ hasText: /Hủy tiếp nhận/i }).first();
      if (await huy.count()) {
        await pointTo(page, huy);
        await sleep(400);
      }
    }));

    timings.push(await sync('32', async () => {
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

    timings.push(await sync('33', async () => {
      if (petitionId && !/Detail|Workspace/i.test(page.url())) {
        await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
      }
      let ok = await clickLabeledForward(/Gửi MTTQ phân loại/i);
      if (!ok) ok = await clickLabeledForward(/^Gửi /i);
      if (!ok) ok = await clickLabeledForward();
    }));

    timings.push(await sync('34', async () => {
      const st = page.locator('.cv-status, .badge, [class*="status"]').first();
      if (await st.count()) await pointTo(page, st);
      await page.mouse.move(900, 400, { steps: 10 });
      await sleep(350);
    }));

    timings.push(await sync('35', async () => {
      const ok = await clickLabeledForward(/HĐND|Hội đồng/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('36', async () => {
      const ok = await clickLabeledForward(/UBND|Ủy ban nhân dân/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('37', async () => {
      const ok = await clickLabeledForward(/Giao sở|Giao đơn vị|sở\/ngành|chuyên môn/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('38', async () => {
      let ok = await clickLabeledForward(/Tiếp nhận/i);
      if (!ok) ok = await clickLabeledForward(/Gửi đánh giá|đánh giá/i);
      if (!ok) await clickLabeledForward();
      await clickLabeledForward(/Gửi đánh giá|đánh giá/i);
    }));

    timings.push(await sync('39', async () => {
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

    timings.push(await sync('40', async () => {
      const b = page.locator('button:visible, a.btn:visible, [data-action-code]:visible').filter({ hasText: /Phân loại/i }).first();
      if (await b.count()) {
        await pointTo(page, b);
        await sleep(350);
        await pointClick(page, b);
        await sleep(700);
        await dismissOpenModals();
        const close = page.locator('.modal.show button:visible').filter({ hasText: /Đóng|Hủy|Lưu|Xác nhận/i }).first();
        if (await close.isVisible().catch(() => false)) await pointClick(page, close);
      } else console.warn('40 không thấy Phân loại');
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

    timings.push(await sync('41', async (cue) => {
      await cue(0.3);
      const ok = await togglePublicSwitch('VisibilityPublicToggle');
      if (!ok) console.warn('41 thiếu CK hồ sơ (VisibilityPublicToggle)');
      await cue(0.92);
    }));

    timings.push(await sync('42', async (cue) => {
      await cue(0.3);
      const ok = await togglePublicSwitch('PetitionResultIsPublicToggle');
      if (!ok) console.warn('42 thiếu CK kết quả (PetitionResultIsPublicToggle)');
      await cue(0.92);
    }));

    timings.push(await sync('43', async () => {
      await page.mouse.move(1100, 520, { steps: 12 });
      await page.mouse.wheel(0, 250);
      await sleep(500);
    }));
