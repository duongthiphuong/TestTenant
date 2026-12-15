# File Figma «Thiết kế công việc» — bản kéo thô (đa dự án)

Snapshot thô của **một** file Figma gộp ba sản phẩm. Tool kéo nằm ở `shared/figma/`;
bản kéo thô nằm đây (`docs/figma/`) — không nhét vào `shared/` cạnh tool.

Nội dung phân tích / update / hỏi BA đã chuyển vào đúng dự án:

| Trang Figma | Dự án | Đường dẫn |
|---|---|---|
| **Lắng nghe dân nói** | MTTQ | `projects/MTTQ/docs/update/lang-nghe-dan-noi/` |
| **Portal Khánh Hòa** | Portal | `projects/Portal/docs/figma/portal-khanh-hoa/` |
| **GGOV** | DiGo | `projects/DiGo/docs/figma/ggov/` |

| File | Vai trò |
|---|---|
| `thiet-ke-cong-viec.md` | Snapshot thô cả file — **không sửa tay** |

Kéo lại:

```bash
node shared/figma/keo-design.js --file=hBXv5uM5GD39VrBqqsOVWo --out=docs/figma/thiet-ke-cong-viec --ten=thiet-ke-cong-viec
```

Sau khi kéo: trích lại từng trang vào thư mục dự án tương ứng.
