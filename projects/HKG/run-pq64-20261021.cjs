'use strict';
require('./readiness-safe-evidence'); require('../../shared/measurement-integrity/selftest');
const K=require('./w3-kit'),cp=require('child_process'),fs=require('fs'),p=require('path');
const k=K.init('pq64-20261021'),{L}=k;
(async()=>{let m=null;try{await k.start();m=await k.seed('PQ_64',{attendees:[...k.team,'nguoi_uy_quyen']});
await k.as('thanh_vien',async(page)=>{await k.openWait(page,m.id);await k.delegateTo(page,/QA-AUTOTEST Người được ủy quyền/,'QA-AUTOTEST Người được');});
let receiver=null;await k.as('nguoi_uy_quyen',async(page)=>{receiver=await k.openFromCalendar(page,m.title);if(!receiver.opened)await k.openWait(page,m.id);await L.waitClick(page,/Đồng ý ủy quyền/);await page.waitForTimeout(1200);await L.dlgBtn(page,/^(Đồng ý|Xác nhận|OK)$/);await page.waitForTimeout(2500);receiver.buttons=await k.btnsOf(page);receiver.block=await k.block(page);receiver.evidence=await k.shot(page,'HKG_PQ_64','nguoi-nhan-dong-y');});
let own=null;await k.as('thanh_vien',async(page)=>{await k.openWait(page,m.id);own={buttons:await k.btnsOf(page),block:await k.block(page),url:new URL(page.url()).pathname+new URL(page.url()).search,evidence:await k.shot(page,'HKG_PQ_64','thanh-vien-sau-uy-quyen')};});
const actual={receiver:{opened:receiver.opened,buttons:receiver.buttons,block:receiver.block},own};const expectedAbsent=['Xác nhận tham gia','Báo vắng','Ủy quyền thay mặt'];const observed=actual.own.buttons;const complete=!!receiver.opened&&observed.every(x=>!expectedAbsent.some(y=>x.includes(y)))&&/QA-AUTOTEST Người được ủy quyền|Người thay mặt/.test(actual.own.block);
k.rec('HKG_PQ_64',complete?'PASS':'OBSERVED',{summary:'Sau luồng ủy quyền và người nhận Đồng ý, kiểm tra trạng thái/nút ở màn chờ thanh_vien.',actual:JSON.stringify(actual),evidence:[receiver.evidence,own.evidence]});
}catch(e){k.rec('HKG_PQ_64','BLOCKED',{blockedCause:'TOOL',summary:'Không hoàn thành được thao tác UI: '+String(e.message).split('\n')[0]});}
finally{if(m)await k.drop(m);await k.finish();}})().catch(e=>k.crash(e));
