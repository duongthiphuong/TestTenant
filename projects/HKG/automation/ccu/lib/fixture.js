'use strict';
const fs = require('fs');
const path = require('path');
const { makeClient } = require('./api');

const isoNoZ = (d) => new Date(d).toISOString().slice(0, 19);

async function resolveCatalog(client, prefix) {
  const rooms = await client.api('GET', '/odata/MeetingRooms?$top=200');
  let roomList = (rooms.json && rooms.json.value) || [];
  let room = roomList.find((r) => /QA-AUTOTEST-CCU/i.test(r.meetingRoomName || r.MeetingRoomName || '')) || roomList[0];

  if (!room) {
    const created = await client.api('POST', '/odata/MeetingRooms', {
      meetingRoomName: `${prefix} Phòng A`,
      meetingRoomCode: `CCU-A-${Date.now().toString(36).slice(-4)}`,
      description: 'CCU fixture',
      status: 1,
      newMeetingRoomFiles: [],
    });
    room = created.json;
  }

  const roomsB = await client.api('GET', '/odata/MeetingRooms?$top=200');
  roomList = (roomsB.json && roomsB.json.value) || roomList;
  let roomB =
    roomList.find((r) => (r.id || r.Id) !== (room.id || room.Id)) ||
    null;
  if (!roomB) {
    const createdB = await client.api('POST', '/odata/MeetingRooms', {
      meetingRoomName: `${prefix} Phòng B`,
      meetingRoomCode: `CCU-B-${Date.now().toString(36).slice(-4)}`,
      description: 'CCU fixture B',
      status: 1,
      newMeetingRoomFiles: [],
    });
    roomB = createdB.json || room;
  }

  const types = await client.api('GET', '/odata/MeetingTypes?$top=200');
  let typeList = (types.json && types.json.value) || [];
  let type = typeList[0];
  if (!type) {
    const createdT = await client.api('POST', '/odata/MeetingTypes', {
      name: `${prefix} Loại`,
      description: 'CCU',
      status: 1,
    });
    type = createdT.json;
  }

  return {
    roomId: room.id || room.Id,
    roomName: room.meetingRoomName || room.MeetingRoomName,
    roomBId: (roomB && (roomB.id || roomB.Id)) || (room.id || room.Id),
    roomBName: (roomB && (roomB.meetingRoomName || roomB.MeetingRoomName)) || 'Phòng B',
    typeId: type.id || type.Id,
  };
}

async function ensureOu(client, prefix) {
  const ous = await client.api('GET', '/api/identity/organization-units/all');
  const items = (ous.json && ous.json.items) || [];
  let ou = items.find((o) => o.displayName === `${prefix} Đơn vị`) || items[0];
  if (!ou && items.length === 0) {
    const created = await client.api('POST', '/api/identity/organization-units', {
      displayName: `${prefix} Đơn vị`,
      parentId: null,
      extraProperties: { DisplayOrder: 1 },
    });
    if (created.status >= 300) throw new Error('Tạo OU thất bại HTTP ' + created.status);
    const again = await client.api('GET', '/api/identity/organization-units/all');
    ou = ((again.json && again.json.items) || []).find((o) => o.displayName === `${prefix} Đơn vị`);
  }
  if (!ou) throw new Error('Không có organization unit để gắn user CCU');
  return ou;
}

async function createPublishedMeeting(client, { title, typeId, locationId, from, to, attendees, chairId }) {
  const att = attendees.map((a, i) => ({
    ParticipantType: a.id === chairId ? 4 : i === 1 ? 5 : 1,
    ParticipantId: a.id,
  }));
  // đảm bảo có đúng 1 chủ trì
  const hasChair = att.some((x) => x.ParticipantType === 4);
  if (!hasChair && chairId) att.unshift({ ParticipantType: 4, ParticipantId: chairId });

  const body = {
    MeetingInformation: {
      Title: title,
      TypeId: typeId,
      From: isoNoZ(from),
      To: isoNoZ(to),
      LocationId: locationId,
      Status: 0,
      RemindTime: 15,
      PrepareDocumentStatus: 1,
      NotificationSetting: {
        EnableSendEmail: false,
        EnableSendSMS: false,
        EnableAutoComposeContent: false,
        EnableSendToAll: false,
      },
    },
    NewMeetingContents: [
      {
        MeetingContentInformation: {
          Title: 'QA-AUTOTEST-CCU Nội dung',
          From: isoNoZ(from),
          To: isoNoZ(new Date(from.getTime() + 30 * 60e3)),
          ProgramContent: '<p>CCU</p>',
          IsSendNotification: false,
          Order: 0,
          Status: 0,
        },
        NewMeetingAttendees: att.map((x) => ({ ...x })),
        Order: 0,
      },
    ],
    NewMeetingAttendees: att,
    UpdateType: 0,
  };

  // Pool lớn (200–300 attendee) dễ vượt 60s mặc định → timeout riêng
  const c = await client.api('POST', '/api/meeting-config/create-and-approve-publish', body, { timeoutMs: 300000 });
  const q = encodeURIComponent(`contains(Title,'${title.replace(/'/g, "''")}')`);
  const found = await client.api('GET', `/odata/Meetings?$filter=${q}&$select=Id,Status,Title`, undefined, { timeoutMs: 120000 });
  const v = (found.json && found.json.value && found.json.value[0]) || null;
  const id = (v && (v.Id || v.id)) || (c.json && (c.json.meetingId || c.json.id));
  if (!id) {
    throw new Error(`seed meeting fail HTTP ${c.status} ${JSON.stringify(c.json || c.text).slice(0, 200)}`);
  }
  return { id, title, createStatus: c.status, status: v && (v.Status || v.status) };
}

