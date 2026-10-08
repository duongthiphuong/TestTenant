# Quan sát UI — ai thấy nút nhập kết quả giải quyết (Q-MTTQ-163)

> ⚠ INVALIDATED — trùng 0, trang không có nút nào 1 (SO_CT@B5). Không trích số từ lượt này.
> Nguyên nhân (xem ảnh `tinh-12-SO_CT-khong-giu.png`): trang đó là 404 «Đường dẫn không tồn tại» — Sở Công Thương chưa được giao nên không xem được hồ sơ; bộ kiểm vệ sinh chưa tách trang bị chặn. Ngoài ra ảnh chụp không tới khối «Kết quả giải quyết» (trang cuộn trong khung riêng) và cột «nút có chữ kết quả» lẫn nút chuyển «Trả kết quả» với dòng lịch sử. Đã sửa runner, chạy lại ở lượt kế tiếp.


## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net · commit kho d364532 (runner mới, chưa commit) · 2026-10-07T03:55:56.034Z → 2026-10-07T03:58:54.389Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-mttq-xa-a, QA-AT-hdnd-tinh, QA-AT-hdnd-xa-a, QA-AT-ubnd-tinh, QA-AT-ubnd-xa-a, QA-AT-songanh, QA-AT-so-congthuong, admin_A · Chromium headless, mỗi tài khoản một context

## Đường đi hồ sơ
- KN-20261007-65EA6585: B1 «Ban dân chủ MTTQ tỉnh Cao Bằng» —B1_B2 (HTTP 200)→ B2 «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng»
- KN-20261007-65EA6585: B2 «Ủy ban MTTQ Việt Nam tỉnh Cao Bằng» —B2_B3 (HTTP 200)→ B3 «HĐND tỉnh Cao Bằng»
- KN-20261007-65EA6585: B3 «HĐND tỉnh Cao Bằng» —B3_B4 (HTTP 200)→ B4 «UBND tỉnh Cao Bằng»
- KN-20261007-65EA6585: B4 «UBND tỉnh Cao Bằng» —B4_B5 (HTTP 200)→ B5 «Sở Nông nghiệp và Môi trường»
- KN-20261007-65EA6585: Sở NN —B5_B4_BACK (HTTP 200)→ «UBND tỉnh Cao Bằng»
- KN-20261007-65EA6585: UBND tỉnh —B4_B5 chọn Sở Công Thương (HTTP 200 )→ «Sở Công Thương»
- KN-20261007-B2C12221: B1 «Ban dân chủ MTTQ tỉnh Cao Bằng» —B1_B2 (HTTP 200)→ B2 «Ủy ban MTTQ Việt Nam Xã Đình Phong»
- KN-20261007-B2C12221: B2 «Ủy ban MTTQ Việt Nam Xã Đình Phong» —B2_B3 (HTTP 200)→ B3 «HĐND Xã Đình Phong»
- KN-20261007-B2C12221: B3 «HĐND Xã Đình Phong» —B3_B4 (HTTP 200)→ B4 «UBND Xã Đình Phong»

## Ghi kết quả
- KN-20261007-65EA6585 B5: SO ghi kết quả «QA-AUTOTEST KQ cua So Nong nghiep 1791345456553»: HTTP 200; trước «» → sau «QA-AUTOTEST KQ cua So Nong nghiep 1791345456553»
- KN-20261007-65EA6585 B5: SO_CT ghi kết quả «QA-AUTOTEST KQ So Cong Thuong sua 1791345478412»: HTTP 200; trước «QA-AUTOTEST KQ cua So Nong nghiep 1791345456553» → sau «QA-AUTOTEST KQ So Cong Thuong sua 1791345478412»
- KN-20261007-B2C12221 B4: UBND_XA ghi kết quả «QA-AUTOTEST KQ cua UBND xa 1791345528236»: HTTP 200; trước «» → sau «QA-AUTOTEST KQ cua UBND xa 1791345528236»

