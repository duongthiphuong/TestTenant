# Tái hiện 404 — Sở Văn hoá phối hợp bấm Hoàn thành rồi Đồng ý

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Tài khoản: QA-AT-so-vanhoa (Sở Văn hoá, Thể thao và Du lịch, đơn vị phối hợp)
- Thời điểm: 2026-12-10 ~15:40 ICT
- Hồ sơ đo: KN-20261210-47F2D960 (đã soft-delete sau đo)

## Quan sát
- Luồng: Ban → MTTQ tỉnh → HĐND tỉnh → UBND tỉnh → Sở Xây dựng (xử lý chính) → giao phối hợp Sở Văn hoá.
- Sở Văn hoá mở hồ sơ từ danh sách, bấm Tiếp nhận, rồi Cập nhật tiến độ.
- Modal bắt buộc Tiến độ và Kết quả xử lý. Nút Hoàn thành mở hộp «Bạn chắc chắn?». Phải bấm Đồng ý thì form mới gửi.
- POST `?handler=CompleteAssignment` trả HTTP 302, chuyển về trang chi tiết HTTP 200.
- Thẻ phối hợp chuyển sang trạng thái «Hoàn thành», hiện kết quả đã nhập. Không có trang 404 và không có request HTTP 404.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Hoàn thành trên modal phối hợp có hộp xác nhận «Đồng ý» / «Hủy bỏ» | Case hoàn thành phối hợp phải bấm Đồng ý rồi mới chấm kết quả | chưa |
| L2 | Tiến độ và Kết quả xử lý là trường bắt buộc; thiếu thì trình duyệt báo «Please fill out this field» và không gửi request | Case hoàn thành phối hợp phải điền đủ hai trường bắt buộc | chưa |

- **URL:** https://ubmattran-caobang.ddns.net
- **Thời điểm:** 2026-12-10T08:40:27.868Z
- **Tài khoản:** QA-AT-so-vanhoa
- **Hồ sơ:** KN-20261210-47F2D960
- **Verdict:** CHƯA RA 404 — url=/Petitions/Detail/3a257149-5554-8836-aac0-05e5a916fbd8; related=POST 302 /Petitions/Detail/3a257149-5554-8836-aac0-05e5a916fbd8?handler=CompleteAssignment ; GET 200 /Themes/LeptonX/Global/side-menu/css/bootstrap-light.css ; GET 200 /Themes/LeptonX/Global/side-menu/css/light.css ; GET 200 /__bundles/LeptonX.Global.14F0D49F1E8ADDFD21371A540BE6DF90.css?_v=639324885946316799 ; GET 200 /__bundles/css.petition-workspace.CC1982160B82C5C741E7DD069C183830.css?_v=639324886163567305 ; GET 200 /__bundles/css.cv-file-item.D217130B58812015A910E417F62F3FA3.css?_v=639324886163605680 ; GET 200 /__bundles/css.cv-file-media.8DA7C3FD9B909C043DBD81AE68698FB9.css?_v=639324886163634294 ; GET 200 /__bundles/css.document-preview-modal.35454369754F3EC136C2C5897134F101.css?_v=639324886163665999 ; GET 200 /public-ui/assets/logo.png ; GET 200 /__bundles/LeptonX.Global.AA1FFC0836A45DD6AD64F8C2343906E7.js?_v=639324885953981891 ; GET 200 /__bundles/js.cv-file-item.696DE7141F412F054D7499615146221C.js?_v=639324886163979705 ; GET 200 /__bundles/js.cv-text-clamp.01FEEFF3E89A70576C73EFA51BC61387.js?_v=639324886164002280 ; GET 200 /__bundles/js.pages.document-preview-modal.04797E503B4AE16B86A30F4C15AB98D3.js?_v=639324886164060655 ; GET 200 /__bundles/js.pages.cv-media-gallery.DE858F9EA34B1682BA5582ACDD1CA609.js?_v=639324886164112958 ; GET 200 /__bundles/js.cv-public-result-email.14C2392B29A6988C1CE80274997E9896.js?_v=639324886164136391 ; GET 200 /__bundles/js.pages.petition-detail.6CF7CAC198768FFE1D284E8362876F93.js?_v=639324886164597747 ; GET 200 /js/admin-shell.oo6o3356fw.js ; GET 200 /libs/@fortawesome/fontawesome-free/webfonts/fa-regular-400.woff2 ; GET 200 /libs/@fortawesome/fontawesome-free/webfonts/fa-solid-900.woff2 ; GET 200 /Themes/LeptonX/Global/side-menu/libs/bootstrap-icons/font/fonts/bootstrap-icons.woff2?30af91bf14e37666a085fb8a161ff36d ; GET 200 /Petitions/Detail/3a257149-5554-8836-aac0-05e5a916fbd8 ; GET 200 /api/account/profile-picture-file/3a257083-9dfc-e121-237c-4ef4f18962f3 ; GET 304 /libs/jquery-validation/localization/messages_vi.js?_v=639319166960000000 ; GET 304 /libs/select2/js/i18n/vi.js?_v=639319948860000000 ; GET 304 /libs/timeago/locales/jquery.timeago.vi.js?_v=639319166840000000 ; GET 302 /Abp/ApplicationConfigurationScript ; GET 302 /Abp/ApplicationLocalizationScript?cultureName=vi ; GET 302 /Abp/ServiceProxyScript ; GET 304 /libs/bootstrap-datepicker/locales/bootstrap-datepicker.vi.min.js?_v=639319166680000000 ; GET 304 /libs/moment/locale/vi.js?_v=639319167040000000 ; GET 200 /js/syncfusion/locales/vi.json ; GET 200 /admin/Abp/ApplicationConfigurationScript ; GET 200 /admin/Abp/ServiceProxyScript ; GET 200 /admin/Abp/ApplicationLocalizationScript?cultureName=vi ; GET 200 /api/app/user-notification/unread-count ; POST 200 /signalr-hubs/system-notification/negotiate?negotiateVersion=1

