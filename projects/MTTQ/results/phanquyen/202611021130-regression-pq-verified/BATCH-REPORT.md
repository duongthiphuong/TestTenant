# Regression phân quyền đã VERIFIED — 2026-11-02

**Kết luận:** regression sạch đối với L-66 · L-67 · L-68 · L-28 → đã gỡ 4 mục khỏi `BUG-LIST.md`.  
`REG_L13` **Blocked** (fixture Ban tạo ra đứng ở MTTQ tỉnh, không phải Ban) — không FAIL sản phẩm; L-13 giữ trong sổ chờ đóng ADO #8097 (seed Ban cùng ngày PASS 3/3).

| URL | `https://ubmattran-caobang.ddns.net` |
| Commit | `0275943` |
| Scope | CMS 085–096 · Báo cáo 035–046 · L-68 in/out · L-28 · L-13 Ban |
| Dem | {"Passed":28,"Blocked":1} |
| Invalidated | không |

| ID | Status | Bằng chứng |
|---|---|---|
| INT02_085 | Passed | /admin/Cms/BlogPosts → HTTP 200 (mở được) |
| INT02_086 | Passed | /admin/Cms/BlogPosts → HTTP 200 (mở được) |
| INT02_087 | Passed | /admin/Cms/BlogPosts → HTTP 200 (mở được) |
| INT02_088 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_089 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_090 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_091 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_092 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_093 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_094 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_095 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_096 | Passed | /admin/Cms/BlogPosts → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FCms%2FBlogPosts (bị chặn) |
| INT02_035 | Passed | /admin/Reports → HTTP 200 (mở được); /admin/Reports/Create → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FReports%2FCreate (bị chặn) |
| INT02_036 | Passed | /admin/Reports → HTTP 200 (mở được); /admin/Reports/Create → HTTP 200 đích /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FReports%2FCreate (bị chặn) |
| INT02_037 | Passed | /admin/Reports/Create → HTTP 200 (mở được); tab «Tự lập»=true |
| INT02_038 | Passed | /admin/Reports/Create → HTTP 200 (mở được); tab «Tự lập»=true |
| INT02_039 | Passed | /admin/Reports/Create → HTTP 200 (mở được); tab «Tự lập»=true |
| INT02_041 | Passed | /admin/Reports/Create → HTTP 200 (mở được); tab «Tự lập»=true |
| INT02_043 | Passed | /admin/Reports/Create → HTTP 200 (mở được); tab «Tự lập»=true |
| INT02_044 | Passed | /admin/Reports/Create → HTTP 200 (mở được); tab «Tự lập»=true |
| INT02_045 | Passed | /admin/Reports/Create → HTTP 200 (mở được); tab «Tự lập»=true |
| INT02_046 | Passed | /admin/Reports/Create → HTTP 200 (mở được); tab «Tự lập»=true |
| INT02_118 | Passed | HS KN-20261102-87284B28 (Ủy ban MTTQ Việt Nam tỉnh Cao Bằng): API HTTP 200 có id=true actions=[] |
| REG_L68_OUT_HDND | Passed | HS chưa qua khối: API HTTP 404 lộ id=false |
| REG_L68_OUT_UBND | Passed | HS chưa qua khối: API HTTP 404 lộ id=false |
| REG_L68_IN_HDND | Passed | HS KN-20261102-CFD722CD đang HĐND tỉnh Cao Bằng: API HTTP 200 |
| REG_L68_IN_UBND | Passed | HS KN-20261102-CFD722CD đang UBND tỉnh Cao Bằng: API HTTP 200 |
| REG_L28 | Passed | HS KN-20261102-24EF8637 holder=Ủy ban MTTQ Việt Nam Xã Đình Phong holderGhi=true; ngoài: HDND_XA:api404/chỉ đọc/ghi=false · UBND_XA:api404/chỉ đọc/ghi=false · VIEWER_TINH:api200/chỉ đọc/ghi=false |
| REG_L13 | Blocked | HS KN-20261102-60DF8134 holder=Ủy ban MTTQ Việt Nam tỉnh Cao Bằng (không phải Ban) |

Dọn: 4/4