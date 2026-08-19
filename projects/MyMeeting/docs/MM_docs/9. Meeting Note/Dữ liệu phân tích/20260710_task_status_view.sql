SET NOCOUNT ON;

WITH Tasks AS (
    SELECT
        s.Id,
        s.PythonTaskId,
        s.PythonFileId,
        s.TenantId,
        s.UserId,
        s.MeetingTitleSnapshot,
        s.OriginalFileName,
        s.FileExtension,
        s.FileSizeBytes,
        s.DispatchError,
        s.RunErrorMessage,
        s.CreationTime,
        s.DispatchedAtUtc,
        s.TerminalAtUtc,
        s.CompletionTotalDurationSeconds,
        s.CompletionAssignmentRate,
        s.BlobKey,
        s.AudioFileEntryId,
        s.DispatchStatus,
        s.RunStatus,
        s.CompletionTaskStatusJson,
        CASE s.RunStatus
            WHEN 0 THEN 'Pending'
            WHEN 1 THEN 'Running'
            WHEN 2 THEN 'Completed'
            WHEN 3 THEN 'Failed'
            WHEN 4 THEN 'Cancelled'
        END AS RunStatusName,
        CASE s.DispatchStatus
            WHEN 0 THEN 'Pending'
            WHEN 1 THEN 'Sent'
            WHEN 2 THEN 'Failed'
            WHEN 3 THEN 'Dispatching'
            WHEN 4 THEN 'Queued'
        END AS DispatchStatusName,
        CASE
            WHEN s.PythonFileId IS NOT NULL AND s.PythonFileId LIKE '%[_]queued' THEN 1
            ELSE 0
        END AS IsWorkerQueued,
        CASE
            WHEN s.RunStatus = 2 THEN 'completed'
            WHEN s.RunStatus = 4 THEN 'cancelled'
            WHEN s.RunStatus = 3 OR s.DispatchStatus = 2 THEN 'failed'
            WHEN s.RunStatus = 1 THEN 'running'
            WHEN s.RunStatus = 0 AND s.DispatchStatus = 1
                 AND (s.PythonFileId IS NULL OR s.PythonFileId NOT LIKE '%[_]queued') THEN 'running'
            WHEN s.CompletionTaskStatusJson LIKE '%"status":"running"%' THEN 'running'
            WHEN s.CompletionTaskStatusJson LIKE '%"status": "running"%' THEN 'running'
            WHEN s.DispatchStatus = 4 THEN 'pending'
            WHEN s.DispatchStatus = 1 AND s.PythonFileId LIKE '%[_]queued' AND s.RunStatus = 0 THEN 'pending'
            WHEN s.RunStatus = 0 AND s.DispatchStatus IN (0, 3) THEN 'pending'
            ELSE 'unknown'
        END AS UiStatus
    FROM SttAudioProcessingSubmissions s
    WHERE s.IsDeleted = 0
)
SELECT
    t.Id,
    t.PythonTaskId,
    t.PythonFileId,
    t.TenantId,
    t.UserId,
    t.MeetingTitleSnapshot,
    t.OriginalFileName,
    t.FileExtension,
    CAST(t.FileSizeBytes / 1024.0 / 1024.0 AS DECIMAL(12, 2)) AS FileSizeMB,
    t.UiStatus,
    t.RunStatusName,
    t.DispatchStatusName,
    t.IsWorkerQueued,
    t.DispatchError,
    t.RunErrorMessage,
    CONVERT(varchar(23), t.CreationTime, 121) AS CreationTime,
    CONVERT(varchar(23), t.DispatchedAtUtc, 121) AS DispatchedAtUtc,
    CONVERT(varchar(23), t.TerminalAtUtc, 121) AS TerminalAtUtc,
    DATEDIFF(SECOND, t.CreationTime, t.TerminalAtUtc) AS EndToEndSeconds,
    DATEDIFF(SECOND, t.DispatchedAtUtc, t.TerminalAtUtc) AS DispatchToTerminalSeconds,
    t.CompletionTotalDurationSeconds AS AudioDurationSeconds,
    t.CompletionAssignmentRate,
    t.BlobKey,
    t.AudioFileEntryId
FROM Tasks t
ORDER BY t.CreationTime DESC;
