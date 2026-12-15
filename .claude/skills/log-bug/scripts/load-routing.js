'use strict';

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');

function loadRouting(configPath) {
  const abs = path.resolve(configPath || path.join(REPO_ROOT, 'cau-hinh-ado', 'bug-routing.yml'));
  const text = fs.readFileSync(abs, 'utf8');
  const orgLine = text.match(/^org:\s*(.+)$/m);
  const orgFromFile = orgLine
    ? orgLine[1].replace(/^["']|["']$/g, '').replace(/^\$\{AZURE_DEVOPS_ORG\}$/, '').trim()
    : null;
  const org = process.env.AZURE_DEVOPS_ORG || (orgFromFile && orgFromFile !== '${AZURE_DEVOPS_ORG}' ? orgFromFile : null);

  const routes = {};
  const routeBlocks = text.split(/\n  (?=[A-Z][a-zA-Z]+:)/);
  for (const block of routeBlocks) {
    const nameMatch = block.match(/^([A-Za-z]+):/);
    if (!nameMatch) continue;
    const name = nameMatch[1];
    if (name === 'org' || name === 'fallback' || name === 'routes') continue;
    const adoProject = (block.match(/adoProject:\s*(\S+)/) || [])[1];
    const adoTeam = (block.match(/adoTeam:\s*(.+)/) || [])[1]?.trim().replace(/^["']|["']$/g, '');
    const workItemType = (block.match(/workItemType:\s*(\S+)/) || [])[1] || 'Bug';
    const areaPath = (block.match(/areaPath:\s*(.+)/) || [])[1]?.trim().replace(/^["']|["']$/g, '');
    const bugListFile = (block.match(/bugListFile:\s*(.+)/) || [])[1]?.trim();
    const repoRoot = (block.match(/repoRoot:\s*(\S+)/) || [])[1];
    const aliases = [...block.matchAll(/-\s+(\S+)/g)].map((m) => m[1]);
    routes[name] = {
      adoProject: adoProject === 'FILL_ME' ? 'FILL_ME' : adoProject,
      adoTeam: adoTeam || null,
      workItemType,
      areaPath: areaPath || null,
      bugListFile: bugListFile || null,
      repoRoot: repoRoot || name,
      aliases,
    };
  }

  const fallback = (text.match(/^fallback:\s*(\S+)/m) || [])[1] || 'PROJECT_UNKNOWN';

  return { org, orgFromFile, routes, fallback, configPath: abs };
}

function resolveRoute(routing, projectKey) {
  if (!projectKey) return { project: routing.fallback, adoProject: null };

  const key = String(projectKey).trim();
  if (routing.routes[key]) {
    return { project: key, ...routing.routes[key] };
  }

  for (const [name, route] of Object.entries(routing.routes)) {
    if (route.aliases?.includes(key.toLowerCase())) {
      return { project: name, ...route };
    }
  }

  return { project: routing.fallback, adoProject: null, bugListFile: null };
}

module.exports = { loadRouting, resolveRoute, REPO_ROOT };
