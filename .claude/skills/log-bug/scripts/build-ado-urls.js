'use strict';

/**
 * URL ADO — link chính trỏ Sprint Taskboard (không dùng /_workitems/edit làm link chính).
 *
 * Ví dụ:
 *   https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2033-2026%20form%2010-8%20to%2014-8?workitem=7842
 */

function iterationNameFromPath(iterationPath) {
  if (!iterationPath) return null;
  const parts = String(iterationPath).split(/\\|\//).filter(Boolean);
  if (parts.length <= 1) return parts[0] || null;
  return parts.slice(1).join('\\');
}

/**
 * @param {object} opts
 * @param {string} opts.org
 * @param {string} opts.adoProject
 * @param {string} [opts.adoTeam] - mặc định `{adoProject} Team`
 * @param {string} [opts.iterationPath] - vd `Portal\Sprint 33-2026 form 10-8 to 14-8`
 * @param {number|string} [opts.workItemId]
 */
function buildAdoUrls({ org, adoProject, adoTeam, iterationPath, workItemId }) {
  const team = adoTeam || `${adoProject} Team`;
  const editUrl = `https://dev.azure.com/${org}/${encodeURIComponent(adoProject)}/_workitems/edit/${workItemId}`;

  const iterName = iterationNameFromPath(iterationPath);
  if (!iterName) {
    return { editUrl, taskboardUrl: editUrl, workItemUrl: editUrl };
  }

  const taskboardBase = `https://dev.azure.com/${org}/${encodeURIComponent(adoProject)}/_sprints/taskboard/${encodeURIComponent(team)}/${encodeURIComponent(iterName)}`;
  const taskboardUrl = workItemId != null
    ? `${taskboardBase}?workitem=${workItemId}`
    : taskboardBase;

  return {
    editUrl,
    taskboardUrl,
    workItemUrl: taskboardUrl,
  };
}

module.exports = { buildAdoUrls, iterationNameFromPath };
