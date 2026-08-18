# **QA AUTOMATION FRAMEWORK — WORKFLOW FINAL v1.0**

Dưới đây là bản tôi đề xuất **chốt chính thức** dựa trên toàn bộ những gì chúng ta vừa thống nhất.

---

# **I. SƠ ĐỒ TỔNG THỂ**

┌──────────────────────────────────────────────────────────────────────┐  
│                         PROJECT INTAKE                                │  
│                                                                      │  
│  Project README → Account → Environment → Permission → Test Data    │  
└──────────────────────────────┬───────────────────────────────────────┘  
                               │  
                               ▼  
┌──────────────────────────────────────────────────────────────────────┐  
│                       ENVIRONMENT GATE                               │  
│                                                                      │  
│  Site/API OK → Login OK → Role OK → Data permission OK → CANARY     │  
└──────────────────────────────┬───────────────────────────────────────┘  
                               │  
                    ┌──────────┴──────────┐  
                    │                     │  
                  FAIL                   PASS  
                    │                     │  
                    ▼                     ▼  
                BLOCKED            READ PROJECT KNOWLEDGE  
                Stop batch               │  
                                         ▼  
                              ┌────────────────────────┐  
                              │ README                  │  
                              │ decisions.md            │  
                              │ pending/                │  
                              │ docs/                   │  
                              │ existing TC/automation  │  
                              └───────────┬────────────┘  
                                          │  
                                          ▼  
                              REQUIREMENT ANALYSIS  
                                          │  
                              ┌───────────┴───────────┐  
                              │                       │  
                       Docs đủ rõ              Docs thiếu/mơ hồ  
                              │                       │  
                              │                       ▼  
                              │                QUESTIONS/PENDING  
                              │                       │  
                              │                QA/PO/BA CONFIRM  
                              │                       │  
                              │                       ▼  
                              │                  DECISIONS  
                              │                       │  
                              └───────────┬───────────┘  
                                          ▼  
                              TESTCASE EXIST?  
                               /               \\  
                             NO                 YES  
                             │                   │  
                             ▼                   │  
                     GEN-TC-MANUAL              │  
                             │                   │  
                       Blueprint                │  
                             │                   │  
                        QA REVIEW               │  
                             │                   │  
                           APPROVE               │  
                             │                   │  
                       Generate TC              │  
                             │                   │  
                        AI REVIEW                │  
                             │                   │  
                        QA DECISION              │  
                             │                   │  
                             └─────────┬─────────┘  
                                       ▼  
                              TESTCASE READY  
                                       │  
                         ┌─────────────┴─────────────┐  
                         │                           │  
                   Run manual/agent            Automation needed?  
                         │                           │  
                         │                         YES  
                         │                           │  
                         │                    GEN-TC-AUTO  
                         │                           │  
                         └─────────────┬─────────────┘  
                                       ▼  
                                  RUN-TC  
                                       │  
                         ┌─────────────┼─────────────┐  
                         │             │             │  
                       PASS          FAIL         BLOCKED  
                         │             │             │  
                         │             ▼             │  
                         │       CAPTURE EVIDENCE    │  
                         │             │             │  
                         │       CLEANUP DATA        │  
                         │             │             │  
                         │       VERIFY CLEANUP      │  
                         │             │             │  
                         │             ▼             │  
                         │      FAILURE ANALYSIS     │  
                         │             │             │  
                         │      Classify failure     │  
                         │             │             │  
                         │      Potential bug?       │  
                         │        /          \\       │  
                         │      NO            YES    │  
                         │      │              │     │  
                         │      ▼              ▼     │  
                         │   NOT A BUG       QA REVIEW  
                         │      │              │  
                         │      │         ┌────┴────┐  
                         │      │         │         │  
                         │      │       NO        YES  
                         │      │         │         │  
                         │      │         ▼         ▼  
                         │      │    NOT A BUG   LOG BUG  
                         │      │                   │  
                         │      │                DEV FIX  
                         │      │                   │  
                         │      │             RECHECK CASE  
                         │      │                   │  
                         │      │                PASS?  
                         │      │              /      \\  
                         │      │            NO       YES  
                         │      │            │         │  
                         │      │         Reopen/     │  
                         │      │         Investigate │  
                         │      │                      ▼  
                         │      │                IMPACT ANALYSIS  
                         │      │                      │  
                         │      │                REGRESSION  
                         │      │  
                         └──────┴──────────────┬───────┘  
                                               ▼  
                                        BATCH REPORT  
                                               │  
                                               ▼  
                                      KNOWLEDGE UPDATE  
                                               │  
                         ┌─────────────────────┼───────────────────┐  
                         │                     │                   │  
                      README              decisions            TC/Auto  
                         │                     │                   │  
                         └─────────────────────┴───────────────────┘  
                                               │  
                                               ▼  
                                         NEXT CYCLE