## Sau xác nhận
```json
{
  "url": "/Petitions/Detail/3a257149-5554-8836-aac0-05e5a916fbd8",
  "is404Page": false,
  "bodyHead": "Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261210-47F2D960 Công khai hồ sơ Không công khai Công khai kết quả Nội bộ Cấp thụ lý Tỉnh Người gửi QA-AUTOTEST Nguyen Van Test Đối tượng Nông dân Điện thoại 0900000000 Email qa-autotest-1796892032464@example.com Ema",
  "related": [
    {
      "status": 302,
      "method": "POST",
      "url": "/Petitions/Detail/3a257149-5554-8836-aac0-05e5a916fbd8?handler=CompleteAssignment",
      "resource": "document",
      "location": "/Petitions/Detail/3a257149-5554-8836-aac0-05e5a916fbd8",
      "body": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/Themes/LeptonX/Global/side-menu/css/bootstrap-light.css",
      "resource": "stylesheet",
      "location": "",
      "body": "@charset \"UTF-8\"; :root, [data-bs-theme=light] { --bs-blue: #0d6efd; --bs-indigo: #6610f2; --bs-purple: #6f42c1; --bs-pink: #d63384; --bs-red: #dc3545; --bs-orange: #fd7e14; --bs-yellow: #ffc107; --bs-green: #198754; --bs-teal: #20c997; --bs-cyan: #0dcaf0; --bs-black: #000; --bs-"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/Themes/LeptonX/Global/side-menu/css/light.css",
      "resource": "stylesheet",
      "location": "",
      "body": ":root { --lpx-content-text-rgb: 50,81,104; --lpx-content-bg-rgb: 240,244,247; --lpx-primary-rgb: 53,93,255; --lpx-secondary-rgb: 108,93,211; --lpx-brand-rgb: 247,37,133; --lpx-success-rgb: 79,191,103; --lpx-info-rgb: 67,138,167; --lpx-warning-rgb: 255,159,56; --lpx-danger-rgb: 19"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/LeptonX.Global.14F0D49F1E8ADDFD21371A540BE6DF90.css?_v=639324885946316799",
      "resource": "stylesheet",
      "location": "",
      "body": "@keyframes spin{0%{transform:translateZ(0) rotate(0deg)}100%{transform:translateZ(0) rotate(360deg)}}.abp-block-area{position:fixed;top:0;left:0;width:100%;height:100%;z-index:102;background-color:#fff;opacity:.8;transition:opacity .25s}.abp-block-area.abp-block-area-disappearing"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/css.petition-workspace.CC1982160B82C5C741E7DD069C183830.css?_v=639324886163567305",
      "resource": "stylesheet",
      "location": "",
      "body": ".cv-detail-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.5rem;align-items:start}.cv-detail-grid>*{min-width:0}.cv-req{color:#c12000;font-weight:700;margin-left:.15rem}@media(max-width:991.98px){.cv-detail-grid{grid-template-columns:minmax(0,1fr)}}.cv-d"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/css.cv-file-item.D217130B58812015A910E417F62F3FA3.css?_v=639324886163605680",
      "resource": "stylesheet",
      "location": "",
      "body": ".cv-file-item{display:flex;align-items:center;gap:8px;width:100%;min-width:0;max-width:100%;margin-bottom:6px}.cv-file-item--bordered{margin-bottom:8px;padding:9px 13px;border:1px solid #eae7e4;border-radius:8px}.cv-file-item--bordered:last-child{margin-bottom:0}.cv-file-item:las"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/css.cv-file-media.8DA7C3FD9B909C043DBD81AE68698FB9.css?_v=639324886163634294",
      "resource": "stylesheet",
      "location": "",
      "body": ".cv-file-media-grid{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}.cv-file-media-grid[data-tile-count=\"1\"]{grid-template-columns:minmax(0,1fr)}.cv-file-media-grid[data-tile-count=\"1\"] .cv-file-media-tile{max-width:11rem}.cv-file-media-grid[data-tile-count=\"3\""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/css.document-preview-modal.35454369754F3EC136C2C5897134F101.css?_v=639324886163665999",
      "resource": "stylesheet",
      "location": "",
      "body": ".cv-doc-preview-modal__dialog{max-width:min(1200px,96vw);height:calc(100vh - 2rem);margin:1rem auto}.cv-doc-preview-modal__content{height:100%;display:flex;flex-direction:column}.cv-doc-preview-modal__body{position:relative;flex:1 1 auto;min-height:0;background:#f8f9fa}.cv-doc-pr"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/public-ui/assets/logo.png",
      "resource": "image",
      "location": "",
      "body": "�PNG \u001a \u0000\u0000\u0000 IHDR\u0000\u0000\u0003�\u0000\u0000\u0003�\b\u0006\u0000\u0000\u0000��\u0010�\u0000\u0000\u0010\u0000IDATx\u0001�}\u0007�\u001cG������]�V�&ɲl9b���6&\u001d�6�&��IG8�I�\u0011p����l��\u0003�\u000e8�\u000f8��#�#\u001dp\u0004\u0007\u001ce+ٲ�%+�v���ffwfvfvvw6��t�����{�}�u\u0000��\u0011�\bx\u0004<\u0002\u001e�E��5@��^,�r\u0005���;uj����\u001b�����+6v�^��/�hC_���+�dC_��������W6��_�� ��\u0017���7�æ��F��V��{�{ýE������/�\u001f�R���\u0006\u0005�eʈ���dٙ:����:mP�XǍ]�{U"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/LeptonX.Global.AA1FFC0836A45DD6AD64F8C2343906E7.js?_v=639324885953981891",
      "resource": "script",
      "location": "",
      "body": "!function(t,r){\"object\"==typeof exports&&\"undefined\"!=typeof module?r(exports,require(\"just-compare\")):\"function\"==typeof define&&define.amd?define(\"@abp/utils\",[\"exports\",\"just-compare\"],r):r(((t=t||self).abp=t.abp||{},t.abp.utils=t.abp.utils||{},t.abp.utils.common={}),t.compare"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.cv-file-item.696DE7141F412F054D7499615146221C.js?_v=639324886163979705",
      "resource": "script",
      "location": "",
      "body": "(function(){\"use strict\";function n(n){var t=document.createElement(\"div\");return t.textContent=n==null?\"\":String(n),t.innerHTML}function t(n){var t=\"\",i=/\\.([^.\\/\\\\]+)$/.exec(n||\"\");return(i&&(t=i[1].toLowerCase()),t===\"pdf\")?{icon:\"fa-file-pdf-o\",tone:\"is-pdf\",label:\"PDF\"}:[\"do"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.cv-text-clamp.01FEEFF3E89A70576C73EFA51BC61387.js?_v=639324886164002280",
      "resource": "script",
      "location": "",
      "body": "(function(){\"use strict\";function t(n,t,i,r,u){var f=n.classList.contains(\"is-expanded\");i.textContent=f?u:r;i.setAttribute(\"aria-expanded\",f?\"true\":\"false\")}function r(n){return n.scrollHeight>n.clientHeight+2}function u(n){function s(){if(n.classList.contains(\"is-expanded\")){u."
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.pages.document-preview-modal.04797E503B4AE16B86A30F4C15AB98D3.js?_v=639324886164060655",
      "resource": "script",
      "location": "",
      "body": "(function(){\"use strict\";function ct(){return(n=document.getElementById(\"cvDocumentPreviewModal\"),!n)?!1:(f=document.getElementById(\"cvDocumentPreviewFrame\"),c=document.getElementById(\"cvDocumentPreviewModalTitle\"),l=document.getElementById(\"cvDocumentPreviewModalName\"),a=documen"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.pages.cv-media-gallery.DE858F9EA34B1682BA5582ACDD1CA609.js?_v=639324886164112958",
      "resource": "script",
      "location": "",
      "body": "(function(){\"use strict\";function y(n,t,i){try{if(window.abp&&abp.localization&&typeof abp.localization.getResource==\"function\"){var r=abp.localization.getResource(\"CitizenVoice\");if(typeof r==\"function\")return i!==undefined?r(n,t,i):t!==undefined?r(n,t):r(n)}}catch(u){}return n="
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.cv-public-result-email.14C2392B29A6988C1CE80274997E9896.js?_v=639324886164136391",
      "resource": "script",
      "location": "",
      "body": "(function(){function t(t){switch((t||\"\").toLowerCase()){case\"succeeded\":return n(\"Petitions:Detail:PublicResultEmailStatusSucceeded\");case\"failed\":return n(\"Petitions:Detail:PublicResultEmailStatusFailed\");case\"pending\":return n(\"Petitions:Detail:PublicResultEmailStatusPending\");"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.pages.petition-detail.6CF7CAC198768FFE1D284E8362876F93.js?_v=639324886164597747",
      "resource": "script",
      "location": "",
      "body": "(function(){\"use strict\";function d(n,t){var r,i,u,f;n&&(r=t==null?\"\":String(t),n.value=r,i=window.citizenVoiceSfFilters,i&&typeof i.getInstance==\"function\")&&(u=i.getInstance(n),u)&&(f=Array.prototype.some.call(n.options,function(n){return n.value===\"\"}),u.value=r===\"\"&&!f?null:"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/js/admin-shell.oo6o3356fw.js",
      "resource": "script",
      "location": "",
      "body": "(function () { 'use strict'; var OPEN_CLASS = 'cv-admin-nav-open'; var MQ = '(max-width: 991.98px)'; function ready(fn) { if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); } } ready(function () { var wrapper = document.getE"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/libs/@fortawesome/fontawesome-free/webfonts/fa-regular-400.woff2",
      "resource": "font",
      "location": "",
      "body": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/libs/@fortawesome/fontawesome-free/webfonts/fa-solid-900.woff2",
      "resource": "font",
      "location": "",
      "body": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/Themes/LeptonX/Global/side-menu/libs/bootstrap-icons/font/fonts/bootstrap-icons.woff2?30af91bf14e37666a085fb8a161ff36d",
      "resource": "font",
      "location": "",
      "body": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/Petitions/Detail/3a257149-5554-8836-aac0-05e5a916fbd8",
      "resource": "document",
      "location": "",
      "body": "<!DOCTYPE html> <html lang=\"vi\" dir=\"\"> <head> <title>Chi ti&#x1EBF;t h&#x1ED3; s&#x1A1; &#xB7; KN-20261210-47F2D960 | L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i</title> <meta name=\"viewport\" content=\"width=device-width,initial-scale=1.0\" /> <meta charset=\"UTF-8\" /> <meta name=\"descripti"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/api/account/profile-picture-file/3a257083-9dfc-e121-237c-4ef4f18962f3",
      "resource": "image",
      "location": "",
      "body": "����\u0000C\u0000\u0006\u0004\u0005\u0006\u0005\u0004\u0006\u0006\u0005\u0006\u0007\u0007\u0006\b \u0010 \u0014\u000e\u000f \u0010\u0017\u0014\u0018\u0018\u0017\u0014\u0016\u0016\u001a\u001d%\u001f\u001a\u001b#\u001c\u0016\u0016 , #&')*)\u0019\u001f-0-(0%()(��\u0000C\u0001\u0007\u0007\u0007 \b \u0013 \u0013(\u001a\u0016\u001a((((((((((((((((((((((((((((((((((((((((((((((((((��\u0000\u0011\b\u0000x\u0000x\u0003\u0001\"\u0000\u0002\u0011\u0001\u0003\u0011\u0001��\u0000\u001b\u0000\u0001\u0001\u0001\u0001\u0001\u0001\u0001\u0001\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0006\u0005\u0007\u0003\u0004\u0002\u0001��\u0000?\u0010\u0000\u0002\u0001\u0003\u0001\u0002 \u0007\u0006\u0003 \u0000\u0000\u0000\u0000\u0000\u0000\u0001\u0002\u0003\u0004\u0005\u0011\u0006\u0012\u0016!1AQTa���\u0013\u0014\"q���\u0007\u00152Rb�B��#$37S������\u0000\u0014\u0001\u0001\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000��\u0000\u0014\u0011\u0001\u0000\u0000\u0000\u0000"
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/jquery-validation/localization/messages_vi.js?_v=639319166960000000",
      "resource": "script",
      "location": "",
      "body": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/select2/js/i18n/vi.js?_v=639319948860000000",
      "resource": "script",
      "location": "",
      "body": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/timeago/locales/jquery.timeago.vi.js?_v=639319166840000000",
      "resource": "script",
      "location": "",
      "body": ""
    },
    {
      "status": 302,
      "method": "GET",
      "url": "/Abp/ApplicationConfigurationScript",
      "resource": "script",
      "location": "/admin/Abp/ApplicationConfigurationScript",
      "body": ""
    },
    {
      "status": 302,
      "method": "GET",
      "url": "/Abp/ApplicationLocalizationScript?cultureName=vi",
      "resource": "script",
      "location": "/admin/Abp/ApplicationLocalizationScript?cultureName=vi",
      "body": ""
    },
    {
      "status": 302,
      "method": "GET",
      "url": "/Abp/ServiceProxyScript",
      "resource": "script",
      "location": "/admin/Abp/ServiceProxyScript",
      "body": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/bootstrap-datepicker/locales/bootstrap-datepicker.vi.min.js?_v=639319166680000000",
      "resource": "script",
      "location": "",
      "body": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/moment/locale/vi.js?_v=639319167040000000",
      "resource": "script",
      "location": "",
      "body": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/js/syncfusion/locales/vi.json",
      "resource": "fetch",
      "location": "",
      "body": "{ \"vi\": { \"grid\": { \"EmptyRecord\": \"Không có hồ sơ để hiển thị\", \"True\": \"thật\", \"False\": \"sai\", \"InvalidFilterMessage\": \"Dữ liệu bộ lọc không hợp lệ\", \"GroupDropArea\": \"Kéo một tiêu đề cột ở đây để nhóm cột của nó\", \"UnGroup\": \"Nhấn vào đây để hủy nhóm\", \"GroupDisable\": \"Nhóm bị"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/admin/Abp/ApplicationConfigurationScript",
      "resource": "script",
      "location": "",
      "body": "(function(){$.extend(!0,abp,{localization:{values:{},resources:{},languages:[{cultureName:\"vi\",uiCultureName:\"vi\",displayName:\"Tiếng Việt\",twoLetterISOLanguageName:\"vi\"}],currentCulture:{displayName:\"Tiếng Việt\",englishName:\"Vietnamese\",threeLetterIsoLanguageName:\"vie\",twoLetterI"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/admin/Abp/ServiceProxyScript",
      "resource": "script",
      "location": "",
      "body": "(function(){(function(){abp.utils.createNamespace(window,\"citizenVoice.controllers.petitionFile\");citizenVoice.controllers.petitionFile.download=function(n,t){return abp.ajax($.extend(!0,{url:abp.appPath+\"api/app/petition-files/\"+n+\"/download\",type:\"GET\"},t))};citizenVoice.contro"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/admin/Abp/ApplicationLocalizationScript?cultureName=vi",
      "resource": "script",
      "location": "",
      "body": "(function(){$.extend(!0,abp.localization,{resources:{Default:{texts:{},baseResources:[]},AbpLocalization:{texts:{\"DisplayName:Abp.Localization.DefaultLanguage\":\"Ngôn ngữ mặc định\",\"Description:Abp.Localization.DefaultLanguage\":\"Ngôn ngữ mặc định của ứng dụng.\"},baseResources:[]},"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/api/app/user-notification/unread-count",
      "resource": "xhr",
      "location": "",
      "body": "17"
    },
    {
      "status": 200,
      "method": "POST",
      "url": "/signalr-hubs/system-notification/negotiate?negotiateVersion=1",
      "resource": "fetch",
      "location": "",
      "body": "{\"negotiateVersion\":1,\"connectionId\":\"_Jf20dkLEUwtr7sr5WCHOA\",\"connectionToken\":\"6BgF4zmsXG2g74iHok0jxw\",\"availableTransports\":[{\"transport\":\"WebSockets\",\"transferFormats\":[\"Text\",\"Binary\"]},{\"transport\":\"ServerSentEvents\",\"transferFormats\":[\"Text\"]},{\"transport\":\"LongPolling\",\"t"
    }
  ],
  "net404": [],
  "all404": []
}
```

## Cleanup
```json
[
  {
    "id": "3a257149-5554-8836-aac0-05e5a916fbd8",
    "deleted": true,
    "delHttp": 204,
    "getHttp": 200,
    "isDeleted": true,
    "code": "KN-20261210-47F2D960",
    "delMsg": ""
  }
]
```
