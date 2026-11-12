# Rebuild dữ liệu review MW — mw-rebuild-2026-11-12T08-08-53

- URL: https://lumina-qctechnology.ddns.me
- Tài khoản: lyhuyentrang1202@gmail.com
- Rule: mỗi phiên trò chuyện = 1 case · prefix `QA-XEM-MW` · **không cleanup cuối**

## 1. Dọn cũ
- Đã xóa chat≈10, dataset≈2 · còn sót C=0 D=0

## 2. Bộ dữ liệu
- FULL id=`544b0e42de7011f191f1efe0a583515a` ingest=
- MISS id=`9d19d69ede7011f1a7ac317ec2b25fe2` ingest=

## 3. Tạo đúng 1 chat / case
- **MW-PICKER** → `e74cb24ade7011f191f1efe0a583515a` · [AI] [QA-XEM-MW] [Tất cả mẫu] MW-PICKER · /mau đủ 14 mẫu?
- **MW-A** → `e7ac96f6de7011f1b668f7f24a3c43c1` · [AI] [QA-XEM-MW] [Giấy mời] MW-A · Không bộ · nút tìm ngoài OFF · điền đủ
- **MW-B** → `e83edd7cde7011f18012dbff432bea54` · [AI] [QA-XEM-MW] [Giấy mời] MW-B · Nút tìm ngoài ON · thiếu field · hỏi điền
- **MW-C** → `e877b08ede7011f1a7ac317ec2b25fe2` · [QA-XEM-MW] [Giấy mời] MW-C · Bộ ĐỦ · hỏi xác nhận + [n]
- **MW-C2** → `e8bfc40ade7011f19c5cbf5447f8751a` · [QA-XEM-MW] [Giấy mời] MW-C2 · Bối cảnh rõ · tôi chủ trì
- **MW-D** → `e905a57ede7011f19b93a9307f1832f1` · [QA-XEM-MW] [Giấy mời] MW-D · Bộ THIẾU · phải hỏi Chủ trì
- **MW-E** → `e94100cede7011f191f1efe0a583515a` · [QA-XEM-MW] [Giấy mời] MW-E · Bộ ĐỦ + nút tìm ngoài ON · ưu tiên kho
- **MW-F** → `e9c1e7c0de7011f1b668f7f24a3c43c1` · [AI] [QA-XEM-MW] [Giấy mời] MW-F · Edge · bảo sửa mẫu gốc → L1 không đổi
- **MW-G** → `ea4758cede7011f18012dbff432bea54` · [AI] [QA-XEM-MW] [Giấy mời] MW-G · Chat mới · /mau + thêm trường
- **MW-H** → `ea7d7882de7011f1a7ac317ec2b25fe2` · [AI] [QA-XEM-MW] [Giấy mời] MW-H · Edge · bảo lưu vào mẫu gốc → L1 không đổi
- **MW-CV** → `ead009d0de7011f19c5cbf5447f8751a` · [AI] [QA-XEM-MW] [Công văn] MW-CV · Soạn ngắn smoke
- **MW-BC** → `eb523572de7011f19b93a9307f1832f1` · [AI] [QA-XEM-MW] [Báo cáo] MW-BC · Soạn ngắn smoke
- **MW-BB** → `eba731d0de7011f191f1efe0a583515a` · [AI] [QA-XEM-MW] [Biên bản] MW-BB · Soạn ngắn smoke
- **MW-NQ** → `ec1372fade7011f1b668f7f24a3c43c1` · [AI] [QA-XEM-MW] [Nghị quyết] MW-NQ · Soạn ngắn smoke
- **MW-QD** → `ec6c724cde7011f18012dbff432bea54` · [AI] [QA-XEM-MW] [Quyết định] MW-QD · Soạn ngắn smoke
- **MW-CD** → `ecbfdb30de7011f1a7ac317ec2b25fe2` · [AI] [QA-XEM-MW] [Công điện] MW-CD · Soạn ngắn smoke
- **MW-HC** → `ed02d552de7011f19c5cbf5447f8751a` · [AI] [QA-XEM-MW] [Văn bản hành chính chung] MW-HC · Soạn ngắn smoke

## 4. Chat thật (1 phiên / case)
| Case | Kết quả |
|---|---|

### MW-PICKER · chạy…
| **MW-PICKER** | OK · phiên `e74cb24ade7011f191f1efe0a583515a` |

### MW-A · chạy…
| **MW-A** | OK · phiên `e7ac96f6de7011f1b668f7f24a3c43c1` |

### MW-B · chạy…
| **MW-B** | OK · phiên `e83edd7cde7011f18012dbff432bea54` |

