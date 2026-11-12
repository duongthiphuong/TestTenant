# Rebuild dữ liệu review MW — mw-rebuild-2026-11-11T06-23-07

- URL: https://lumina-qctechnology.ddns.me
- Tài khoản: lyhuyentrang1202@gmail.com
- Rule: mỗi phiên trò chuyện = 1 case · prefix `QA-XEM-MW` · **không cleanup cuối**

## 1. Dọn cũ
- Đã xóa chat≈12, dataset≈8 · còn sót C=0 D=0

## 2. Bộ dữ liệu
- FULL id=`65bd8dfedd9811f18a186d363fe1aa4c` ingest=
- MISS id=`aef20734dd9811f1a9246d318ef09a77` ingest=

## 3. Tạo đúng 1 chat / case
- **MW-PICKER** → `f843f7e4dd9811f18c47d1b3e6e50462` · [AI] [QA-XEM-MW] MW-PICKER · /mau đủ 14 mẫu?
- **MW-A** → `f87894a4dd9811f18a186d363fe1aa4c` · [AI] [QA-XEM-MW] MW-A · Không bộ · nút tìm ngoài OFF · điền đủ
- **MW-B** → `f8beda22dd9811f18f249bd010a3e70f` · [AI] [QA-XEM-MW] MW-B · Nút tìm ngoài ON · thiếu field · hỏi điền
- **MW-C** → `f8dda376dd9811f198b0b9789c0e96a0` · [QA-XEM-MW] MW-C · Bộ ĐỦ · hỏi xác nhận + [n]
- **MW-C2** → `f8fc2aeedd9811f18148c1d02e1455eb` · [QA-XEM-MW] MW-C2 · Bối cảnh rõ · tôi chủ trì
- **MW-D** → `f916a5d6dd9811f18c47d1b3e6e50462` · [QA-XEM-MW] MW-D · Bộ THIẾU · phải hỏi Chủ trì
- **MW-E** → `f930bf70dd9811f18a186d363fe1aa4c` · [QA-XEM-MW] MW-E · Bộ ĐỦ + nút tìm ngoài ON · ưu tiên kho
- **MW-F** → `f96635ecdd9811f18f249bd010a3e70f` · [AI] [QA-XEM-MW] MW-F · Cùng phiên · thêm trường chỉ L3
- **MW-G** → `f99a0e1cdd9811f198b0b9789c0e96a0` · [AI] [QA-XEM-MW] MW-G · Chat mới · /mau + thêm trường
- **MW-H** → `f9d13c8edd9811f18148c1d02e1455eb` · [AI] [QA-XEM-MW] MW-H · Sửa nội dung VB · không đụng mẫu gốc

## 4. Chat thật (1 phiên / case)
| Case | Kết quả |
|---|---|

### MW-PICKER · chạy…
| **MW-PICKER** | OK · phiên `f843f7e4dd9811f18c47d1b3e6e50462` |

### MW-A · chạy…
| **MW-A** | OK · phiên `f87894a4dd9811f18a186d363fe1aa4c` |

### MW-B · chạy…
| **MW-B** | OK · phiên `f8beda22dd9811f18f249bd010a3e70f` |

### MW-C · chạy…
| **MW-C** | OK · phiên `f8dda376dd9811f198b0b9789c0e96a0` |

### MW-C2 · chạy…
| **MW-C2** | OK · phiên `f8fc2aeedd9811f18148c1d02e1455eb` |

### MW-D · chạy…
| **MW-D** | OK · phiên `f916a5d6dd9811f18c47d1b3e6e50462` |

### MW-E · chạy…
| **MW-E** | OK · phiên `f930bf70dd9811f18a186d363fe1aa4c` |

### MW-F · chạy…
| **MW-F** | LỖI: không pick Giấy mời |

### MW-G · chạy…
| **MW-G** | OK · phiên `f99a0e1cdd9811f198b0b9789c0e96a0` |

### MW-H · chạy…
| **MW-H** | OK · phiên `f9d13c8edd9811f18148c1d02e1455eb` |

## Cách xem
1. Đăng nhập tài khoản trên.
2. **Trợ lý AI → Xem tất cả** → lọc `QA-XEM-MW` — đúng 10 case.
3. **Phiên gần đây** — mỗi phiên là một case vừa chat.
4. Bộ dữ liệu chỉ còn **DS-FULL** và **DS-MISS**.

> Xem xong bảo agent dọn prefix `QA-XEM-MW`.