# Brian English Studio V3.0 - Move Tools to Apps

## Nâng cấp
- Di chuyển 2 ứng dụng trong thẻ Công cụ sang thẻ Ứng dụng:
  - Lesson Architect
  - Learner Sprint
- Hai ứng dụng hiện xuất hiện trong lưới Ứng dụng Android app drawer.
- Thẻ Công cụ không còn hiển thị hai app này; thay vào đó có thông báo chuyển hướng sang thẻ Ứng dụng.
- Route mở app vẫn giữ nguyên để không làm hỏng liên kết cũ.
- Quyền truy cập vẫn theo từng tool slug như cũ, nhưng nhóm hiển thị được chuyển sang Apps.

## Kiểm tra
- `npm run build`: thành công
- `npm test`: 11/11 smoke checks passed
