# Phân loại failure — map AI ↔ run-tc

Skill log-bug dùng **7 loại AI** để đề xuất. Map cứng sang `blockedCause` của `run-tc` và cờ ADO.

| AI classification | blockedCause (run-tc) | eligibleForAdo | Ghi chú |
|---|---|---|---|
| `PRODUCT_BUG` | `null` (FAIL thật) | **Có** — sau QA confirm | Hành vi sản phẩm khác spec |
| `AUTOMATION_ERROR` | `TOOL` | Không | Selector cũ, assertion sai, timeout do script |
| `TEST_DATA_ERROR` | `DATA` | Không | Account/fixture hết hạn, thiếu dữ liệu |
| `ENVIRONMENT_ERROR` | `ENV` | Không | Staging down, deploy lỗi, DB không chạy |
| `NETWORK_ERROR` | `ENV` | Không | DNS, timeout hạ tầng — trừ khi QA xác nhận lỗi app |
| `EXPECTED_BEHAVIOR` | `SPEC` | Không | Test kỳ vọng ngoài requirement |
| `UNKNOWN` | `SPEC` hoặc `null` | Không | Thiếu bằng chứng — QA điều tra thêm |

## evidenceStrength (thay confidence %)

| Mức | Điều kiện |
|---|---|
| `strong` | Có expected + actual + ≥1 artifact (screenshot/trace/network) + URL |
| `partial` | Có expected + actual nhưng thiếu ≥1 artifact hoặc thiếu spec cite |
| `weak` | Chỉ có error message hoặc thiếu expected/actual rõ ràng |

## Heuristic gợi ý (agent — không tự quyết)

- Error chứa `Timeout`, `locator`, `selector`, `expect(` → ưu tiên `AUTOMATION_ERROR`
- `blockedCause: ENV` hoặc `envDegraded: true` → `ENVIRONMENT_ERROR` hoặc `NETWORK_ERROR`
- `blockedCause: DATA | ACCOUNT` → `TEST_DATA_ERROR`
- `blockedCause: TOOL` → `AUTOMATION_ERROR`
- `blockedCause: SPEC` → `EXPECTED_BEHAVIOR` hoặc `UNKNOWN`
- HTTP 5xx / connection refused → `ENVIRONMENT_ERROR` hoặc `NETWORK_ERROR`
- UI/API khác spec có bằng chứng → `PRODUCT_BUG`

FAIL automation: agent **luôn** trình Manual Review — không tạo Bug chỉ vì heuristic.  
QA bảo log bug manual: QA đã xác nhận; log luôn, không tái hiện, không hỏi lại Manual Review.