# **II. TEST DATA FLOW**

Test data được chia thành **2 loại hoàn toàn khác nhau**:

                   TEST DATA  
                      │  
            ┌─────────┴─────────┐  
            │                   │  
            ▼                   ▼  
     SHARED STATIC DATA    GENERATED DATA  
            │                   │  
            ▼                   ▼  
    shared/test-data/       Create data  
            │                   │  
            │                 Test  
            │                   │  
            │              Evidence  
            │                   │  
            │                Cleanup  
            │                   │  
            │             Verify cleanup  
            │  
            ▼  
      Dùng chung nhiều  
         project

### **Shared Static Data**

Ví dụ:

shared/test-data/files/

valid/  
invalid/  
boundary/

Dùng cho:

* Upload file.  
* Image.  
* PDF.  
* CSV.  
* Document.  
* File invalid.  
* Boundary file.

Không cần tạo lại ở từng project.

### **Generated Data**

Ví dụ:

* User.  
* Tournament.  
* Club.  
* Transaction.  
* Test record.

→ tạo khi test  
 → dùng  
 → cleanup ngay sau case  
 → verify cleanup.

---

# **III. PROJECT STRUCTURE FINAL**

automation-project/  
│  
├── README.md  
│  
├── projects/  
│   │  
│   ├── PROJECT-A/  
│   │   ├── README.md  
│   │   ├── decisions.md  
│   │   ├── pending/  
│   │   ├── docs/  
│   │   ├── testcases/  
│   │   ├── automation/  
│   │   ├── reports/  
│   │   └── defects/  
│   │  
│   └── PROJECT-B/  
│       └── ...  
│  
├── shared/  
│   ├── test-data/  
│   │   ├── README.md  
│   │   ├── files/  
│   │   │   ├── valid/  
│   │   │   ├── invalid/  
│   │   │   └── boundary/  
│   │   ├── users/  
│   │   └── api/  
│   │  
│   ├── fixtures/  
│   └── utils/  
│  
├── skills/  
│   ├── gen-tc-manual/  
│   ├── gen-tc-auto/  
│   ├── run-tc/  
│   ├── analyze-failure/  
│   ├── log-bug/  
│   ├── verify-bug/  
│   └── update-knowledge/  
│  
├── .env  
├── account.md  
├── playwright.config.ts  
└── package.json

> Không bắt buộc mọi project phải có đủ folder. Chỉ tạo khi project thực sự cần.

---

# **IV. QA RULES — BỘ LUẬT CHÍNH THỨC**

## **A. Requirement & Knowledge**

### **RULE 01 — No Assumption**

Không đủ thông tin → **không đoán**.

Missing / Ambiguous  
       ↓  
QUESTION  
       ↓  
BLOCKED nếu ảnh hưởng test  
---

### **RULE 02 — Decision phải được lưu**

Business rule đã được QA/PO/BA xác nhận nhưng docs chưa đầy đủ:

QUESTION  
  ↓  
CONFIRM  
  ↓  
decisions.md

AI phải đọc `decisions.md` khi làm các lần sau.

