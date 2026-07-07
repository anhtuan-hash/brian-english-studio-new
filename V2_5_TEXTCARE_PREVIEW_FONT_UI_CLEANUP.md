# Brian English Studio V2.5

## Chỉnh theo yêu cầu
- Xoá hoàn toàn tuỳ chọn tải font cá nhân khỏi trang Cài đặt/AI.
- Giữ cơ chế dùng font hệ thống qua `public/fonts/BrianGesco.ttf`, nhưng không còn nút upload font trong giao diện.
- TextCare không còn hiện preview rỗng hoặc các placeholder `[CẦN BỔ SUNG: ...]` trong trạng thái mặc định.
- Preview TextCare luôn có một văn bản hành chính mẫu hoàn chỉnh theo khổ A4 để kiểm tra bố cục.
- Bổ sung dữ liệu mẫu chuẩn cho các loại văn bản: Kế hoạch, Thông báo, Báo cáo, Biên bản, Công văn, Quyết định, Tờ trình, Giấy mời, Phiếu, Đơn.
- Tối ưu renderer preview hành chính:
  - phần cơ quan ban hành và quốc hiệu/tiêu ngữ hiển thị 2 cột;
  - tên loại văn bản và trích yếu căn giữa;
  - nội dung căn đều;
  - nơi nhận và chữ ký hiển thị thành 2 cột;
  - xuất Word/HTML dùng cùng cấu trúc preview.

## Kiểm tra
- `npm run build`: thành công
- `npm test`: 11/11 smoke checks passed
