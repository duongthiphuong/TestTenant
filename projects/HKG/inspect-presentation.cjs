const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const row=fs.readFileSync('projects/HKG/account.md','utf8').split('\n').find(x=>x.includes('`admin_A`'));
 const c=row.split('|').map(x=>x.trim()).filter(Boolean);
 const browser=await chromium.launch({headless:true});
 try {
 const page=await browser.newPage();
 await page.goto('https://hopkhonggiay.ddns.net/auth/login');
 await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').fill(c[1].replace(/`/g,''));
 await page.locator('input[type=password]').fill(c[2].replace(/`/g,''));
 await page.locator('button[type=submit]').click();
 await page.waitForTimeout(5000);
 const results=await page.evaluate(async()=>{const out={};for(const u of ['/odata/MeetingTypes?$top=1','/odata/MeetingRooms?$top=1','/odata/Meetings?$top=1&$select=Id,Title','/api/identity/roles/all','/api/identity/organization-units?MaxResultCount=1']){const r=await fetch(u);out[u]={status:r.status,data:await r.json().catch(()=>null)};}return out;});fs.writeFileSync('projects/HKG/presentation-lookups.local.json',JSON.stringify(results,null,2));for(const [u,r]of Object.entries(results))console.log(u,JSON.stringify(r).slice(0,2200));
 }finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exit(1);});

