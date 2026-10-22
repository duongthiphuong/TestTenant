const fs=require('fs'),path=require('path');const root='projects/HKG';
const files=['w3-lib.js','u247-runtime.cjs','run-env-gate-current.js','run-u247-catalog.cjs','prepare-u247.cjs','run-p0-lib.js','run-w2-lib.js','run-w1-p3-lph.js','run-w1-p3-ph.js','run-w1-p3-km.js','run-w4-tlc-rest.js','run-w4-tlt-rest.js','run-ready-qtp-a-20261015.js','run-w4-tlp-b.js','run-w4-gcn-a.js','run-w4-gcn-b.js','testproject.yml'];
for(const file of files){const p=path.join(root,file);let s=fs.readFileSync(p,'utf8').replaceAll('https://imeeting.ddns.net','https://hopkhonggiay.ddns.net');if(file==='u247-runtime.cjs')s=s.replace("old='https://hopkhonggiay.ddns.net'","old='https://imeeting.ddns.net'");fs.writeFileSync(p,s);}
const p=path.join(root,'w3-lib.js');let s=fs.readFileSync(p,'utf8');s=s.replace("  const tenantSelect = page.locator('select#SelectedTenant');",`  const switchTenant=page.locator('#AbpTenantSwitchLink');
  if(await switchTenant.count()) {
    await switchTenant.click();
    await page.locator('#Input_Name').fill('imeeting');
    await page.locator('.modal').filter({has:page.locator('#Input_Name')}).getByRole('button',{name:'Lưu'}).click();
    await page.locator('#Input_Name').waitFor({state:'hidden'});
    await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').waitFor({state:'visible'});
    const tenantText=await page.locator('body').innerText();
    if(!tenantText.includes('imeeting'))throw Error('E-02: chưa xác nhận người thuê imeeting');
  }
  const tenantSelect = page.locator('select#SelectedTenant');`);
s=s.replace("    if (withAuth) { const c=claims(String(authorization || '').replace(/^Bearer\\s+/i,'')); if (!c || c.iss !== expected+'/') throw new Error('E-02: issuer token khác target dự kiến'); }","    if (withAuth && !authorization) throw new Error('Chưa có token phiên đăng nhập');");
s=s.replace("  return { alias, ctx, page, api, bearer: () => bearer };",`  let authenticated=false;
  for(let n=0;n<15;n++){
    const conf=await api('GET','/api/abp/application-configuration');
    const user=conf.json?.currentUser;
    if(conf.status===200 && user?.isAuthenticated===true && user.userName?.toLowerCase()===a.user.toLowerCase()) {
      if(conf.json?.currentTenant?.name!=='imeeting')throw Error('E-02: backend chưa xác nhận tenant imeeting');
      if(alias==='admin_A'&&!user.roles?.includes('admin'))throw Error('Sai quyền admin_A');
      authenticated=true;break;
    }
    await page.waitForTimeout(1000);
  }
  if(!authenticated){await ctx.close();throw Error('Backend chưa xác nhận phiên '+alias);}
  return { alias, ctx, page, api, bearer: () => bearer };`);
s=s.replace("    const n = ((left.json && left.json.value) || []).length;","    if(left.status!==200 || !Array.isArray(left.json?.value))throw Error('CLEANUP_FAILED: không đọc được dữ liệu sau xóa HTTP '+left.status);\n    const n = left.json.value.length;");fs.writeFileSync(p,s);
fs.appendFileSync(path.join(root,'decisions.md'),'\n\n### D-77 · Tạm quay về domain cũ, tenant imeeting — 22/10/2026\n- QA chỉ định tiếp tục kiểm thử tại https://hopkhonggiay.ddns.net/, chọn Người thuê → Chuyển đổi → imeeting. Đối chiếu origin và currentTenant.name trước thực thi; D-76 vẫn áp dụng. Không nhập kết quả đã INVALIDATED của lượt trước.\n');