---

### **RULE 03 — Project Context First**

Khi làm project, AI phải đọc:

README  
→ decisions  
→ pending  
→ docs  
→ existing TC  
→ existing automation

Không được tự hiểu project từ đầu nếu context đã tồn tại.

---

# **B. Testcase**

### **RULE 04 — Blueprint trước, Testcase sau**

Nếu project chưa có TC:

Requirement  
→ Blueprint  
→ QA Review  
→ Generate TC

AI không được tự generate hàng loạt testcase trước khi scope được review.

---

### **RULE 05 — AI Review không tự sửa**

Reviewer:

> **Chỉ tìm lỗi và đề xuất.**

QA quyết định sửa gì.

Sau đó AI mới update.

---

### **RULE 06 — Incremental Update**

Requirement thay đổi:

Change  
→ Impact Analysis  
→ QA Review  
→ Update affected parts

**Không regenerate toàn bộ testcase/automation nếu không cần.**

---

# **C. Execution**

### **RULE 07 — Environment Gate**

Không qua environment/canary:

> **Không chạy batch chính.**

---

### **RULE 08 — PASS phải có Evidence**

Không có evidence phù hợp:

> **Không được PASS.**

Evidence có thể là:

* Screenshot.  
* DOM.  
* Network.  
* API response.  
* Console.  
* Trace.  
* Video.  
* Performance metrics.

---

### **RULE 09 — FAIL ≠ BUG**

Automation FAIL chỉ là:

> **Potential Failure**

Không được tự động coi là bug.

AI phải phân loại:

Application Bug  
Testcase Issue  
Automation Issue  
Data Issue  
Environment Issue  
Flaky  
Requirement Unclear  
Unknown  
---

### **RULE 10 — QA là Bug Gate**

Chỉ QA mới xác nhận:

FAIL  
↓  
Potential Bug  
↓  
QA Confirm  
↓  
Log Bug

AI không được tự ý tạo bug ticket.

---

# **D. Test Data**

### **RULE 11 — Cleanup tuyệt đối**

Test data được tạo/modify trong case:

> **phải cleanup ngay sau từng case.**

Không để cuối batch.

Áp dụng cả:

PASS  
FAIL  
BLOCKED

nếu case đã tạo/modify data.

---

### **RULE 12 — Cleanup phải Verify**

Không chỉ:

delete()

mà phải:

delete()  
↓  
verify deleted

Nếu cleanup fail:

> `CLEANUP_FAILED` \+ cảnh báo môi trường.

---

### **RULE 13 — Shared Data không duplicate**

Data có thể dùng cho nhiều project:

shared/test-data/

Không tạo bản copy trong từng project.

---

### **RULE 14 — Shared Static ≠ Generated Data**

**Static shared data:**

shared/test-data/

→ không cleanup.

**Generated data:**

Create → Test → Cleanup → Verify

→ bắt buộc cleanup.

---

# **E. Bug & Regression**

### **RULE 15 — Recheck đúng case trước**

Dev fix:

Original failed TC  
→ Recheck  
→ QA Verify  
---

### **RULE 16 — Recheck ≠ Regression**

Sau khi recheck PASS:

Impact Analysis  
→ Related cases  
→ Regression

AI đề xuất scope.

QA quyết định scope.

---

### **RULE 17 — Not A Bug phải được ghi nhận**

Nếu QA xác định:

> NOT A BUG

thì ghi lại lý do.

Không chỉ bỏ qua.

Mục đích để AI có thể học lại decision/pattern này trong tương lai.

---

# **F. Repository**

### **RULE 18 — Shared QA Configuration**

Trong private Git, có thể commit:

.env  
account.md  
selectors  
config  
shared test data

nếu đây là **QA/test configuration và test credentials được phê duyệt**.

---

### **RULE 19 — Không commit Production/Personal/Customer Secret**

Tuyệt đối không đưa vào repo:

