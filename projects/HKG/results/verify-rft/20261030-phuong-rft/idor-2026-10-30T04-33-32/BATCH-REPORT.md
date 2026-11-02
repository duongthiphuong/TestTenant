# Recheck #8314 / HKG_MC_14 · HKG_DHP_08

- https://hopkhonggiay.ddns.net · baade66 · 2026-10-30T04:33:32.189Z → 2026-10-30T04:35:39.343Z
- Witness: admin_A + thanh_vien (được mời) phải đọc được meeting-config 200 trước khi chấm outsider

## Lần 1 — PASS

Insider 200; outsider 403/404, không leak JSON. [{"who":"admin_A","status":200,"hasTitle":true},{"who":"thanh_vien","status":200,"hasTitle":true},{"who":"nguoi_uy_quyen","status":403,"hasTitle":false},{"who":"nguoi_duyet_tl","status":403,"hasTitle":false},{"who":"khach_moi","status":403,"hasTitle":false}]

Cleanup: {"steps":["deletes:403","cancel:200","deletes:204"],"left":0}
## Lần 2 — PASS

Insider 200; outsider 403/404, không leak JSON. [{"who":"admin_A","status":200,"hasTitle":true},{"who":"thanh_vien","status":200,"hasTitle":true},{"who":"nguoi_uy_quyen","status":403,"hasTitle":false},{"who":"nguoi_duyet_tl","status":403,"hasTitle":false},{"who":"khach_moi","status":403,"hasTitle":false}]

Cleanup: {"steps":["deletes:403","cancel:200","deletes:204"],"left":0}
## Lần 3 — PASS

Insider 200; outsider 403/404, không leak JSON. [{"who":"admin_A","status":200,"hasTitle":true},{"who":"thanh_vien","status":200,"hasTitle":true},{"who":"nguoi_uy_quyen","status":403,"hasTitle":false},{"who":"nguoi_duyet_tl","status":403,"hasTitle":false},{"who":"khach_moi","status":403,"hasTitle":false}]

Cleanup: {"steps":["deletes:403","cancel:200","deletes:204"],"left":0}