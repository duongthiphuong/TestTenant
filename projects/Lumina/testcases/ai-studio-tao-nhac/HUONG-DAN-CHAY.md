# Cách chạy bộ AIS-MUS (Tạo nhạc)

## Review
Jordan 2026-12-09 đã duyệt và áp **tất cả #1–#18**.

## Lệnh

```bash
# Chỉ UI/API — không đốt giây (mặc định)
node projects/Lumina/automation/run-ais-mus.js

# Cho phép N lần Gửi gen
set AIS_MUS_GEN_BUDGET=3
node projects/Lumina/automation/run-ais-mus.js

# Lane security
set AIS_MUS_SECURITY=1
node projects/Lumina/automation/run-ais-mus.js

# Chỉ vài ID
set AIS_MUS_ONLY=AIS-MUS-FUNC-001,AIS-MUS-QUOTA-001
node projects/Lumina/automation/run-ais-mus.js
```

## Thứ tự chấm
1. AI (sheet AUTO+HYBRID kỹ thuật)  
2. Người chấm HYBRID / golden trên UAT (`QA-AUTOTEST … <RUN_ID>`)  
3. Dọn sau HUMAN (trừ `SKIP_CLEANUP`)
