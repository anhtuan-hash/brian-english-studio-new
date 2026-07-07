# Brian English Studio V2.7 - TextCare Preview Isolation Fix

## Sửa lỗi cốt lõi
- Nguyên nhân preview chưa hiển thị đúng Times New Roman: CSS toàn hệ thống đang ép font cá nhân `BrianGesco` bằng selector toàn cục `body *` kèm `!important`. Khi preview nằm trực tiếp trong DOM của app, quy tắc font UI có thể tiếp tục can thiệp hoặc gây nhầm khi render nội dung HTML động.
- Cách sửa triệt để: phần preview A4 của TextCare được render trong một `iframe` riêng bằng `srcDoc`. Iframe là một document độc lập, không nhận CSS toàn cục của app, nên font văn bản hành chính chỉ còn do stylesheet trong preview quyết định.

## Thay đổi
- UI toàn hệ thống vẫn dùng font cá nhân.
- Riêng preview văn bản hành chính trong TextCare dùng iframe riêng và ép `Times New Roman, Times, serif`.
- File HTML/Word tải xuống vẫn dùng Times New Roman.
- Chức vụ người ký mặc định/gợi ý đổi thành `TỔ TRƯỞNG CHUYÊN MÔN`.
- Nút In preview mở một trang preview riêng để in đúng font và đúng bố cục hành chính.

## Kiểm tra
- `npm run build`: thành công
- `npm test`: 11/11 smoke checks passed
