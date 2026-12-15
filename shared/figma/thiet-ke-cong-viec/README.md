# File Figma «Thiết kế công việc» — chỉ còn bản kéo thô

File Figma gộp **ba sản phẩm**. Nội dung phân tích / update / hỏi BA **đã chuyển vào đúng dự án**:

| Trang Figma | Dự án | Đường dẫn |
|---|---|---|
| **Lắng nghe dân nói** | MTTQ | `projects/MTTQ/docs/update/lang-nghe-dan-noi/` |
| **Portal Khánh Hòa** | Portal | `projects/Portal/docs/figma/portal-khanh-hoa/` |
| **GGOV** | DiGo | `projects/DiGo/docs/figma/ggov/` |

File còn lại trong thư mục này:

| File | Vai trò |
|---|---|
| `thiet-ke-cong-viec.md` | Snapshot thô cả file (script `shared/figma/keo-design.js`) — **không sửa tay** |

Kéo lại:

```bash
node shared/figma/keo-design.js --file=hBXv5uM5GD39VrBqqsOVWo --out=shared/figma/thiet-ke-cong-viec --ten=thiet-ke-cong-viec
```

Sau khi kéo: trích lại từng trang vào thư mục dự án tương ứng (hoặc nhờ agent làm).
