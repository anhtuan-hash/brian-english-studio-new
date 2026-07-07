# V5.6 Admin Profile Sync Fix

## Lỗi đã điều tra

Tài khoản giáo viên có thể đã tồn tại trong Supabase Authentication hoặc thậm chí có trong `public.profiles`, nhưng trang Quản trị vẫn không hiện đầy đủ khi frontend bị chặn bởi RLS/policy cũ hoặc khi một số user Auth chưa có profile tương ứng.

## Cách sửa trong bản này

- `getUsers()` ưu tiên gọi RPC `public.bes_admin_list_profiles()` để admin đọc đầy đủ danh sách profile qua hàm bảo mật.
- Thêm nút **Đồng bộ Auth → Profiles** trong thẻ Quản trị.
- Nút này gọi `public.bes_admin_sync_missing_profiles()` để tạo bù profile cho các tài khoản đã có trong Authentication nhưng thiếu ở `public.profiles`.
- Các thao tác khóa/mở khóa/cấp quyền dùng RPC `public.bes_admin_update_profile()` khi đã chạy SQL nâng cấp.

## Cần chạy SQL

Vào Supabase SQL Editor và chạy lại toàn bộ `supabase/schema.sql`, hoặc ít nhất chạy phần cuối có tiêu đề:

`V5.6 admin account visibility repair`

Sau đó reload app, vào Quản trị và bấm **Đồng bộ Auth → Profiles**.
