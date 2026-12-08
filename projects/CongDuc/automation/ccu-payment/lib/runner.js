'use strict';
const { loadConfig, assertLoadGates } = require('./config');
const { summarizeLatencies, varianceAcrossRounds, runConcurrent } = require('./metrics');
const { ensureOut, writeReport } = require('./report');
const { assertSandboxClient } = require('./preflight');
const { startHostSampler } = require('./hostmetrics');
const { newRunId } = require('./ids');

function parseArgv(argv) {
  const get = (name, fb) => {
    const i = argv.indexOf(name);
    if (i < 0) return fb;
    return argv[i + 1];
  };
  const profile = get('--profile', argv.includes('--ramp') ? 'ramp' : argv.includes('--vus') ? 'spike' : 'smoke');
  return {
    doRun: argv.includes('--run'),
    skipWindow: argv.includes('--skip-window-gate'),
    profile,
    vus: Number(get('--vus', '')) || null,
    rounds: Math.max(1, Number(get('--rounds', '')) || 0) || null,
    holdSeconds: Number(get('--hold-seconds', '')) || null,
    settleTimeoutMs: Number(get('--settle-timeout', '')) || null,
    pollIntervalMs: Number(get('--poll-interval', '')) || null,
    thinkTimeMs: Number(get('--think-time', '')) || null,
    soakMinutes: Number(get('--soak-minutes', '')) || null,
    autopay: argv.includes('--autopay'),
    argv,
  };
}

function planSteps(cfg, opts) {
  const profile = opts.profile || 'smoke';
  if (profile === 'smoke') {
    return { steps: [opts.vus || cfg.smokeVus || 3], holdSeconds: opts.holdSeconds ?? cfg.smokeHoldSeconds ?? 5 };
  }
  if (profile === 'ramp') {
    return {
      steps: cfg.rampSteps || [10, 20, 30, 50, 80],
      holdSeconds: opts.holdSeconds ?? cfg.holdSeconds ?? 180,
    };
  }
  if (profile === 'spike') {
    return { steps: [opts.vus || cfg.vusDefault || 10], holdSeconds: opts.holdSeconds ?? 5 };
  }
  if (profile === 'soak') {
    return {
      steps: [opts.vus || cfg.soakVus || 10],
      holdSeconds: 0,
      soakMs: (opts.soakMinutes || cfg.soakMinutes || 30) * 60 * 1000,
      thinkTimeMs: opts.thinkTimeMs ?? cfg.thinkTimeMs ?? 1000,
    };
  }
  return { steps: [opts.vus || 3], holdSeconds: 5 };
}

function observeKnee(stepResults) {
  if (!stepResults || stepResults.length < 2) return null;
  const lines = [];
  for (let i = 1; i < stepResults.length; i++) {
    const a = stepResults[i - 1];
    const b = stepResults[i];
    const medA = a.summary.median ?? a.summary.p50;
    const medB = b.summary.median ?? b.summary.p50;
    const eA = a.summary.errorRate || 0;
    const eB = b.summary.errorRate || 0;
    if ((medA && medB && medB > medA * 1.5) || eB > eA + 0.05) {
      lines.push(
        `Quan sát: từ VU=${a.vus} → VU=${b.vus}, median ${medA}→${medB}ms, errorRate ${(eA * 100).toFixed(1)}%→${(eB * 100).toFixed(1)}% (không gán PASS/FAIL).`
      );
    }
  }
  return lines.length ? lines.join(' ') : 'Chưa thấy điểm gãy rõ trên các bậc đã chạy (OBSERVATION).';
}

