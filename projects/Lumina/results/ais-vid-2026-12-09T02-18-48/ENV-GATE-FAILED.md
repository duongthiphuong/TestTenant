# ENV GATE FAILED — AIS-VID smoke 2026-12-09 09:18 ICT

## Dấu vân tay
- URL: `https://lumina-qctechnology.ddns.me`
- Run ID: `ais-vid-2026-12-09T02-18-48`
- Mục tiêu: smoke FUNC-002/005/006 rồi rerun FAIL cascade

## Quan sát
| Kiểm | Kết quả |
|---|---|
| GET `/` (HTML) | **200 OK** |
| Form login (`auth-email/password/submit`) | Có trên DOM |
| POST `/api/v1/auth/login` | **502** body rỗng |
| GET `/api/v1/auth/login/channels` | **502** |
| GET `/api/v1/system/public-branding` | **502** |
| GET `/api/v1/health` | **502** |
| GET `/health` | 200 (probe nông) |
| Token localStorage sau Đăng nhập | **không có** — UI: «Đăng nhập thất bại… Lỗi yêu cầu 502… Lỗi gateway» |

## Kết luận
Frontend tĩnh lên, **API/gateway backend chết (502)**. Không chạy được batch — mọi case cần login sẽ BLOCKED/FAIL giả.

## Gate
```json
{ "login": false, "quota": null, "textarea": false, "http": 200 }
```
