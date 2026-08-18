# tenants-pass.json — danh sach tenant uu tien load test

Sinh tu `tenant_pass.xlsx` (sheet 2) ngay 2026-08-07. **633 tenant, giu nguyen
toan bo, khong loc bo tenant nao** — day la danh sach do nguoi dung chon de
load test truoc.

## Cach dung

Ca `tao-tin-tuc/script/create-news.js` va `cleanup-news.js` MAC DINH doc file
nay, va MAC DINH lay **300 tenant dau** (`TENANT_LIMIT=300`) — quy mo kiem thu
da chot 2026-08-10 la **300 CCU tren danh sach pass**, vi 1 VU = 1 tenant.

```
k6 run tao-tin-tuc/script/create-news.js                        # pass + 300 CCU (mac dinh)
k6 run -e TENANT_LIMIT=1 tao-tin-tuc/script/create-news.js      # smoke 1 tenant
k6 run -e TENANT_LIMIT=all tao-tin-tuc/script/create-news.js    # het 633 tenant pass
k6 run -e TENANT_SET=full tao-tin-tuc/script/create-news.js     # doi nguon sang tenants.json
```

Chay `cleanup-news.js` voi DUNG quy mo da dung luc tao: mac dinh 300 tenant dau,
neu tao bang `-e TENANT_LIMIT=all` thi cleanup cung phai `-e TENANT_LIMIT=all`.

## 3 tenant dung domain rieng, khong suy tu key

`baseUrl` binh thuong duoc suy ra tu `key` (`https://{key}.langson.edu.vn`).
Ba tenant duoi day KHONG vao duoc SSO voi domain suy tu key, phai dung domain
o cot "Link Portal moi" cua xlsx — da kiem chung bang curl 2026-08-07:

| key | baseUrl dang dung | domain suy tu key |
|---|---|---|
| `ihoan` | `thcsluongnang.langson.edu.vn` | khong vao SSO |
| `thcsdongmo` | `thcsttdongmo.langson.edu.vn` | khong vao SSO |
| `gdtx2` | `trungtamgdtx2.langson.edu.vn` | khong vao SSO |

## 8 tenant khac co cot link lech nhung VAN dung domain tu key

Cot "Link Portal moi" cua 8 tenant nay tro sang domain khac, nhung domain suy
tu key van vao SSO binh thuong nen giu nguyen:

- `ththcshongphong`, `ththcslungvai`, `ththcsminhphat`, `thcsnongtruongthaibinh`,
  `ththcscuongloi`, `thhuukien` — cot link tro sang chinh tenant `...ph1`, ma
  cac tenant `ph1` do da co dong RIENG trong danh sach. Day la loi nhap lieu.
- `mnhoangvanthu` — link tro sang `mnhoangvanthuvl`, ca hai domain deu vao duoc SSO.
- `ththcsvinhyen` — link tro sang `ththcsvinhyen-etest`, domain nay tra **404**,
  con `ththcsvinhyen.langson.edu.vn` thi vao SSO binh thuong.

## 5 tenant hong SSO (van giu trong danh sach)

Kiem chung bang curl 2026-08-07, that bai o ca 3 lan chay doc lap truoc do ke
ca khi chi chay 22-30 tenant cung luc nen khong phai do qua tai:

| Tenant | Hien tuong |
|---|---|
| `thhongphong` | Chuyen sang `/Login` thay vi SSO |
| `thcsquanglang` | Chuyen sang `/Login` thay vi SSO |
| `dtntchilang` | Chuyen sang `/Login` thay vi SSO |
| `ptdtbtththcslienhoi` | Dung im tai `/Portal/Sso/SignIn`, khong redirect |
| `ttgdtxvanlang` | Dung im tai `/Portal/Sso/SignIn`, khong redirect |

Cac tenant nay se luon that bai o buoc Login khi chay test — bo qua trong ket
qua do, hoac bao doi van hanh sua cau hinh SSO.
