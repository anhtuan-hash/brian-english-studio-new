# Brian English Studio V3.2 - Lesson Architect UI Cleanup

## Thay đổi chính
- Bỏ thẻ **Công cụ** khỏi thanh điều hướng chính.
- Bỏ card **Công cụ** khỏi lưới Ứng dụng.
- Giữ Lesson Architect và Learner Sprint trong thẻ **Ứng dụng**.
- Xây lại hiển thị Lesson Architect gọn hơn theo đúng 3 luồng:
  1. Bổ sung giáo án có sẵn.
  2. Tạo giáo án từ tài liệu / nội dung bài dạy.
  3. Tạo giáo án từ từ khóa / yêu cầu.
- Bỏ mục **Thông số bài dạy** khỏi màn hình chính.
- Chuyển nút AI phân tích nguồn vào khu vực nhập nội dung.
- Gợi ý AI chỉ hiển thị khi người dùng bấm phân tích, không chiếm sẵn một cột giao diện.
- Tối ưu lại bố cục: một cột nhập liệu rộng, năng lực số riêng, nút AI xử lý riêng, kết quả riêng.

## Kiểm tra
- `npm run build`: thành công.
- `npm test`: 11/11 smoke checks passed.
