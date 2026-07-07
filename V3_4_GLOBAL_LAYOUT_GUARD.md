# Brian English Studio V3.4 - Global Layout Guard

## Mục tiêu
Căn chỉnh lại hiển thị toàn bộ hệ thống, tránh hiện tượng chữ tràn, thẻ xô dịch, nội dung bị bó hẹp hoặc layout bị lệch khi dùng font cá nhân và khi trình duyệt thay đổi zoom/kích thước.

## Đã chỉnh
- Bỏ tình trạng trang bị co vào cột giữa quá nhỏ bằng layout full-width an toàn.
- Thêm cơ chế chống tràn chữ toàn hệ thống: heading, paragraph, chip, button, card, input, textarea, table, output.
- Cập nhật lưới card toàn hệ thống sang `auto-fit` để tự xuống hàng theo màn hình.
- Tối ưu thanh điều hướng và status bar: cuộn ngang an toàn, không xô nút, không mất tab.
- Tối ưu card hệ thống: giới hạn dòng mô tả, tự xuống dòng, không phá layout.
- Tối ưu riêng Lesson Architect: workflow cards, input area, competence cards, action buttons và output không còn tràn hoặc lệch.
- Giữ TextCare preview trong iframe độc lập để không ảnh hưởng định dạng Times New Roman của văn bản hành chính.

## Kiểm tra
- `npm run build`: thành công.
- `npm test`: 11/11 smoke checks passed.