async function runScenario(def, argv = process.argv.slice(2)) {
  const opts = parseArgv(argv);
  if (!opts.doRun) {
    console.log(`[CCU-PAY] ${def.id} — chưa có --run.`);
    console.log(JSON.stringify({ id: def.id, name: def.name }, null, 2));
    return;
  }

  const cfg = loadConfig();
  assertLoadGates(cfg, { requireWindow: !opts.skipWindow });
  const runId = newRunId();
  const plan = planSteps(cfg, opts);
  const roundsDefault = opts.rounds || cfg.rounds || 3;
  const outDir = ensureOut(cfg.resultsRoot, def.id);
  const wallStart = Date.now();
  const host = startHostSampler(2000);

  const payload = {
    scenarioId: def.id,
    scenarioName: def.name,
    ccuLabel: def.ccuLabel || 'CCU payment OBSERVATION',
    profile: opts.profile,
    fingerprint: {
      productUrl: cfg.baseUrl,
      entryPath: cfg.entryPath || '/tiep-nhan-cong-duc',
      sandboxUrl: cfg.sandboxUrl,
      sandboxClient: cfg.sandboxClientName,
      sandboxClientId: cfg.sandboxClientId,
      pennyUrl: cfg.pennyUrl,
      env: cfg.env,
      time: new Date().toISOString(),
      adminAlias: cfg.adminAlias,
      sandboxAlias: cfg.sandboxAlias,
      uniqueIdentities: Math.max(...plan.steps),
      vusPlan: plan.steps.join(','),
      rounds: roundsDefault,
      runId,
    },
    steps: [],
    cleanup: null,
    conclusion: 'OBSERVATION — chỉ báo số đo, không chấm SLA.',
  };

  let ctx = null;
  try {
    if (def.skipSandboxPreflight) {
      console.log('[CCU-PAY] Preflight sandbox UI: bỏ qua (scenario API-only).');
    } else {
      console.log('[CCU-PAY] Preflight client…');
      await assertSandboxClient(cfg);
      console.log('[CCU-PAY] Preflight OK · Client', cfg.sandboxClientName);
    }

    ctx = def.setup
      ? await def.setup(cfg, {
          stepsPlan: plan.steps,
          runId,
          opts,
          settleTimeoutMs: opts.settleTimeoutMs || cfg.settleTimeoutMs || 30000,
          pollIntervalMs: opts.pollIntervalMs || cfg.pollIntervalMs || 2000,
        })
      : { cfg, runId, opts };
    ctx.cfg = cfg;
    ctx.runId = runId;
    ctx.opts = opts;

    if (payload.profile === 'soak') {
      const vus = plan.steps[0];
      console.log(`[CCU-PAY] soak VU=${vus} duration=${plan.soakMs}ms…`);
      const samples = [];
      const end = Date.now() + plan.soakMs;
      let i = 0;
      const wall0 = Date.now();
      while (Date.now() < end) {
        const batch = await runConcurrent([i], (item, idx) => def.worker(ctx, idx, vus));
        samples.push(...batch);
        i += 1;
        if (plan.thinkTimeMs) await new Promise((r) => setTimeout(r, plan.thinkTimeMs));
      }
      const summary = summarizeLatencies(samples, { wallMs: Date.now() - wall0 });
      payload.steps.push({ vus, summary, rounds: [{ summary }], notes: 'soak' });
    } else {
      for (const vus of plan.steps) {
        const roundSummaries = [];
        const allSamples = [];
        const layersAcc = { L1: 0, L2: 0, L3: 0, L1n: 0, L2n: 0, L3n: 0 };
        for (let r = 0; r < roundsDefault; r++) {
          console.log(`[CCU-PAY] ${def.id} profile=${opts.profile} VU=${vus} round=${r + 1}/${roundsDefault}…`);
          const wall0 = Date.now();
          const items = Array.from({ length: vus }, (_, i) => i);
          const samples = await runConcurrent(items, (item, i) => def.worker(ctx, i, vus));
          const summary = summarizeLatencies(samples, { wallMs: Date.now() - wall0 });
          roundSummaries.push(summary);
          allSamples.push(...samples);
          for (const s of samples) {
            if (s.layers) {
              for (const L of ['L1', 'L2', 'L3']) {
                if (s.layers[L] != null) {
                  layersAcc[L + 'n']++;
                  if (s.layers[L]) layersAcc[L]++;
                }
              }
            }
          }
          console.log(
            `  round ${r + 1}: OK=${summary.ok}/${summary.n} median=${summary.median}ms byOutcome=${JSON.stringify(summary.byOutcome)}`
          );
        }
        const merged = summarizeLatencies(allSamples);
        const variance = varianceAcrossRounds(roundSummaries);
        const notes =
          typeof def.notes === 'function' ? def.notes(ctx, allSamples, vus) : def.notes || '';
        const step = {
          vus,
          summary: merged,
          rounds: roundSummaries.map((s, i) => ({ round: i + 1, summary: s })),
          variance,
          notes,
        };
        if (layersAcc.L1n || layersAcc.L2n || layersAcc.L3n) {
          step.layers = {
            L1: `${layersAcc.L1}/${layersAcc.L1n}`,
            L2: `${layersAcc.L2}/${layersAcc.L2n}`,
            L3: `${layersAcc.L3}/${layersAcc.L3n}`,
          };
        }
        payload.steps.push(step);
        if (plan.holdSeconds) await new Promise((r) => setTimeout(r, plan.holdSeconds * 1000));
      }
    }

    if (ctx.browserNote) payload.browserNote = ctx.browserNote;
    if (ctx.autopay) payload.autopay = ctx.autopay;
    payload.kneeObservation = observeKnee(payload.steps);
    if (def.cleanup) payload.cleanup = await def.cleanup(ctx, payload);
  } catch (e) {
    payload.blocked = String(e && e.message ? e.message : e);
    payload.conclusion = /ABORT preflight/i.test(payload.blocked)
      ? 'ABORT — preflight client.'
      : 'BLOCKED — xem mục BLOCKED.';
    console.error('[CCU-PAY] BLOCKED/ERROR:', payload.blocked);
  } finally {
    payload.hostMetrics = host.stop();
    payload.fingerprint.wallMs = Date.now() - wallStart;
    if (def.teardown) {
      try {
        await def.teardown(ctx);
      } catch (_) {}
    }
  }

  const written = writeReport(outDir, payload);
  console.log('[CCU-PAY] RESULT:', written.resultPath);
  return payload;
}

module.exports = { runScenario, parseArgv, planSteps };
