# Brian English Studio V1.8 - Google Form Fix

## Đã sửa

- Nút Google Form trong Exam Studio không còn phụ thuộc duy nhất vào kết quả AI.
- Hệ thống có thể nhận diện MCQ từ **kết quả AI**, **nội dung nguồn** hoặc prompt đã chuẩn hoá.
- Bổ sung parser mạnh hơn cho dạng câu hỏi THPT như `Câu 1.(VD) ...`, phương án A-D trên cùng dòng hoặc nhiều dòng, và đáp án dạng `Chọn C` / `Đáp án: A`.
- Bổ sung nút **Copy script + mở Apps Script** để thao tác tạo Google Form rõ ràng hơn.
- Bổ sung khung script thủ công phòng trường hợp trình duyệt chặn clipboard.
- Nút **Chuẩn hoá MCQ** có thể biến câu hỏi đã nhận diện thành format Google Form nghiêm ngặt.

## Cách dùng nhanh

1. Vào Exam Studio.
2. Chọn template, đặc biệt là **Format Google Form** nếu muốn tạo form.
3. Dán câu hỏi vào mục **Nội dung nguồn** hoặc tạo bằng AI.
4. Khi hệ thống báo nhận diện được MCQ, bấm **Tạo Google Form**.
5. Bấm **Copy script + mở Apps Script**.
6. Dán script, chạy hàm `createBrianEnglishGoogleForm`, cấp quyền và lấy link trong Logs.

## Kiểm tra

- `npm test`: 11/11 smoke checks passed.
- `npm run build`: build thành công.
