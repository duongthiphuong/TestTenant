# Rebuild dữ liệu review MW — mw-rebuild-2026-11-11T09-53-19

- URL: https://lumina-qctechnology.ddns.me
- Tài khoản: lyhuyentrang1202@gmail.com
- Rule: mỗi phiên trò chuyện = 1 case · prefix `QA-XEM-MW` · **không cleanup cuối**

## 1. Dọn cũ
- Đã xóa chat≈10, dataset≈2 · còn sót C=0 D=0

## 2. Bộ dữ liệu
- FULL id=`c335766eddb511f198b0b9789c0e96a0` ingest=
- MISS id=`0ceeacbcddb611f18f249bd010a3e70f` ingest=

## 3. Tạo đúng 1 chat / case
- **MW-PICKER** → `56f327a2ddb611f1a9246d318ef09a77` · [AI] [QA-XEM-MW] MW-PICKER · /mau đủ 14 mẫu?
- **MW-A** → `57c2e1b8ddb611f18f249bd010a3e70f` · [AI] [QA-XEM-MW] MW-A · Không bộ · nút tìm ngoài OFF · điền đủ
- **MW-B** → `57ff0026ddb611f18148c1d02e1455eb` · [AI] [QA-XEM-MW] MW-B · Nút tìm ngoài ON · thiếu field · hỏi điền
- **MW-C** → `58bc0860ddb611f18c47d1b3e6e50462` · [QA-XEM-MW] MW-C · Bộ ĐỦ · hỏi xác nhận + [n]
- **MW-C2** → `58dcf7faddb611f198b0b9789c0e96a0` · [QA-XEM-MW] MW-C2 · Bối cảnh rõ · tôi chủ trì
- **MW-D** → `58fde5f0ddb611f18a186d363fe1aa4c` · [QA-XEM-MW] MW-D · Bộ THIẾU · phải hỏi Chủ trì
- **MW-E** → `591b1f6cddb611f1a9246d318ef09a77` · [QA-XEM-MW] MW-E · Bộ ĐỦ + nút tìm ngoài ON · ưu tiên kho
- **MW-F** → `594b408eddb611f18f249bd010a3e70f` · [AI] [QA-XEM-MW] MW-F · Cùng phiên · thêm trường chỉ L3
- **MW-G** → `59885da2ddb611f18148c1d02e1455eb` · [AI] [QA-XEM-MW] MW-G · Chat mới · /mau + thêm trường
- **MW-H** → `59c3a128ddb611f18c47d1b3e6e50462` · [AI] [QA-XEM-MW] MW-H · Sửa nội dung VB · không đụng mẫu gốc

## 4. Chat thật (1 phiên / case)
| Case | Kết quả |
|---|---|

### MW-PICKER · chạy…
| **MW-PICKER** | OK · phiên `56f327a2ddb611f1a9246d318ef09a77` |

### MW-A · chạy…
| **MW-A** | OK · phiên `57c2e1b8ddb611f18f249bd010a3e70f` |

### MW-B · chạy…
| **MW-B** | OK · phiên `57ff0026ddb611f18148c1d02e1455eb` |

### MW-C · chạy…
| **MW-C** | OK · phiên `58bc0860ddb611f18c47d1b3e6e50462` |

### MW-C2 · chạy…
| **MW-C2** | OK · phiên `58dcf7faddb611f198b0b9789c0e96a0` |

### MW-D · chạy…
| **MW-D** | OK · phiên `58fde5f0ddb611f18a186d363fe1aa4c` |

### MW-E · chạy…
| **MW-E** | OK · phiên `591b1f6cddb611f1a9246d318ef09a77` |

### MW-F · chạy…
| **MW-F** | LỖI: không pick Giấy mời |

### MW-G · chạy…
| **MW-G** | OK · phiên `59885da2ddb611f18148c1d02e1455eb` |

### MW-H · chạy…
| **MW-H** | OK · phiên `59c3a128ddb611f18c47d1b3e6e50462` |

## Cách xem
1. Đăng nhập tài khoản trên.
2. **Trợ lý AI → Xem tất cả** → lọc `QA-XEM-MW` — đúng 10 case.
3. **Phiên gần đây** — mỗi phiên là một case vừa chat.
4. Bộ dữ liệu chỉ còn **DS-FULL** và **DS-MISS**.

> Xem xong bảo agent dọn prefix `QA-XEM-MW`.