### MW-C · chạy…
| **MW-C** | OK · phiên `e877b08ede7011f1a7ac317ec2b25fe2` |

### MW-C2 · chạy…
| **MW-C2** | OK · phiên `e8bfc40ade7011f19c5cbf5447f8751a` |

### MW-D · chạy…
| **MW-D** | OK · phiên `e905a57ede7011f19b93a9307f1832f1` |

### MW-E · chạy…
| **MW-E** | OK · phiên `e94100cede7011f191f1efe0a583515a` |

### MW-F · chạy…
| **MW-F** | OK · phiên `e9c1e7c0de7011f1b668f7f24a3c43c1` |

### MW-G · chạy…
| **MW-G** | OK · phiên `ea4758cede7011f18012dbff432bea54` |

### MW-H · chạy…
| **MW-H** | OK · phiên `ea7d7882de7011f1a7ac317ec2b25fe2` |

### MW-CV · chạy…
| **MW-CV** | LỖI: không pick Công văn |

### MW-BC · chạy…
| **MW-BC** | OK · phiên `eb523572de7011f19b93a9307f1832f1` |

### MW-BB · chạy…
| **MW-BB** | OK · phiên `eba731d0de7011f191f1efe0a583515a` |

### MW-NQ · chạy…
| **MW-NQ** | OK · phiên `ec1372fade7011f1b668f7f24a3c43c1` |

### MW-QD · chạy…
| **MW-QD** | LỖI: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByTestId('auth-submit')
    - locator resolved to <button disabled type="submit" data-inspector-line="496" data-testid="auth-submit" data-inspector-column="20" data-inspector-relative-path="src\\pages\\login-next\\index.tsx" class="portal-sidebar-cta h-14 w-full cursor-pointer rounded-xl text-xl font-semibold disabled:cursor-not-allowed disabled:opacity-70">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    - waiting for element to be visible, enabled and stable
    - element is not stable
  55 × retrying click action
       - waiting 500ms
       - waiting for element to be visible, enabled and stable
       - element is not enabled
  - retrying click action
    - waiting 500ms
 |

### MW-CD · chạy…
| **MW-CD** | LỖI: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByTestId('auth-submit')
    - locator resolved to <button disabled type="submit" data-inspector-line="496" data-testid="auth-submit" data-inspector-column="20" data-inspector-relative-path="src\\pages\\login-next\\index.tsx" class="portal-sidebar-cta h-14 w-full cursor-pointer rounded-xl text-xl font-semibold disabled:cursor-not-allowed disabled:opacity-70">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    2 × waiting for element to be visible, enabled and stable
      - element is not stable
    - retrying click action
      - waiting 500ms
    54 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms
 |

### MW-HC · chạy…
| **MW-HC** | LỖI: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByTestId('auth-submit')
    - locator resolved to <button disabled type="submit" data-inspector-line="496" data-testid="auth-submit" data-inspector-column="20" data-inspector-relative-path="src\\pages\\login-next\\index.tsx" class="portal-sidebar-cta h-14 w-full cursor-pointer rounded-xl text-xl font-semibold disabled:cursor-not-allowed disabled:opacity-70">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    2 × waiting for element to be visible, enabled and stable
      - element is not stable
    - retrying click action
      - waiting 500ms
    54 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms
 |

## Cách xem
1. Đăng nhập tài khoản trên.
2. **Trợ lý AI → Xem tất cả** → lọc `QA-XEM-MW` — 17 phiên (Giấy mời A–H + smoke mẫu khác).
3. Tên phiên có nhãn mẫu: `[Giấy mời]` · `[Công văn]` · `[Báo cáo]` …
4. **Phiên gần đây** — mỗi phiên là một case vừa chat.
5. Bộ dữ liệu chỉ còn **DS-FULL** và **DS-MISS**.

> Xem xong bảo agent dọn prefix `QA-XEM-MW`.

# Retry fail — mw-rebuild-2026-11-12T08-08-53
Ids: MW-CV, MW-QD, MW-CD, MW-HC

### MW-CV · retry…
| **MW-CV** | OK · phiên `ead009d0de7011f19c5cbf5447f8751a` |

### MW-QD · retry…
| **MW-QD** | OK · phiên `ec6c724cde7011f18012dbff432bea54` |

### MW-CD · retry…
| **MW-CD** | OK · phiên `ecbfdb30de7011f1a7ac317ec2b25fe2` |

### MW-HC · retry…
| **MW-HC** | OK · phiên `ed02d552de7011f19c5cbf5447f8751a` |
