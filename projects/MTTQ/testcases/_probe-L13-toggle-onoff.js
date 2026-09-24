'use strict';
const fs = require('fs');
const path = require('path');
const { Client } = require('../automation/lib/client.js');
const { docTrangThaiHoSo } = require('../automation/phanquyen/lib/dom.js');

const accountMd = fs.readFileSync(path.join(__dirname, '../automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const id = '3a23e3ad-1c5b-4487-5379-85746653bd55';

function toggleState(html) {
  const checked = /id="VisibilityPublicToggle"[^>]*\bchecked\b/i.test(html);
  const s = docTrangThaiHoSo(html);
  return {
    checked,
    congKhai: s.congKhai,
    hasToggle: html.includes('VisibilityPublicToggle'),
  };
}

function tokenOf(html) {
  return (html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/) || [])[1];
}

(async () => {
  const c = new Client('tog');
  await c.login('admin', ADMIN_PASS);
  let r = await c.get(`/admin/Petitions/Detail/${id}`);
  let html = await r.text();
  console.log('BEFORE', toggleState(html));

  let token = tokenOf(html);
  let post = await c.postForm(`/admin/Petitions/Detail/${id}?handler=SetVisibilityPublic`, {
    __RequestVerificationToken: token,
  });
  r = await c.get(`/admin/Petitions/Detail/${id}`);
  html = await r.text();
  console.log('AFTER uncheck', post.status, toggleState(html));

  token = tokenOf(html);
  post = await c.postForm(`/admin/Petitions/Detail/${id}?handler=SetVisibilityPublic`, {
    __RequestVerificationToken: token,
    VisibilityPublic: 'true',
  });
  r = await c.get(`/admin/Petitions/Detail/${id}`);
  html = await r.text();
  console.log('AFTER check (bật)', post.status, toggleState(html));

  token = tokenOf(html);
  await c.postForm(`/admin/Petitions/Detail/${id}?handler=SetVisibilityPublic`, {
    __RequestVerificationToken: token,
  });
  r = await c.get(`/admin/Petitions/Detail/${id}`);
  html = await r.text();
  console.log('RESTORED off', toggleState(html));
})();
