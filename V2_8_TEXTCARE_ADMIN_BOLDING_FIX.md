# Brian English Studio V2.8 - TextCare Administrative Bolding Fix

## Sửa chính
- Sửa lỗi preview văn bản hành chính bị in đậm gần như toàn bộ nội dung.
- Nguyên nhân: parser HTML trước đó tự gán `font-weight: bold` cho cả dòng đánh số `1.`, `2.`, `3.`.
- Đã chỉnh lại:
  - Chỉ in đậm quốc hiệu/tiêu ngữ, đơn vị ban hành chính, tên loại văn bản, trích yếu, đề mục La Mã như `I. MỤC ĐÍCH, YÊU CẦU`, chức vụ/họ tên người ký và nhãn nơi nhận.
  - Nội dung văn bản, các khoản đánh số `1.`, `2.`, `3.` được trả về chữ đứng, thường.
  - Với quyết định, chỉ phần `Điều 1.` được in đậm, nội dung sau đó chữ thường.
- Preview vẫn nằm trong iframe riêng để không bị font cá nhân của UI ghi đè.
- File Word/HTML tải xuống dùng cùng logic định dạng mới.

## Kiểm tra
- `npm run build`: thành công
- `npm test`: 11/11 smoke checks passed
