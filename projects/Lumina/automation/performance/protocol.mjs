/**
 * Lumina Protocol Parser cho k6 Load Testing
 */

export function parseJSON(body) {
  if (!body) return { code: -1, reason: 'EMPTY_BODY' };
  try {
    return typeof body === 'object' ? body : JSON.parse(body);
  } catch (e) {
    return { code: -1, reason: 'INVALID_JSON', raw: String(body).slice(0, 100) };
  }
}

export function objectId(b) {
  if (!b) return null;
  if (b.data && typeof b.data === 'object') {
    if (Array.isArray(b.data)) return b.data[0]?.id || null;
    return b.data.id || b.data.dataset_id || null;
  }
  return b.id || null;
}

export function listData(b, kind) {
  if (!b) return [];
  if (Array.isArray(b.data)) return b.data;
  if (b.data && typeof b.data === 'object') {
    if (Array.isArray(b.data.docs)) return b.data.docs;
    if (Array.isArray(b.data.chats)) return b.data.chats;
    if (Array.isArray(b.data.datasets)) return b.data.datasets;
    if (Array.isArray(b.data.documents)) return b.data.documents;
  }
  if (Array.isArray(b.docs)) return b.docs;
  if (Array.isArray(b.documents)) return b.documents;
  return [];
}

export function documentState(d) {
  if (!d) return 'unknown';
  const run = String(d.run || '').toUpperCase();
  const progress = Number(d.progress || 0);

  if (run === 'DONE' || progress >= 1) return 'ready';
  if (run === 'FAIL' || run === 'ERROR') return 'error';
  return 'processing';
}