* Production password.  
* Personal account.  
* Customer credential.  
* Production API key.  
* Production database password.  
* Secret không được phép chia sẻ.

Private Git **không đồng nghĩa với secret vault**.

---

# **G. Traceability**

### **RULE 20 — Có thể truy ngược**

Khi cần phải truy được:

Requirement  
   ↓  
Decision  
   ↓  
Testcase  
   ↓  
Automation  
   ↓  
Execution  
   ↓  
Bug

Không nhất thiết mọi artifact phải link thủ công 100%, nhưng ID/relationship phải đủ để điều tra.

---

# **V. 3 HUMAN GATES BẮT BUỘC**

Đây là phần tôi muốn bạn nhớ nhất:

            AI  
             │  
     ┌───────┼────────┐  
     │       │        │  
     ▼       ▼        ▼  
BUSINESS   TESTCASE   BUG  
  GATE       GATE     GATE  
     │       │        │  
     ▼       ▼        ▼  
   QA/PO     QA       QA  
  Confirm   Review   Confirm

### **Gate 1 — Business Gate**

AI không hiểu → hỏi → người xác nhận → `decisions.md`.

### **Gate 2 — Testcase Gate**

AI generate → QA review → approve → AI update.

### **Gate 3 — Bug Gate**

Test FAIL → AI phân tích → QA xác nhận → mới `log-bug`.

---

# **VI. 1 CÂU DUY NHẤT ĐỂ NHỚ TOÀN BỘ**

> **Context → Environment Gate → Requirement/Decision → Generate/Review TC → Run → Evidence → Cleanup → Analyze Failure → QA Confirm Bug → Log → Recheck → Regression → Update Knowledge.**

Và **4 nguyên tắc xương sống**:

> **Không đoán — Có bằng chứng — Cleanup sau từng case — AI không tự quyết định thay QA.**

## **`shared/test-data/`**

Cấu trúc:

automation-project/  
│  
├── README.md  
│  
├── projects/  
│   ├── LOGIN/  
│   ├── TOURNAMENT/  
│   └── CLUB/  
│  
├── shared/  
│   ├── test-data/  
│   │   ├── files/  
│   │   │   ├── valid/  
│   │   │   │   ├── image-small.jpg  
│   │   │   │   ├── image-large.jpg  
│   │   │   │   └── valid-document.pdf  
│   │   │   │  
│   │   │   ├── invalid/  
│   │   │   │   ├── unsupported.exe  
│   │   │   │   ├── corrupted.pdf  
│   │   │   │   └── invalid-image.txt  
│   │   │   │  
│   │   │   └── boundary/  
│   │   │       ├── file-10mb.bin  
│   │   │       └── file-10mb-plus.bin  
│   │   │  
│   │   ├── users/  
│   │   ├── api/  
│   │   └── README.md  
│   │  
│   ├── fixtures/  
│   └── utils/  
│  
└── skills/

Sau mỗi batch:

### **`BATCH-REPORT.md`**

Gồm:

* Tổng số case.  
* PASS.  
* FAIL.  
* BLOCKED.  
* Cleanup failure.  
* Bug confirmed.  
* Not-a-bug.  
* Pattern lỗi.

Không duplicate lỗi giống nhau.

### **`README.md`**

Ghi:

* Tên project  
* Environment / BASE\_URL  
* Các role/account  
* Phạm vi test  
* Các màn hình/module  
* Business flow chính  
* Source docs nằm ở đâu  
* Testcase nằm ở đâu  
* Automation nằm ở đâu  
* Skill nào được sử dụng  
* Project đang ở phase nào  
* Các rule đặc biệt của project

### **`decisions.md`**

Chứa **nghiệp vụ đã được QA/PO/BA xác nhận** nhưng có thể chưa được ghi đầy đủ trong source docs.

### **`pending/`**

Chứa các vấn đề **chưa được xác nhận**.

> `pending` \= chưa biết/chưa chốt  
>  `decisions` \= đã biết/đã chốt

