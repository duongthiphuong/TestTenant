/**
 * Azure DevOps REST API client — searchDuplicates, createBug, uploadAttachment.
 * Requires: AZURE_DEVOPS_ORG, AZURE_DEVOPS_PAT environment variables.
 */

import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ORG = process.env.AZURE_DEVOPS_ORG || 'anthropic-qa';
const PAT = process.env.AZURE_DEVOPS_PAT;

if (!PAT) {
  throw new Error('AZURE_DEVOPS_PAT not set — set via environment or .env');
}

const BASE = `https://dev.azure.com/${ORG}`;
const AUTH = Buffer.from(`:${PAT}`).toString('base64');

const headers = {
  'Authorization': `Basic ${AUTH}`,
  'Content-Type': 'application/json',
};

/**
 * Search for duplicate Bugs by WIQL.
 * @param {string} projectKey — project name
 * @param {string} title — Bug title (partial match)
 * @param {string} testId — Test ID (custom field)
 */
export async function searchDuplicates(args) {
  const { projectKey, title, testId } = args;
  if (!projectKey) throw new Error('projectKey required');

  const conditions = [];
  if (title) conditions.push(`[System.Title] CONTAINS '${title.replace(/'/g, "''")}'`);
  if (testId) conditions.push(`[Custom.TestId] = '${testId}'`);

  const wiql = `
    SELECT [System.Id], [System.Title], [Custom.TestId], [System.State]
    FROM WorkItems
    WHERE [System.TeamProject] = '${projectKey}'
      AND [System.WorkItemType] = 'Bug'
      ${conditions.length > 0 ? 'AND (' + conditions.join(' OR ') + ')' : ''}
  `.trim();

  const url = `${BASE}/${projectKey}/_apis/wit/wiql?api-version=7.1`;
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query: wiql }),
  });

  if (!res.ok) {
    throw new Error(`ADO WIQL error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  return {
    found: data.workItems.length,
    workItems: data.workItems.slice(0, 5).map(w => ({ id: w.id, url: w.url })),
  };
}

/**
 * Create a Bug work item.
 * @param {object} bundle — failure bundle (project, testId, …)
 * @param {object} analysis — manual analysis
 * @param {object} guards — CONFIRMED_BY_QA, CREATE_NEW_BUG, eligibleForAdo
 * @param {string} title — Bug title
 */
export async function createBug(args) {
  const { bundle, analysis, guards, title } = args;

  if (!title) throw new Error('title required');
  if (!bundle.project) throw new Error('bundle.project required');

  const { project: projectKey } = bundle;

  // Construct fields for the work item.
  const fields = {
    'System.Title': title,
    'System.Description': formatDescription(bundle, analysis),
    'System.WorkItemType': 'Bug',
    'System.State': 'New',
  };

  if (bundle.testId) {
    fields['Custom.TestId'] = bundle.testId;
  }

  const url = `${BASE}/${projectKey}/_apis/wit/workitems/$Bug?api-version=7.1`;
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify([
      { op: 'add', path: '/fields/System.Title', value: fields['System.Title'] },
      { op: 'add', path: '/fields/System.Description', value: fields['System.Description'] },
      bundle.testId && { op: 'add', path: '/fields/Custom.TestId', value: bundle.testId },
    ].filter(Boolean)),
  });

  if (!res.ok) {
    throw new Error(`ADO createBug error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  return {
    workItemId: data.id,
    url: data._links.self.href,
    message: 'Bug created',
  };
}

/**
 * Upload a file attachment to ADO.
 * @param {string} filePath — local file path
 */
export async function uploadAttachment(filePath) {
  const content = readFileSync(filePath);
  const fileName = path.basename(filePath);

  // ADO Attachment API (without project key, it's org-level).
  const url = `${BASE}/_apis/wit/attachments?fileName=${encodeURIComponent(fileName)}&api-version=7.1`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${AUTH}`,
      'Content-Type': 'application/octet-stream',
    },
    body: content,
  });

  if (!res.ok) {
    throw new Error(`ADO uploadAttachment error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  return data.url;
}

/**
 * Assert that the createBug call is allowed.
 * Guards: CONFIRMED_BY_QA, CREATE_NEW_BUG, eligibleForAdo.
 */
export function assertCreateAllowed(args) {
  const { CONFIRMED_BY_QA, CREATE_NEW_BUG, eligibleForAdo } = args;

  if (!CONFIRMED_BY_QA) {
    throw new Error('❌ CONFIRMED_BY_QA must be true — QA must review before creating Bug');
  }
  if (!CREATE_NEW_BUG) {
    throw new Error('❌ CREATE_NEW_BUG must be true — QA must approve new Bug creation');
  }
  if (!eligibleForAdo) {
    throw new Error('❌ eligibleForAdo must be true — this failure is not eligible for Bug');
  }
}

function formatDescription(bundle, analysis) {
  const lines = [
    `## Test ID: ${bundle.testId || 'N/A'}`,
    `## Found: ${bundle.foundAt || new Date().toISOString()}`,
    '',
    `### Observation`,
    analysis?.observation || bundle.observation || '(No observation provided)',
    '',
    `### Steps to Reproduce`,
    analysis?.stepsToReproduce || bundle.stepsToReproduce || '1. (Steps not provided)',
    '',
    `### Expected vs Actual`,
    `Expected: ${analysis?.expected || bundle.expected || '(Not specified)'}`,
    `Actual: ${analysis?.actual || bundle.actual || '(Not specified)'}`,
  ];
  return lines.join('\n');
}
