'use strict';

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const DEFAULT_CONFIG = path.join(REPO_ROOT, 'cau-hinh-ado', 'ado-sprints.yml');

/**
 * Parse YYYY-MM-DD → Date UTC midnight (so sánh theo ngày lịch).
 */
function parseDateOnly(s) {
  const m = String(s).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function formatDateOnly(d) {
  return d.toISOString().slice(0, 10);
}

function loadSprintConfig(configPath = DEFAULT_CONFIG) {
  const abs = path.resolve(configPath);
  if (!fs.existsSync(abs)) {
    return { configPath: abs, timezone: 'Asia/Ho_Chi_Minh', projects: {} };
  }

  const lines = fs.readFileSync(abs, 'utf8').split('\n');
  let timezone = 'Asia/Ho_Chi_Minh';
  const projects = {};
  let inProjects = false;
  let currentProject = null;
  let currentIter = null;

  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;

    if (/^timezone:/.test(t)) {
      timezone = t.replace(/^timezone:\s*/, '').trim();
      continue;
    }
    if (/^projects:\s*$/.test(t)) {
      inProjects = true;
      continue;
    }
    if (!inProjects) continue;

    const proj = line.match(/^  ([A-Za-z][A-Za-z0-9_-]*):\s*$/);
    if (proj) {
      currentProject = proj[1];
      projects[currentProject] = { inheritFrom: null, iterations: [] };
      currentIter = null;
      continue;
    }

    const inherit = t.match(/^inheritFrom:\s*(\S+)/);
    if (inherit && currentProject) {
      projects[currentProject].inheritFrom = inherit[1];
      continue;
    }

    if (/^iterations:\s*$/.test(t)) continue;

    const pathM = t.match(/^- path:\s*(.+)/);
    if (pathM && currentProject) {
      currentIter = { path: pathM[1].trim(), start: null, end: null };
      projects[currentProject].iterations.push(currentIter);
      continue;
    }

    const startM = t.match(/^start:\s*(\S+)/);
    if (startM && currentIter) {
      currentIter.start = startM[1];
      continue;
    }

    const endM = t.match(/^end:\s*(\S+)/);
    if (endM && currentIter) {
      currentIter.end = endM[1];
    }
  }

  return { configPath: abs, timezone, projects };
}

function getIterationsForProject(config, adoProject) {
  const entry = config.projects[adoProject];
  if (!entry) return [];
  if (entry.iterations?.length) return entry.iterations;
  if (entry.inheritFrom && config.projects[entry.inheritFrom]) {
    return config.projects[entry.inheritFrom].iterations || [];
  }
  return [];
}

/**
 * Chọn iteration chứa ngày log.
 * @param {object} opts
 * @param {string} opts.adoProject - tên ADO project (Portal, Lumina, ...)
 * @param {string|Date} [opts.logDate] - ngày log; mặc định hôm nay (local date)
 * @param {string} [opts.configPath]
 */
function resolveIteration({ adoProject, logDate, configPath } = {}) {
  const config = loadSprintConfig(configPath);
  const iterations = getIterationsForProject(config, adoProject);

  let day;
  if (logDate instanceof Date) {
    day = new Date(Date.UTC(logDate.getFullYear(), logDate.getMonth(), logDate.getDate()));
  } else if (logDate) {
    day = parseDateOnly(logDate);
  } else {
    const now = new Date();
    day = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  if (!day) {
    return {
      matched: false,
      logDate: String(logDate),
      adoProject,
      warning: 'Ngày log không parse được — QA phải chọn Iteration thủ công.',
      configPath: config.configPath,
    };
  }

  const logDateStr = formatDateOnly(day);

  for (const it of iterations) {
    const start = parseDateOnly(it.start);
    const end = parseDateOnly(it.end);
    if (start && end && day >= start && day <= end) {
      return {
        matched: true,
        logDate: logDateStr,
        adoProject,
        iterationPath: it.path,
        sprintStart: it.start,
        sprintEnd: it.end,
        configPath: config.configPath,
      };
    }
  }

  const nearest = iterations
    .map((it) => ({ ...it, startD: parseDateOnly(it.start) }))
    .filter((it) => it.startD)
    .sort((a, b) => b.startD - a.startD)
    .find((it) => day >= it.startD);

  if (nearest) {
    return {
      matched: 'fallback',
      logDate: logDateStr,
      adoProject,
      iterationPath: nearest.path,
      sprintStart: nearest.start,
      sprintEnd: nearest.end,
      warning: `Không có sprint chứa ${logDateStr} — dùng sprint gần nhất: ${nearest.path}`,
      configPath: config.configPath,
    };
  }

  return {
    matched: false,
    logDate: logDateStr,
    adoProject,
    warning: `Chưa cấu hình sprint cho ${adoProject} trong ado-sprints.yml — QA chọn Iteration thủ công.`,
    configPath: config.configPath,
  };
}

module.exports = {
  resolveIteration,
  loadSprintConfig,
  parseDateOnly,
  formatDateOnly,
  REPO_ROOT,
  DEFAULT_CONFIG,
};
