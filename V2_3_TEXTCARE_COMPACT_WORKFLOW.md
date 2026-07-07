# Brian English Studio V2.3 - TextCare Compact Workflow

## Trọng tâm
TextCare Fixer được xây dựng lại theo cơ chế giống màn hình mẫu: gọn, khoa học, tập trung vào chuẩn hoá văn bản hành chính.

## Thay đổi chính
- Bố cục TextCare chuyển sang workflow tập trung:
  1. Nguồn nội dung
  2. Nội dung sau AI/chuẩn hoá
  3. Loại văn bản
  4. Thông tin thể thức
  5. Preview A4 và tải xuống
- Người dùng có thể tải file, dán text hoặc nhập yêu cầu AI.
- AI tạo dữ liệu từ yêu cầu nhập liệu.
- AI chuẩn hoá văn bản theo Nghị định 30/2020/NĐ-CP.
- Chọn loại văn bản sẽ tự đổi prompt phù hợp.
- Bổ sung trường thể thức: cơ quan chủ quản, đơn vị ban hành, số/ký hiệu, địa danh/ngày tháng, trích yếu, kính gửi, chức vụ người ký, họ tên người ký, nơi nhận.
- Có nút áp thể thức nhanh để tạo preview cục bộ khi chưa cần AI.
- Hệ thống nhận diện lại kết quả sau AI/chuẩn hoá.
- Preview A4 rõ hơn; chỉ tải Word/HTML/TXT sau khi bấm OK preview.

## Kiểm tra
- `npm test`: 11/11 smoke checks passed.
- `npm run build`: build thành công.
