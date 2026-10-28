const fs = require('fs');
const t = fs.readFileSync(__dirname + '/account.md', 'utf8');
const lines = t.split(/\r?\n/);
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (!/https?:\/\/|BASE|URL|user_|alias|email|tenant|môi trường|username|Tài khoản|password|mật khẩu|login|qc@|Đăng nhập/i.test(l)) continue;
  if (/^\s*$/.test(l)) continue;
  let s = l
    .replace(/([Pp]ass(?:word)?|[Mm]ật\s*khẩu)\s*[:=]\s*\S+/gi, '$1: ***')
    .replace(/:\s*[^\s:]+\@[^\s]+/g, ': ***@***');
  console.log(i + 1 + ': ' + s);
}
