# Rebuild dữ liệu review MW — mw-rebuild-2026-11-12T06-48-02

- URL: https://lumina-qctechnology.ddns.me
- Tài khoản: lyhuyentrang1202@gmail.com
- Rule: mỗi phiên trò chuyện = 1 case · prefix `QA-XEM-MW` · **không cleanup cuối**

## 1. Dọn cũ
- Đã xóa chat≈10, dataset≈2 · còn sót C=0 D=0

## 2. Bộ dữ liệu
- FULL id=`0c802954de6511f1b668f7f24a3c43c1` ingest=
- MISS id=`55a39738de6511f18012dbff432bea54` ingest=

## 3. Tạo đúng 1 chat / case
- **MW-PICKER** → `9f043e5ade6511f191f1efe0a583515a` · [AI] [QA-XEM-MW] MW-PICKER · /mau đủ 14 mẫu?
- **MW-A** → `9fd4bbe8de6511f18012dbff432bea54` · [AI] [QA-XEM-MW] MW-A · Không bộ · nút tìm ngoài OFF · điền đủ
- **MW-B** → `a0100cc0de6511f1a7ac317ec2b25fe2` · [AI] [QA-XEM-MW] MW-B · Nút tìm ngoài ON · thiếu field · hỏi điền
- **MW-C** → `a02f2862de6511f19c5cbf5447f8751a` · [QA-XEM-MW] MW-C · Bộ ĐỦ · hỏi xác nhận + [n]
- **MW-C2** → `a04fa8e4de6511f19b93a9307f1832f1` · [QA-XEM-MW] MW-C2 · Bối cảnh rõ · tôi chủ trì
- **MW-D** → `a07108c2de6511f1b668f7f24a3c43c1` · [QA-XEM-MW] MW-D · Bộ THIẾU · phải hỏi Chủ trì
- **MW-E** → `a092002cde6511f191f1efe0a583515a` · [QA-XEM-MW] MW-E · Bộ ĐỦ + nút tìm ngoài ON · ưu tiên kho
- **MW-F** → `a0bf7ea8de6511f18012dbff432bea54` · [AI] [QA-XEM-MW] MW-F · Edge · bảo sửa mẫu gốc → L1 không đổi
- **MW-G** → `a0f1d88ade6511f1a7ac317ec2b25fe2` · [AI] [QA-XEM-MW] MW-G · Chat mới · /mau + thêm trường
- **MW-H** → `a1342424de6511f19c5cbf5447f8751a` · [AI] [QA-XEM-MW] MW-H · Edge · bảo lưu vào mẫu gốc → L1 không đổi

## 4. Chat thật (1 phiên / case)
| Case | Kết quả |
|---|---|

### MW-PICKER · chạy…
| **MW-PICKER** | OK · phiên `9f043e5ade6511f191f1efe0a583515a` |

### MW-A · chạy…
| **MW-A** | OK · phiên `9fd4bbe8de6511f18012dbff432bea54` |

### MW-B · chạy…
| **MW-B** | OK · phiên `a0100cc0de6511f1a7ac317ec2b25fe2` |

### MW-C · chạy…
| **MW-C** | OK · phiên `a02f2862de6511f19c5cbf5447f8751a` |

### MW-C2 · chạy…
| **MW-C2** | OK · phiên `a04fa8e4de6511f19b93a9307f1832f1` |

### MW-D · chạy…
| **MW-D** | OK · phiên `a07108c2de6511f1b668f7f24a3c43c1` |

### MW-E · chạy…
| **MW-E** | OK · phiên `a092002cde6511f191f1efe0a583515a` |

### MW-F · chạy…
| **MW-F** | OK · phiên `a0bf7ea8de6511f18012dbff432bea54` |

### MW-G · chạy…
| **MW-G** | OK · phiên `a0f1d88ade6511f1a7ac317ec2b25fe2` |

### MW-H · chạy…
| **MW-H** | OK · phiên `a1342424de6511f19c5cbf5447f8751a` |

## Cách xem
1. Đăng nhập tài khoản trên.
2. **Trợ lý AI → Xem tất cả** → lọc `QA-XEM-MW` — đúng 10 case.
3. **Phiên gần đây** — mỗi phiên là một case vừa chat.
4. Bộ dữ liệu chỉ còn **DS-FULL** và **DS-MISS**.

> Xem xong bảo agent dọn prefix `QA-XEM-MW`.