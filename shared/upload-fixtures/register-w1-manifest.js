/** Đồng bộ metadata cho fixture ảnh bổ sung; không đổi nội dung file hoặc ngưỡng sản phẩm. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=__dirname,manifest=path.join(root,'TEST_DATA_MANIFEST.csv');
const rows=[['UP-HKG-IMG-01','valid','valid/valid_gif_1x1.gif','image/gif'],['UP-HKG-IMG-02','valid','valid/valid_svg_1KB.svg','image/svg+xml'],['UP-HKG-IMG-03','valid','valid/valid_webp_1x1.webp','image/webp'],['UP-HKG-IMG-04','boundary','boundary/boundary_png_ROOM50MB_MAX.png','image/png'],['UP-HKG-IMG-05','boundary','boundary/boundary_png_ROOM50MB_MAX_plus_1B.png','image/png'],['UP-HKG-IMG-06','boundary','boundary/valid_svg_45MB.svg','image/svg+xml']];
const csv=x=>'"'+String(x).replace(/"/g,'""')+'"';
let text=fs.readFileSync(manifest,'utf8').trimEnd();let n=0;
for(const [id,category,file,mime]of rows){const p=path.join(root,'data',file);assert(fs.existsSync(p),'Thiếu '+file);if(text.includes(','+file+',')||text.includes('"'+file+'"'))continue;const size=fs.statSync(p).size;const row=[id,category,'hkg-room',path.basename(file),file,path.extname(file),mime,mime,size,'mo-duoc','UNKNOWN','projects/HKG/decisions.md D-36 R-10; gen-w1-image-fixtures.js','Ảnh tổng hợp bổ sung cho kiểm thử phòng họp; ghi kích thước thực tế; không tự chấm whitelist'];text+='\n'+row.map(csv).join(',');n++;}
fs.writeFileSync(manifest,text+'\n','utf8');console.log('Đã đăng ký '+n+' fixture ảnh bổ sung vào manifest');