## Quan sát từng màn
| Hồ sơ | Bước | Đơn vị đang giữ | Người xem | Lúc | canWritePetitionResult | Nút có chữ «kết quả» | Ô nhập kết quả | Ảnh |
|---|---|---|---|---|---|---|---|---|
| KN-20261007-65EA6585 | B1 | Ban dân chủ MTTQ tỉnh Cao Bằng | BAN_TINH | dang-giu | false | — | — | evidence/tinh-01-BAN_TINH-dang-giu.png |
| KN-20261007-65EA6585 | B1 | Ban dân chủ MTTQ tỉnh Cao Bằng | ADMIN | khong-giu | true | Nhập kết quả | — | evidence/tinh-02-ADMIN-khong-giu.png |
| KN-20261007-65EA6585 | B2 | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | MTTQ_TINH | dang-giu | false | Trả kết quả | — | evidence/tinh-03-MTTQ_TINH-dang-giu.png |
| KN-20261007-65EA6585 | B2 | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | ADMIN | khong-giu | true | Nhập kết quả / Trả kết quả | — | evidence/tinh-04-ADMIN-khong-giu.png |
| KN-20261007-65EA6585 | B3 | HĐND tỉnh Cao Bằng | HDND_TINH | dang-giu | false | Trả kết quả | — | evidence/tinh-05-HDND_TINH-dang-giu.png |
| KN-20261007-65EA6585 | B3 | HĐND tỉnh Cao Bằng | ADMIN | khong-giu | true | Nhập kết quả / Trả kết quả | — | evidence/tinh-06-ADMIN-khong-giu.png |
| KN-20261007-65EA6585 | B4 | UBND tỉnh Cao Bằng | UBND_TINH | dang-giu | false | Trả kết quả | — | evidence/tinh-07-UBND_TINH-dang-giu.png |
| KN-20261007-65EA6585 | B4 | UBND tỉnh Cao Bằng | ADMIN | khong-giu | true | Nhập kết quả / Trả kết quả | — | evidence/tinh-08-ADMIN-khong-giu.png |
| KN-20261007-65EA6585 | B5 | Sở Nông nghiệp và Môi trường | SO | dang-giu | true | Nhập kết quả / UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST quan sat ket qua Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả 10:57:08 7/10/2026 · QA-AT-ubnd-tinh | — | evidence/tinh-09-SO-dang-giu.png |
| KN-20261007-65EA6585 | B5 | Sở Nông nghiệp và Môi trường | ADMIN | khong-giu | true | Nhập kết quả / UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST quan sat ket qua Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả 10:57:08 7/10/2026 · QA-AT-ubnd-tinh | — | evidence/tinh-10-ADMIN-khong-giu.png |
| KN-20261007-65EA6585 | B5 | Sở Nông nghiệp và Môi trường | UBND_TINH | khong-giu | false | UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST quan sat ket qua Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả 10:57:08 7/10/2026 · QA-AT-ubnd-tinh | — | evidence/tinh-11-UBND_TINH-khong-giu.png |
| KN-20261007-65EA6585 | B5 | Sở Nông nghiệp và Môi trường | SO_CT | khong-giu | undefined | — | — | evidence/tinh-12-SO_CT-khong-giu.png |
| KN-20261007-65EA6585 | B5 | Sở Nông nghiệp và Môi trường | MTTQ_TINH | khong-giu | false | UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST quan sat ket qua Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả 10:57:08 7/10/2026 · QA-AT-ubnd-tinh | — | evidence/tinh-13-MTTQ_TINH-khong-giu.png |
| KN-20261007-65EA6585 | B5 | Sở Nông nghiệp và Môi trường | SO | sau-ghi-kq | true | Sửa kết quả giải quyết / UBND tỉnh — chuyển Sở Nông nghiệp và Môi trường UBND tỉnh Cao Bằng → Sở Nông nghiệp và Môi trường QA-AUTOTEST quan sat ket qua Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả 10:57:08 7/10/2026 · QA-AT-ubnd-tinh | — | evidence/tinh-14-SO-sau-ghi-kq.png |
| KN-20261007-65EA6585 | B4 | UBND tỉnh Cao Bằng | UBND_TINH | sau-tra-lai | false | Trả kết quả | — | evidence/tinh-15-UBND_TINH-sau-tra-lai.png |
| KN-20261007-65EA6585 | B4 | UBND tỉnh Cao Bằng | SO | sau-tra-lai | false | — | — | evidence/tinh-16-SO-sau-tra-lai.png |
| KN-20261007-65EA6585 | B5 | Sở Công Thương | SO_CT | dang-giu-lan-2 | true | Sửa kết quả giải quyết / UBND tỉnh — chuyển Sở Công Thương UBND tỉnh Cao Bằng → Sở Công Thương QA-AUTOTEST quan sat ket qua Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả 10:57:49 7/10/2026 · QA-AT-ubnd-tinh | — | evidence/tinh-17-SO_CT-dang-giu-lan-2.png |
| KN-20261007-65EA6585 | B5 | Sở Công Thương | SO | khong-giu-lan-2 | false | UBND tỉnh — chuyển Sở Công Thương UBND tỉnh Cao Bằng → Sở Công Thương QA-AUTOTEST quan sat ket qua Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả 10:57:49 7/10/2026 · QA-AT-ubnd-tinh | — | evidence/tinh-18-SO-khong-giu-lan-2.png |
| KN-20261007-65EA6585 | B5 | Sở Công Thương | SO_CT | sau-sua-kq | true | Sửa kết quả giải quyết / UBND tỉnh — chuyển Sở Công Thương UBND tỉnh Cao Bằng → Sở Công Thương QA-AUTOTEST quan sat ket qua Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả 10:57:49 7/10/2026 · QA-AT-ubnd-tinh | — | evidence/tinh-19-SO_CT-sau-sua-kq.png |
| KN-20261007-B2C12221 | B1 | Ban dân chủ MTTQ tỉnh Cao Bằng | BAN_TINH | dang-giu | false | — | — | evidence/xa-20-BAN_TINH-dang-giu.png |
| KN-20261007-B2C12221 | B2 | Ủy ban MTTQ Việt Nam Xã Đình Phong | MTTQ_XA | dang-giu | false | — | — | evidence/xa-21-MTTQ_XA-dang-giu.png |
| KN-20261007-B2C12221 | B3 | HĐND Xã Đình Phong | HDND_XA | dang-giu | false | — | — | evidence/xa-22-HDND_XA-dang-giu.png |
| KN-20261007-B2C12221 | B4 | UBND Xã Đình Phong | UBND_XA | dang-giu | true | Nhập kết quả | — | evidence/xa-23-UBND_XA-dang-giu.png |
| KN-20261007-B2C12221 | B4 | UBND Xã Đình Phong | MTTQ_XA | khong-giu | false | — | — | evidence/xa-24-MTTQ_XA-khong-giu.png |
| KN-20261007-B2C12221 | B4 | UBND Xã Đình Phong | HDND_XA | khong-giu | false | — | — | evidence/xa-25-HDND_XA-khong-giu.png |
| KN-20261007-B2C12221 | B4 | UBND Xã Đình Phong | ADMIN | khong-giu | true | Nhập kết quả | — | evidence/xa-26-ADMIN-khong-giu.png |
| KN-20261007-B2C12221 | B4 | UBND Xã Đình Phong | UBND_XA | sau-ghi-kq | true | Sửa kết quả giải quyết | — | evidence/xa-27-UBND_XA-sau-ghi-kq.png |

## Cổng
- Vệ sinh dữ liệu thu được: INVALIDATED — trùng 0, trang không có nút nào 1 (SO_CT@B5)

## Dọn dẹp
- KN-20261007-65EA6585: soft-delete HTTP 204 · isDeleted=true · còn trong danh sách admin (không gồm đã xoá) 0 → sạch
- KN-20261007-B2C12221: soft-delete HTTP 204 · isDeleted=true · còn trong danh sách admin (không gồm đã xoá) 0 → sạch