async function startMeeting(client, meetingId) {
  const r = await client.api('POST', `/odata/Meetings/${meetingId}/StartMeeting`, {}, { timeoutMs: 120000 });
  return r;
}

async function rollCallAll(client, meetingId, userIds) {
  return client.api(
    'POST',
    `/api/meeting/${meetingId}/participant-roll-call`,
    {
      meetingId,
      attendees: userIds.map((id) => ({ participantId: id, status: 2, comment: 'CCU' })),
    },
    { timeoutMs: 300000 }
  );
}

async function attachMinimalDoc(client, page, meetingId, prefix, authorId) {
  const crypto = require('crypto');
  const tmp = path.join(require('os').tmpdir(), `${prefix}-doc.txt`);
  fs.writeFileSync(tmp, `CCU fixture document ${new Date().toISOString()}\n`, 'utf8');
  if (!page || !page.request) return { ok: false, reason: 'no page.request for multipart upload' };

  const response = await page.request.post(client.origin + '/api/FileTopics/uploadAttachmentBlob', {
    headers: { Authorization: client.bearer },
    multipart: {
      file: {
        name: `${prefix}-doc.txt`,
        mimeType: 'text/plain',
        buffer: fs.readFileSync(tmp),
      },
    },
    timeout: 60000,
  });
  const uploadJson = await response.json().catch(() => null);
  const a = Array.isArray(uploadJson) ? uploadJson[0] : uploadJson;
  if (!response.ok() || !a || !(a.url || a.path || a.filePath)) {
    return { ok: false, status: response.status(), response: uploadJson };
  }

  const file = {
    id: a.id || a.clientId || a.documentId || crypto.randomUUID(),
    displayName: `${prefix}-doc.txt`,
    url: a.url || a.path || a.filePath,
    blobContext: a.blobContext || a.blob || 'MeetingsManagement',
    fileSize: a.size || fs.statSync(tmp).size || 1,
    fileExtension: '.txt',
    isPublic: true,
    status: '1',
    order: 0,
    authorId: authorId || undefined,
    authorName: 'CCU',
  };

  // product-qc: meeting-topic-multiple 404 → gắn qua PUT meeting-config
  const fresh = await client.api('GET', `/api/meeting-config/${meetingId}`);
  if (!fresh.ok || !fresh.json) return { ok: false, status: fresh.status, reason: 'read meeting-config' };
  const put = await client.api('PUT', `/api/meeting-config/${meetingId}`, {
    meetingId,
    meetingInformation: fresh.json.meetingInformation,
    updateType: 0,
    newMeetingAttendees: [],
    updateMeetingAttendees: [],
    deleteMeetingAttendees: [],
    newMeetingContents: [],
    updateMeetingContents: [],
    deleteMeetingContents: [],
    documentTopics: [
      {
        name: `${prefix} Chủ đề TL`,
        description: 'CCU',
        order: 0,
        autoApprove: true,
        enableSync: true,
        files: [file],
        groupFiles: [],
        newAttendees: [],
      },
    ],
  });

  const topics = await client.api('GET', `/api/meeting-information/${meetingId}/get-document-topics`);
  const topicOk = topics.ok;
  return {
    ok: put.ok && topicOk,
    status: put.status,
    topicsStatus: topics.status,
    fileUrl: file.url,
    fileId: file.id,
    displayName: file.displayName,
  };
}

