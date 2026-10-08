# Quan sát UI — ai thấy nút nhập kết quả giải quyết (Q-MTTQ-163)



## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net · commit kho d364532 (runner mới, chưa commit) · 2026-10-07T04:03:20.024Z → 2026-10-07T04:06:39.506Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-mttq-xa-a, QA-AT-hdnd-tinh, QA-AT-hdnd-xa-a, QA-AT-ubnd-tinh, QA-AT-ubnd-xa-a, QA-AT-songanh, QA-AT-so-congthuong, admin_A · Chromium headless, mỗi tài khoản một context

## Đường đi hồ sơ
- KN-20261007-4529493E: B1 «Ban dân chủ MTTQ tỉnh Cao Bằng» —B1_B2 (HTTP 200)→ B2 «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng»
- KN-20261007-4529493E: B2 «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» —B2_B3 (HTTP 200)→ B3 «HĐND tỉnh Cao Bằng»
- KN-20261007-4529493E: B3 «HĐND tỉnh Cao Bằng» —B3_B4 (HTTP 200)→ B4 «UBND tỉnh Cao Bằng»
- KN-20261007-4529493E: B4 «UBND tỉnh Cao Bằng» —B4_B5 (HTTP 200)→ B5 «Sở Nông nghiệp và Môi trường»
- KN-20261007-4529493E: Sở NN —B5_B4_BACK (HTTP 200)→ «UBND tỉnh Cao Bằng»
- KN-20261007-4529493E: UBND tỉnh —B4_B5 chọn Sở Công Thương (HTTP 200 )→ «Sở Công Thương»
- KN-20261007-97CDD435: B1 «Ban dân chủ MTTQ tỉnh Cao Bằng» —B1_B2 (HTTP 200)→ B2 «Ủy ban MTTQ Việt Nam Xã Đình Phong»
- KN-20261007-97CDD435: B2 «Ủy ban MTTQ Việt Nam Xã Đình Phong» —B2_B3 (HTTP 200)→ B3 «HĐND Xã Đình Phong»
- KN-20261007-97CDD435: B3 «HĐND Xã Đình Phong» —B3_B4 (HTTP 200)→ B4 «UBND Xã Đình Phong»

## Ghi kết quả
- KN-20261007-4529493E B5: SO ghi kết quả «QA-AUTOTEST KQ cua So Nong nghiep 1791345912433»: HTTP 200; trước «» → sau «QA-AUTOTEST KQ cua So Nong nghiep 1791345912433»
- KN-20261007-4529493E B5: SO_CT ghi kết quả «QA-AUTOTEST KQ So Cong Thuong sua 1791345935655»: HTTP 200; trước «QA-AUTOTEST KQ cua So Nong nghiep 1791345912433» → sau «QA-AUTOTEST KQ So Cong Thuong sua 1791345935655»
- KN-20261007-97CDD435 B4: UBND_XA ghi kết quả «QA-AUTOTEST KQ cua UBND xa 1791345993500»: HTTP 200; trước «» → sau «QA-AUTOTEST KQ cua UBND xa 1791345993500»

