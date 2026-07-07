# V5.5 Admin Teacher Account Diagnostic

Mục tiêu: xử lý tình trạng vào thẻ Quản trị nhưng không thấy tài khoản giáo viên.

## Nguyên nhân cốt lõi thường gặp

Trang Quản trị đọc danh sách người dùng từ bảng `public.profiles`, không thể đọc trực tiếp `auth.users` từ frontend vì Supabase bảo vệ bảng Auth.

Nếu giáo viên đã có trong Supabase Authentication nhưng chưa có dòng tương ứng trong `public.profiles`, tài khoản giáo viên sẽ không xuất hiện ở thẻ Quản trị.

Ngoài ra, nếu email admin được nhận là admin ở frontend nhờ `VITE_ADMIN_EMAILS`, nhưng dòng `public.profiles` của chính admin chưa có:

```sql
role = 'admin'
approved = true
```

thì Supabase RLS vẫn không cho đọc toàn bộ `profiles`. Kết quả: admin mở được trang Quản trị nhưng chỉ thấy chính mình hoặc không thấy giáo viên.

## Bản sửa trong V5.5

- Thêm bảng chẩn đoán ngay trong thẻ Quản trị khi chưa thấy tài khoản giáo viên.
- Hiển thị số hồ sơ đọc được, số tài khoản giáo viên, trạng thái quyền admin trong database.
- Tạo sẵn SQL sửa nhanh để copy vào Supabase SQL Editor.
- Có nút kiểm tra lại dữ liệu sau khi chạy SQL.
