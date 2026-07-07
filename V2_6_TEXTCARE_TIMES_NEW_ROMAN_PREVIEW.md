# Brian English Studio V2.6 - TextCare Times New Roman Preview Fix

## Sửa lỗi chính
- Bắt buộc toàn bộ phần preview văn bản hành chính trong TextCare dùng Times New Roman.
- Thêm CSS ưu tiên cao cho `.textcare-a4` và toàn bộ phần tử con.
- Thêm inline style `font-family: Times New Roman !important` vào HTML preview do hệ thống sinh ra.
- File Word `.doc` và HTML tải xuống tiếp tục dùng Times New Roman.
- Giao diện hệ thống bên ngoài preview vẫn dùng font cá nhân của người dùng.
- Mục tải font cá nhân trong Cài đặt đã được giữ ở trạng thái xoá như bản trước.

## Kiểm tra
- `npm run build`: thành công
- `npm test`: 11/11 smoke checks passed
