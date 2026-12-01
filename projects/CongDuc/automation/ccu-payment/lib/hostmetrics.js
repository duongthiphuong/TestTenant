'use strict';
const os = require('os');

function cpuAverage() {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const c of cpus) {
    for (const t of Object.keys(c.times)) total += c.times[t];
    idle += c.times.idle;
  }
  return { idle, total };
}

function startHostSampler(intervalMs = 2000) {
  const samples = [];
  let prev = cpuAverage();
  const timer = setInterval(() => {
    const cur = cpuAverage();
    const idleDelta = cur.idle - prev.idle;
    const totalDelta = cur.total - prev.total;
    const busy = totalDelta > 0 ? 1 - idleDelta / totalDelta : 0;
    const mem = process.memoryUsage();
    samples.push({
      t: new Date().toISOString(),
      cpuPct: Math.round(busy * 1000) / 10,
      rssMb: Math.round(mem.rss / 1024 / 1024),
      heapMb: Math.round(mem.heapUsed / 1024 / 1024),
      freeMemMb: Math.round(os.freemem() / 1024 / 1024),
    });
    prev = cur;
  }, intervalMs);
  if (timer.unref) timer.unref();

  return {
    stop() {
      clearInterval(timer);
      const cpuVals = samples.map((s) => s.cpuPct);
      const maxCpu = cpuVals.length ? Math.max(...cpuVals) : null;
      const avgCpu = cpuVals.length
        ? Math.round((cpuVals.reduce((a, b) => a + b, 0) / cpuVals.length) * 10) / 10
        : null;
      return {
        samples,
        maxCpu,
        avgCpu,
        warnCpuOver80: maxCpu != null && maxCpu > 80,
        note:
          maxCpu != null && maxCpu > 80
            ? 'CẢNH BÁO: CPU máy phát tải > 80% — độ trễ có thể gồm nghẽn phía generator.'
            : 'CPU máy phát tải trong ngưỡng quan sát (≤80% peak).',
      };
    },
  };
}

module.exports = { startHostSampler };
