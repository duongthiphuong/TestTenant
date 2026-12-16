/** Discover chỉ đọc QT_TINH / QT_XA (GET draft) — không tạo HS, không sửa cấu hình. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const envPath = path.join(repo, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const OUT = path.join(here, 'discover-qt-20261216.json');

function summarize(code, data) {
  const steps = (data?.steps || data?.Steps || []).map((s, i) => ({
    index: i + 1,
    code: s.code || s.Code || s.stepCode || s.StepCode,
    name: s.name || s.Name || s.displayName || s.DisplayName,
    unitHint: s.organizationUnitName || s.OrganizationUnitName || s.unitType || s.UnitType || s.handlerRole || null,
    allowCancel: !!(s.allowCancel || s.AllowCancel || s.canCancel),
  }));
  const transitions = (data?.transitions || data?.Transitions || []).map((t) => ({
    from: t.fromStepCode || t.FromStepCode || t.from,
    to: t.toStepCode || t.ToStepCode || t.to,
    code: t.code || t.Code || t.actionCode,
    label: t.label || t.Label || t.name || t.Name,
  }));
  return {
    code,
    version: data?.version || data?.Version || data?.publishedVersion,
    stepCount: steps.length,
    steps,
    transitionCount: transitions.length,
    transitions: transitions.slice(0, 80),
  };
}

(async () => {
  const pass = process.env.MTTQ_ADMIN_PASS;
  if (!pass) {
    console.error('BLOCKED: thiếu MTTQ_ADMIN_PASS trong môi trường/.env');
    process.exit(2);
  }
  const admin = new Client('admin');
  const login = await admin.login('admin', pass);
  if (!login.ok) {
    console.error('login fail', login.reason || login);
    process.exit(3);
  }
  const out = { at: new Date().toISOString(), mode: 'GET draft only', processes: {} };
  for (const code of ['QT_XA', 'QT_TINH']) {
    const r = await admin.json('GET', `/api/app/process-definition/draft?code=${code}`);
    out.processes[code] = {
      http: r.status,
      ok: r.status >= 200 && r.status < 300,
      summary: r.status >= 200 && r.status < 300 ? summarize(code, r.data) : null,
      error: r.data?.error || (r.status >= 400 ? 'http error' : null),
    };
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote', OUT);
  for (const code of ['QT_XA', 'QT_TINH']) {
    const s = out.processes[code].summary;
    console.log('\n===', code, 'http', out.processes[code].http, '===');
    if (!s) continue;
    for (const st of s.steps) {
      console.log(`  ${st.index}. [${st.code}] ${st.name} | unitHint=${st.unitHint} | cancel=${st.allowCancel}`);
    }
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
