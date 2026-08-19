'use strict';
const fs=require('fs'),path=require('path');
// Đường dẫn TƯƠNG ĐỐI, không hardcode gốc kho: bố cục đã đổi hai lần (2026-08-18 sang
// projects/, 2026-08-19 sang testcases|reports|automation) và bản hardcode gãy im lặng cả hai lần.
const DU_AN = path.resolve(__dirname, '..', '..', '..');  // -> projects/MTTQ
const { Client }=require(path.join(DU_AN, 'automation', 'lib', 'client.js'));
function bm(){const s=fs.readFileSync(path.join(DU_AN, 'automation', 'qa', 'account.md'),'utf8');
 const h=s.split(/\r?\n/).find(l=>/^\|\s*`/.test(l)&&/khách cấp/i.test(l));
 const o=h?[...h.matchAll(/`([^`]+)`/g)].map(m=>m[1]):[];
 const q=s.match(/Mật khẩu chung[^`]*`[^`]*`[^`]*`([^`]+)`/);return {au:o[0],ap:o[1],qp:q[1]};}
const B=bm();
const DS=JSON.parse(fs.readFileSync(path.join(DU_AN, 'automation', 'tai-khoan', 'tai-khoan.json'),'utf8')).accounts;
const EP=[
  ['danh sách bài', '/api/cms-kit-admin/blogs/blog-posts?filter=&sorting=creationTime%20desc&skipCount=0&maxResultCount=10'],
  ['chờ duyệt',     '/api/cms-kit-admin/blogs/blog-posts/has-blogpost-waiting-for-review'],
  ['danh sách blog','/api/cms-kit-admin/blogs'],
];
const TK=[{u:B.au,p:B.ap,v:'ADMIN_SUPER'},...DS.map(a=>({u:a.username??a.tenDangNhap??a.user,p:B.qp,v:a.vaiTro??a.role??'(không vai trò)'}))];
(async()=>{
  const kq=[];
  for(const t of TK){
    const c=new Client();await c.get('/');
    const l=await c.json('POST','/api/account/login',{userNameOrEmailAddress:t.u,password:t.p,rememberMe:false});
    if(l.data?.result!==1){console.log(`${t.u.padEnd(30)} login hong`);continue;}
    const o=[];
    for(const [ten,ep] of EP){
      const j=await c.json('GET',ep);
      let so='';
      if(j.status===200&&j.data){ if(j.data.totalCount!==undefined) so=` totalCount=${j.data.totalCount}`;
        else if(typeof j.data==='boolean') so=` =${j.data}`;
        else if(Array.isArray(j.data)) so=` mảng ${j.data.length}`;}
      o.push(`${ten}=${j.status}${so}`);
    }
    const sup=/ADMIN_SUPER/.test(t.v);
    kq.push({u:t.u,v:t.v,sup,o});
    console.log(`${sup?'SUPER':'     '} ${t.u.padEnd(30)} ${o.join(' · ')}`);
  }
  fs.writeFileSync('ket-qua-api-blogposts.json',JSON.stringify(kq,null,2));
  console.log('\n=== CHAM API ===');
  const vp=kq.filter(x=>!x.sup&&x.o.some(s=>/=200/.test(s)));
  if(vp.length){console.log(`✗ ${vp.length} vai tro KHONG PHAI super admin van goi duoc API:`);
    for(const v of vp) console.log(`   - ${v.u} [${v.v}] → ${v.o.join(' · ')}`);}
  else console.log('✓ Moi vai tro khac deu bi API tu choi.');
})().catch(e=>console.error('LOI',e.message));
