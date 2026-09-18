# Seed phiếu cho picker (API)
- Prefix `QA-AUTOTEST-BP-2026091710`

## Vì sao trắng
Picker «Chọn từ danh sách phiếu» ≠ «Phiếu của tôi». List của tôi toàn phiếu đã gắn Phiên họp UBND. Picker chỉ hiện phiếu khả dụng (Độc lập / isUseable).

## Seed API
- create1: 500 id=undefined isUseable=undefined
- create2: 500 id=undefined
- UI list hits: 0 → []
- independent on UI: ["QA-AUTOTEST-BP-2026091709-api admin 17/09/2026 16:38 Độc lập Bản nháp"]

## Probe endpoints
- `/api/Survey` → 405 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&
- `/api/Survey?isUseable=true` → 405 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&
- `/api/Survey/available` → 405 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&
- `/api/Survey/Available` → 405 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&
- `/api/Survey/GetAvailable` → 405 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&
- `/api/Survey/usable` → 405 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&
- `/api/Survey/GetListUsable` → 405 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&
- `/api/Survey/picker` → 405 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&
- `/api/Meeting/SurveyAvailable` → 404 ·  <!DOCTYPE html> <html lang="vi" dir=""> <head> <title>H&#x1ECD;p kh&#xF4;ng gi&

## Picker
- found=false hasPrefix=**undefined** empty=undefined
- items: []
- xhr: []

Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\seed-ballot-final-2026-09-17T10-49-55