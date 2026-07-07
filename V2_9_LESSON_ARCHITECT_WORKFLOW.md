# Brian English Studio V2.9 - Lesson Architect Workflow Rebuild

## Nâng cấp Lesson Architect

Xây dựng lại cơ chế theo 3 luồng làm việc:

1. **Bổ sung giáo án có sẵn**
   - Giáo viên tải lên hoặc dán giáo án đã soạn.
   - Giáo viên chọn năng lực số phù hợp.
   - AI viết phần bổ sung năng lực số, bảng tích hợp, vị trí chèn trong hoạt động, và ghi chú an toàn số.

2. **Từ tài liệu / nội dung bài dạy**
   - Giáo viên tải lên học liệu hoặc dán nội dung bài dạy.
   - AI phân tích nội dung và gợi ý: khối, sách, unit/theme, lesson title, lesson type, thời lượng, phương pháp, hồ sơ lớp học, năng lực số.
   - Giáo viên có thể chỉnh lại thông số trước khi AI soạn giáo án.

3. **Từ từ khóa / yêu cầu**
   - Giáo viên nhập từ khóa hoặc yêu cầu bài dạy.
   - AI phân tích, đề xuất thông số phù hợp và hoàn thiện giáo án.

## Lưu trữ và tải xuống
- Sau khi có giáo án, giáo viên có thể tải xuống TXT, MD, HTML, Word .doc.
- Thêm nút **Lưu hồ sơ cá nhân** để lưu giáo án vào Thư viện/hồ sơ cá nhân của giáo viên.
- Khi AI tạo giáo án, hệ thống cũng tự lưu tạm vào hồ sơ cá nhân.

## Kiểm tra
- `npm run build`: thành công
- `npm test`: 11/11 smoke checks passed