async function createAndRunSurvey(client, meetingId, title, participants, chair) {
  const crypto = require('crypto');
  const qid = crypto.randomUUID();
  const answers = ['Đồng ý', 'Không đồng ý'].map((content, k) => ({
    id: crypto.randomUUID(),
    questionId: qid,
    content,
    sortOrder: k,
  }));
  const voting = {
    title,
    content: title,
    status: true,
    creatorId: chair.id,
    creatorName: chair.name || 'quantri',
    questions: [
      {
        id: qid,
        content: 'Bạn có đồng ý?',
        type: 'SingleChoice',
        sortOrder: 0,
        answers,
      },
    ],
  };
  const created = await client.api('POST', '/api/survey', {
    content: title,
    voting,
    status: 'Active',
    isUseable: true,
    isSyncParticipant: false,
    isStatisticReview: true,
    isDateType: false,
    participants: participants.map((u) => ({
      id: crypto.randomUUID(),
      pId: u.id,
      type: 'User',
      displayName: u.displayName || u.userName || u.id,
      isOriginal: true,
      isSynced: false,
      isSyncedAddingObject: false,
    })),
    supervisors: [
      {
        id: crypto.randomUUID(),
        userId: chair.id,
        displayName: chair.name || 'quantri',
        isSynced: false,
        isSyncedAddingObject: false,
      },
    ],
    linkItemName: title,
  });
  const surveyId = created.json && (created.json.id || created.json.surveyId);
  if (!surveyId) return { ok: false, create: created };

  const fresh = await client.api('GET', `/api/meeting-config/${meetingId}`);
  await client.api('PUT', `/api/meeting-config/${meetingId}`, {
    meetingId,
    meetingInformation: fresh.json && fresh.json.meetingInformation,
    surveyIds: [surveyId],
    updateType: 0,
    newMeetingAttendees: [],
    updateMeetingAttendees: [],
    deleteMeetingAttendees: [],
    newMeetingContents: [],
    updateMeetingContents: [],
    deleteMeetingContents: [],
  });
  await client.api('PUT', `/api/survey/run/${surveyId}`, {});

  const detail = await client.api('GET', `/api/app/survey/${surveyId}`);
  let votingObj = detail.json && detail.json.voting;
  if (!votingObj && detail.json && detail.json.votingId) {
    votingObj = (await client.api('GET', `/api/app/voting/${detail.json.votingId}/with-questions`)).json;
  }
  const q0 = votingObj && votingObj.questions && votingObj.questions[0];
  const sorted = ((q0 && q0.answers) || []).slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  const answer = sorted[0];
  return {
    ok: !!(surveyId && answer && answer.id),
    surveyId,
    answerId: answer && answer.id,
    detailStatus: detail.status,
  };
}

async function safeDeleteMeeting(client, meetingId) {
  // thử kết thúc / hủy trước khi xóa (tránh 403 trên phiên đang chạy)
  await client.api('POST', `/odata/Meetings/${meetingId}/EndMeeting`, {}).catch(() => null);
  await client.api('PUT', `/api/meeting-config/${meetingId}/cancel-request-publish`, {}).catch(() => null);
  const d = await client.api('POST', '/api/meeting-config/deletes', [meetingId]);
  const again = await client.api('GET', `/api/meeting-config/${meetingId}`);
  return {
    deleteStatus: d.status,
    verifiedGone: !again.ok || again.status === 404 || !(again.json && (again.json.id || again.json.meetingInformation)),
  };
}

async function deleteMeetingsByPrefix(client, prefix) {
  const found = await client.api(
    'GET',
    `/odata/Meetings?$filter=contains(Title,'${prefix.replace(/'/g, "''")}')&$top=50&$select=Id,Title`
  );
  const rows = (found.json && found.json.value) || [];
  const ids = rows.map((r) => r.Id || r.id).filter(Boolean);
  if (!ids.length) return { deleted: 0, left: 0, ids: [] };
  const d = await client.api('POST', '/api/meeting-config/deletes', ids);
  const again = await client.api(
    'GET',
    `/odata/Meetings?$filter=contains(Title,'${prefix.replace(/'/g, "''")}')&$top=50&$select=Id`
  );
  const left = ((again.json && again.json.value) || []).length;
  return { deleteStatus: d.status, deleted: ids.length, left, ids };
}

function adminClientFromSession(session) {
  return makeClient(session);
}

module.exports = {
  isoNoZ,
  resolveCatalog,
  ensureOu,
  createPublishedMeeting,
  startMeeting,
  rollCallAll,
  attachMinimalDoc,
  createAndRunSurvey,
  safeDeleteMeeting,
  deleteMeetingsByPrefix,
  adminClientFromSession,
};
