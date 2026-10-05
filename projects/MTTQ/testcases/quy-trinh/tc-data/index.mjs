// Bộ case Cấu hình quy trình — gộp theo thứ tự blueprint_WFCFG_20261005.md.
// Sau review Jordan (QA chọn «tất cả» 2026-10-05):
//   - #26 (b): happy path đứng đầu nhóm → dời lên trước case mặc định cùng control
//   - case mới (#2, #33, #34, #35) mang ID tạm MOI-*
//   - đánh lại ID liên tục QT01…QTnn, tham chiếu «QTxx» trong nội dung đổi theo ID mới
// Dữ liệu trong uc*.mjs giữ ID cũ (ID của bản review) để đối chiếu với báo cáo Jordan.
import a from './uc01-03.mjs';
import b from './uc05.mjs';
import c from './uc06-07.mjs';
import d from './uc08-12.mjs';

// [case dời, đứng ngay trước case]
const DOI_LEN_DAU = [
  ['QT15', 'QT14'],
  ['QT36', 'QT32'],
  ['QT46', 'QT44'],
  ['QT51', 'QT50'],
  ['QT53', 'QT52'],
  ['QT80', 'QT79'],
  ['QT87', 'QT83'],
  ['QT90', 'QT89'],
  ['QT107', 'QT104'],
  ['QT109', 'QT108'],
  ['QT122', 'QT121'],
];

const goc = [...a, ...b, ...c, ...d];
const ds = [...goc];
for (const [doi, truoc] of DOI_LEN_DAU) {
  const tc = ds.splice(ds.findIndex((x) => x.id === doi), 1)[0];
  ds.splice(ds.findIndex((x) => x.id === truoc), 0, tc);
}

export const DOI_ID = new Map(ds.map((x, i) => [x.id, 'QT' + String(i + 1).padStart(2, '0')]));

const doiThamChieu = (s) => s.replace(/\bQT(\d{2,3})\b/g, (m) => DOI_ID.get(m) || m);
const COT_CHU = ['caseName', 'prerequisites', 'testData', 'steps', 'expectedResult'];

export default ds.map((x) => {
  const moi = { ...x, idCu: x.id, id: DOI_ID.get(x.id) };
  for (const k of COT_CHU) moi[k] = doiThamChieu(x[k]);
  return moi;
});
