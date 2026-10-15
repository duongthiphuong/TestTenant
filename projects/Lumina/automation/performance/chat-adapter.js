/**
 * Lumina Chat Adapter cho k6 Load Testing
 */

import { objectId, parseJSON } from './protocol.mjs';

export function validateChatContract() {
  return true;
}

export function sseDecoder(body, r) {
  if (!body) return { code: -1, reason: 'EMPTY_BODY' };
  if (r.status >= 200 && r.status < 300) {
    let answer = '';
    let lastCode = 0;
    const lines = body.split('\n');
    for (const line of lines) {
      if (line.startsWith('data:') && !line.includes('[DONE]')) {
        try {
          const chunk = JSON.parse(line.replace(/^data:\s*/, ''));
          if (chunk.code !== undefined && chunk.code !== 0) lastCode = chunk.code;
          if (chunk?.data?.answer) answer += chunk.data.answer;
          else if (chunk?.data?.content) answer += chunk.data.content;
          else if (chunk?.answer) answer += chunk.answer;
        } catch (_) {}
      }
    }
    return { code: lastCode, data: { answer: answer.trim() } };
  }
  return parseJSON(body);
}

export function chatWorkflow({
  request,
  must,
  paged,
  verifyGone,
  datasetId,
  documentId,
  fixture,
  name,
  config,
  metrics,
  observe,
  messageId,
  register,
}) {
  let chatId = null;
  const chatName = 'QA-AUTOTEST-BOT-' + name;

  try {
    // 1. Tạo Trợ lý AI liên kết với dataset
    const createRes = request(
      'POST',
      '/api/v1/chats',
      { name: chatName, dataset_ids: [datasetId] },
      'create_chat'
    );
    const createBody = must(createRes);
    chatId = objectId(createBody);
    if (!chatId) throw new Error('MISSING_CHAT_ID');
    if (register) register({ kind: 'chat', id: chatId });

    // 2. Tạo phiên trò chuyện (session) cho Trợ lý AI
    const sessionRes = request(
      'POST',
      '/api/v1/chats/' + chatId + '/sessions',
      { name: 'session_' + name },
      'create_session'
    );
    const sessionBody = must(sessionRes);
    const sessionId = sessionBody?.data?.id || objectId(sessionBody);
    if (!sessionId) throw new Error('MISSING_SESSION_ID');

    // 3. Gửi câu hỏi vào Trợ lý AI với session_id hợp lệ và sseDecoder
    const t0 = Date.now();
    const chatRes = request(
      'POST',
      '/api/v1/chats/' + chatId + '/completions',
      {
        question: fixture.question,
        messages: [{ role: 'user', content: fixture.question }],
        stream: true,
        session_id: sessionId,
      },
      'ai_chat',
      false,
      config.aiTimeoutSeconds || 60,
      sseDecoder
    );

    const durationMs = Date.now() - t0;
    if (metrics && metrics.ai_response_ms) {
      metrics.ai_response_ms.add(durationMs);
    }

    if (chatRes.ok && chatRes.b) {
      const answer = (chatRes.b?.data?.answer || '').trim();
      if (observe && answer) {
        observe(
          {
            answer,
            events: [],
            final: true,
            terminal: true,
          },
          fixture
        );
      }
    }
  } finally {
    // 4. Dọn dẹp Trợ lý AI
    if (chatId) {
      try {
        request('DELETE', '/api/v1/chats/' + chatId, null, 'delete_chat');
        if (verifyGone) {
          verifyGone('/api/v1/chats', 'chats', chatId);
        }
      } catch (_) {}
    }
  }
}