## Quan sát từng màn
| Hồ sơ | Bước | Đơn vị đang giữ | Người xem | Lúc | Mở được hồ sơ | canWritePetitionResult | Nút nhập/sửa kết quả | Nút chuyển «Trả kết quả» | Kết quả đang có | Ảnh |
|---|---|---|---|---|---|---|---|---|---|---|
| KN-20261007-4529493E | B1 | Ban dân chủ MTTQ tỉnh Cao Bằng | BAN_TINH | dang-giu | có | false | — | — | — | evidence/tinh-01-BAN_TINH-dang-giu.png · evidence/tinh-01-BAN_TINH-dang-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B1 | Ban dân chủ MTTQ tỉnh Cao Bằng | ADMIN | khong-giu | có | true | Nhập kết quả | — | — | evidence/tinh-02-ADMIN-khong-giu.png · evidence/tinh-02-ADMIN-khong-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B2 | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | MTTQ_TINH | dang-giu | có | false | — | Trả kết quả | — | evidence/tinh-03-MTTQ_TINH-dang-giu.png · evidence/tinh-03-MTTQ_TINH-dang-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B2 | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | ADMIN | khong-giu | có | true | Nhập kết quả | Trả kết quả | — | evidence/tinh-04-ADMIN-khong-giu.png · evidence/tinh-04-ADMIN-khong-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B3 | HĐND tỉnh Cao Bằng | HDND_TINH | dang-giu | có | false | — | Trả kết quả | — | evidence/tinh-05-HDND_TINH-dang-giu.png · evidence/tinh-05-HDND_TINH-dang-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B3 | HĐND tỉnh Cao Bằng | ADMIN | khong-giu | có | true | Nhập kết quả | Trả kết quả | — | evidence/tinh-06-ADMIN-khong-giu.png · evidence/tinh-06-ADMIN-khong-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B4 | UBND tỉnh Cao Bằng | UBND_TINH | dang-giu | có | false | — | Trả kết quả | — | evidence/tinh-07-UBND_TINH-dang-giu.png · evidence/tinh-07-UBND_TINH-dang-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B4 | UBND tỉnh Cao Bằng | ADMIN | khong-giu | có | true | Nhập kết quả | Trả kết quả | — | evidence/tinh-08-ADMIN-khong-giu.png · evidence/tinh-08-ADMIN-khong-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B5 | Sở Nông nghiệp và Môi trường | SO | dang-giu | có | true | Nhập kết quả | — | — | evidence/tinh-09-SO-dang-giu.png · evidence/tinh-09-SO-dang-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B5 | Sở Nông nghiệp và Môi trường | ADMIN | khong-giu | có | true | Nhập kết quả | — | — | evidence/tinh-10-ADMIN-khong-giu.png · evidence/tinh-10-ADMIN-khong-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B5 | Sở Nông nghiệp và Môi trường | UBND_TINH | khong-giu | có | false | — | — | — | evidence/tinh-11-UBND_TINH-khong-giu.png · evidence/tinh-11-UBND_TINH-khong-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B5 | Sở Nông nghiệp và Môi trường | SO_CT | khong-giu | không (404) | — | — | — | — | evidence/tinh-12-SO_CT-khong-giu.png |
| KN-20261007-4529493E | B5 | Sở Nông nghiệp và Môi trường | MTTQ_TINH | khong-giu | có | false | — | — | — | evidence/tinh-13-MTTQ_TINH-khong-giu.png · evidence/tinh-13-MTTQ_TINH-khong-giu__khoi-ket-qua.png |
| KN-20261007-4529493E | B5 | Sở Nông nghiệp và Môi trường | SO | sau-ghi-kq | có | true | Sửa kết quả giải quyết | — | QA-AUTOTEST KQ cua So Nong nghiep 1791345912433 | evidence/tinh-14-SO-sau-ghi-kq.png · evidence/tinh-14-SO-sau-ghi-kq__khoi-ket-qua.png |
| KN-20261007-4529493E | B4 | UBND tỉnh Cao Bằng | UBND_TINH | sau-tra-lai | có | false | — | Trả kết quả | QA-AUTOTEST KQ cua So Nong nghiep 1791345912433 | evidence/tinh-15-UBND_TINH-sau-tra-lai.png · evidence/tinh-15-UBND_TINH-sau-tra-lai__khoi-ket-qua.png |
| KN-20261007-4529493E | B4 | UBND tỉnh Cao Bằng | SO | sau-tra-lai | có | false | — | — | QA-AUTOTEST KQ cua So Nong nghiep 1791345912433 | evidence/tinh-16-SO-sau-tra-lai.png · evidence/tinh-16-SO-sau-tra-lai__khoi-ket-qua.png |
| KN-20261007-4529493E | B5 | Sở Công Thương | SO_CT | dang-giu-lan-2 | có | true | Sửa kết quả giải quyết | — | QA-AUTOTEST KQ cua So Nong nghiep 1791345912433 | evidence/tinh-17-SO_CT-dang-giu-lan-2.png · evidence/tinh-17-SO_CT-dang-giu-lan-2__khoi-ket-qua.png |
| KN-20261007-4529493E | B5 | Sở Công Thương | SO | khong-giu-lan-2 | có | false | — | — | QA-AUTOTEST KQ cua So Nong nghiep 1791345912433 | evidence/tinh-18-SO-khong-giu-lan-2.png · evidence/tinh-18-SO-khong-giu-lan-2__khoi-ket-qua.png |
| KN-20261007-4529493E | B5 | Sở Công Thương | SO_CT | sau-sua-kq | có | true | Sửa kết quả giải quyết | — | QA-AUTOTEST KQ So Cong Thuong sua 1791345935655 | evidence/tinh-19-SO_CT-sau-sua-kq.png · evidence/tinh-19-SO_CT-sau-sua-kq__khoi-ket-qua.png |
| KN-20261007-97CDD435 | B1 | Ban dân chủ MTTQ tỉnh Cao Bằng | BAN_TINH | dang-giu | có | false | — | — | — | evidence/xa-20-BAN_TINH-dang-giu.png · evidence/xa-20-BAN_TINH-dang-giu__khoi-ket-qua.png |
| KN-20261007-97CDD435 | B2 | Ủy ban MTTQ Việt Nam Xã Đình Phong | MTTQ_XA | dang-giu | có | false | — | — | — | evidence/xa-21-MTTQ_XA-dang-giu.png · evidence/xa-21-MTTQ_XA-dang-giu__khoi-ket-qua.png |
| KN-20261007-97CDD435 | B3 | HĐND Xã Đình Phong | HDND_XA | dang-giu | có | false | — | — | — | evidence/xa-22-HDND_XA-dang-giu.png · evidence/xa-22-HDND_XA-dang-giu__khoi-ket-qua.png |
| KN-20261007-97CDD435 | B4 | UBND Xã Đình Phong | UBND_XA | dang-giu | có | true | Nhập kết quả | — | — | evidence/xa-23-UBND_XA-dang-giu.png · evidence/xa-23-UBND_XA-dang-giu__khoi-ket-qua.png |
| KN-20261007-97CDD435 | B4 | UBND Xã Đình Phong | MTTQ_XA | khong-giu | có | false | — | — | — | evidence/xa-24-MTTQ_XA-khong-giu.png · evidence/xa-24-MTTQ_XA-khong-giu__khoi-ket-qua.png |
| KN-20261007-97CDD435 | B4 | UBND Xã Đình Phong | HDND_XA | khong-giu | có | false | — | — | — | evidence/xa-25-HDND_XA-khong-giu.png · evidence/xa-25-HDND_XA-khong-giu__khoi-ket-qua.png |
| KN-20261007-97CDD435 | B4 | UBND Xã Đình Phong | ADMIN | khong-giu | có | true | Nhập kết quả | — | — | evidence/xa-26-ADMIN-khong-giu.png · evidence/xa-26-ADMIN-khong-giu__khoi-ket-qua.png |
| KN-20261007-97CDD435 | B4 | UBND Xã Đình Phong | UBND_XA | sau-ghi-kq | có | true | Sửa kết quả giải quyết | — | QA-AUTOTEST KQ cua UBND xa 1791345993500 | evidence/xa-27-UBND_XA-sau-ghi-kq.png · evidence/xa-27-UBND_XA-sau-ghi-kq__khoi-ket-qua.png |

## Cổng
- Vệ sinh dữ liệu thu được: SẠCH

## Dọn dẹp
- KN-20261007-4529493E: soft-delete HTTP 204 · isDeleted=true · còn trong danh sách admin (không gồm đã xoá) 0 → sạch
- KN-20261007-97CDD435: soft-delete HTTP 204 · isDeleted=true · còn trong danh sách admin (không gồm đã xoá) 0 → sạch
