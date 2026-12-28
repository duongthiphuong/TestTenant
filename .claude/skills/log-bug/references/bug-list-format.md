# Format BUG-LIST.md

Mirror [`projects/MTTQ/defects/BUG-LIST-phanquyen.md`](../../../../projects/MTTQ/defects/BUG-LIST-phanquyen.md).

Skill log-bug **append hoặc cập nhật** mục khi QA confirm bug và (tùy chọn) sau khi tạo ADO work item.

## Header file

```markdown
# Lỗi còn tồn tại — {Tên dự án}

Môi trường: `{url}` ({env})
Kiểm lần cuối: **{date}** · Nguồn: `{sourcePath}` · ADO: {workItemUrl hoặc "chưa log"}

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây.
```

## Mục lỗi mới

```markdown
### L-{NN} · {title ngắn} — **{CAO|Trung bình|Thấp}**

**Luật:** {ruleRef nếu có}

**Tái hiện:** {steps ngắn}

**Mong đợi:** {expected}

**Thực tế:** {actual}

**Case:** `{testId}` · **Chạy lại:** `{rerunCommand}`

**ADO:** #{workItemId} — {taskboardUrl}

> Link **bắt buộc** dạng `/_sprints/taskboard/{adoTeam}/{iteration}?workitem={id}` — không ghi `/_workitems/edit`.

---
```

## Quy tắc

1. Severity do **QA chọn** tại Manual Review — agent không tự gán CAO/Thấp nếu chưa hỏi. Khi QA bảo log bug và không nêu mức: ghi «chỉnh trên ADO», không hỏi lại trước khi log.
2. Ghi `ADO: #12345` sau Phase 4 thành công.
3. Nếu QA chọn «Sử dụng Bug hiện tại» → cập nhật mục cũ hoặc thêm comment ADO, không tạo mục trùng.
4. Tiếng Việt có dấu — không viết tắt kiểu "nguoi dung".
5. Lỗi responsive: trong **Tái hiện** ghi thiết bị, viewport thực tế, zoom, OS scaling, trình duyệt, hướng màn hình; kèm đường dẫn ảnh chụp đã che PII.
