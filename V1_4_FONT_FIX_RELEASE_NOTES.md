# Brian English Studio V1.4 - Font Fix

Bản này xử lý lỗi font cá nhân không áp dụng được bằng 2 lớp:

1. Nạp font cố định từ dự án:
   - `public/fonts/BrianGesco.ttf`
   - `public/fonts/1FTV-HF-Gesco-id0oy5.ttf`
   - `public/fonts/1FTV-HF-Gesco-id0oy5 2 2.ttf`

2. Nạp font trực tiếp trong app:
   - Vào **Cài đặt > Font cá nhân**.
   - Chọn file `.ttf` hoặc `.otf`.
   - Font áp dụng ngay trên trình duyệt hiện tại.

Các khu vực đã ép font:
- React app chính.
- Nút, input, textarea, select, menu, card, dashboard.
- TextLab iframe.
- Các HTML export phổ biến từ Activity/Library/Google Form preview.

Lưu ý: file font cá nhân không được đóng gói trong zip. Hãy dùng nút cài font trong app hoặc tự đặt font tại `public/fonts/BrianGesco.ttf`.
