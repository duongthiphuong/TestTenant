'use strict';
const fs=require('fs'),path=require('path'),f=path.join(__dirname,'qa50-docs-corrected-20261020.cjs');let s=fs.readFileSync(f,'utf8');
s=s.replace("const D=originalForm(page,meeting),options=D.options.bind(D);", "const D=originalForm(page,meeting),options=D.options.bind(D),baseSelectOf=D.selectOf.bind(D);D.selectOf=(i,key)=>key==='truyCap'?page.getByText(F.LBL.truyCap,{exact:true}).last().locator('xpath=ancestor::*[.//div[contains(concat(\" \",normalize-space(@class),\" \"),\" ant-select \")]][1]').locator('.ant-select').first():baseSelectOf(i,key);");
s=s.replace("const record={who,before,method,selected,", "const record={who,before,method,selected,controlHtml:await sel.evaluate(e=>e.outerHTML.slice(0,7000)),");fs.writeFileSync(f,s,'utf8');
