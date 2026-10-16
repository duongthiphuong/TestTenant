// Bộ đọc thuần JavaScript dùng chung giữa k6 và self-test Node.
export function parseJSON(text) {
  try { return JSON.parse(text); } catch (_) { return null; }
}
export function objectId(b) {
  const d = b && b.data;
  return d && !Array.isArray(d) && d.id || b && b.id || null;
}
export function listData(b, kind) {
  if (!b || b.code !== 0) throw new Error('INVALID_LIST_ENVELOPE');
  if (kind === 'datasets' || kind === 'sessions') {
    if (!Array.isArray(b.data)) throw new Error('INVALID_LIST_SHAPE');
    return b.data;
  }
  if (kind === 'chats') {
    if (b.data && Array.isArray(b.data.chats)) return b.data.chats;
    if (Array.isArray(b.data)) return b.data; // hai dạng đã xuất hiện trong automation cũ
  }
  if (kind === 'documents' && b.data && Array.isArray(b.data.docs)) return b.data.docs;
  throw new Error('INVALID_LIST_SHAPE');
}
export function documentState(d) {
  const value = String(d && d.run);
  if (value === 'DONE' || value === '3') return 'ready';
  if (value === 'FAIL' || value === '4') return 'error';
  return 'pending';
}
export function visibleAnswer(text) {
  return String(text || '').replace(/<(think|redacted_thinking)>[\s\S]*?<\/\1>/gi, '')
    .replace(/<think>[\s\S]*$/i, '')
    .split(/\n\s*#{1,3}\s*Gợi ý câu hỏi tiếp theo/i)[0].trim();
}
export function answerIsPlaceholder(text) {
  const s = visibleAnswer(text);
  return !s || /^(?:đang tìm kiếm|đang tải|loading|\.{3}|…)[.!…\s]*$/i.test(s) ||
    /^xin chào[!\s.,]/i.test(s) ||
    /đã có lỗi khi sinh câu trả lời|vui lòng thử lại|\*\*ERROR\*\*|^\s*ERROR\s*:/i.test(s);
}
export function decodeCompletion(text, expectedSessionId) {
  const fail = reason => ({code:-1, reason, data:null});
  if (typeof text !== 'string' || !text.trim()) return fail('EMPTY_STREAM');
  // SSE phải kết thúc trọn event; không coi socket đóng sớm là hoàn tất.
  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (!normalized.endsWith('\n\n')) return fail('TRUNCATED_SSE');
  let answer = '', terminal = false, final = false, events = 0, references = null;
  let responseId = null;
  for (const frame of normalized.split('\n\n')) {
    const lines = frame.split('\n');
    const data = lines.filter(l => l.startsWith('data:')).map(l => l.slice(5).replace(/^ /,'')).join('\n');
    if (!data) continue; // comments/heartbeats
    if (terminal) return fail('DATA_AFTER_TERMINAL');
    const b = parseJSON(data);
    if (!b || typeof b.code !== 'number') return fail('INVALID_SSE_ENVELOPE');
    if (b.code !== 0) return fail('SSE_APPLICATION_ERROR');
    events++;
    if (b.data === true) { terminal = true; continue; }
    if (b.data === false) return fail('SSE_FALSE_TERMINAL');
    const d = b.data;
    if (!d || typeof d !== 'object' || Array.isArray(d)) return fail('INVALID_SSE_DATA');
    for (const key of ['session_id','conversation_id']) {
      if (d[key] && String(d[key]) !== String(expectedSessionId)) return fail('SESSION_MISMATCH');
    }
    if (d.id) responseId = d.id;
    if (d.reference) references = d.reference;
    // Cùng thuật toán với logic-hooks của frontend: final thay thế, prefix là cumulative.
    if (d.final && typeof d.answer === 'string' && d.answer.length) answer = d.answer;
    else if (typeof d.answer === 'string') answer = answer && d.answer.startsWith(answer) ? d.answer : answer + d.answer;
    if (d.start_to_think === true) answer += '<think>';
    if (d.end_to_think === true) answer += '</think>';
    if (d.final === true) final = true;
  }
  if (!events || !(terminal || final)) return fail('MISSING_TERMINAL');
  if (answerIsPlaceholder(answer)) return fail('PLACEHOLDER_OR_ERROR');
  return {code:0,data:{answer:visibleAnswer(answer),events,terminal,final,responseId,reference:references}};
}
export function chatPayload(name, datasetId, payload) {
  if (!payload || !payload.prompt_config || typeof payload.prompt_config !== 'object') {
    throw new Error('MISSING_EFFECTIVE_CHAT_DEFAULTS');
  }
  const out = {name,dataset_ids:[datasetId],prompt_config:payload.prompt_config,
    llm_setting:{temperature:.4,top_p:.9,frequency_penalty:.3,presence_penalty:.2,max_tokens:32768,
      parameter:'Balance',...(payload.llm_setting || {})}};
  // Các field frontend jt thực sự gửi; không tự chọn model hoặc đổi cấu hình hệ thống.
  for (const k of ['similarity_threshold','vector_similarity_weight','top_n','top_k','rerank_id','meta_data_filter']) {
    if (payload[k] !== undefined) out[k] = payload[k];
  }
  return out;
}
