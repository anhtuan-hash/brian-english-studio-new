# Cài font cá nhân BrianGesco

Phiên bản này có 2 cách dùng font cá nhân:

## Cách 1: Cài trực tiếp trong app
1. Mở Brian English Studio.
2. Vào **Cài đặt**.
3. Mở mục **Font cá nhân**.
4. Bấm **Chọn file font của tôi** và chọn file `.ttf` hoặc `.otf`.
5. Font sẽ áp dụng ngay trên trình duyệt đó.

Cách này không cần đổi tên file, nhưng chỉ áp dụng trên trình duyệt/máy đang dùng.

## Cách 2: Dùng cố định trong dự án và Vercel
1. Tạo thư mục `public/fonts` nếu chưa có.
2. Copy file font của thầy vào thư mục đó.
3. Đổi tên file thành đúng:

```txt
public/fonts/BrianGesco.ttf
```

4. Dừng server đang chạy.
5. Chạy lại:

```bash
npm run dev
```

6. Khi deploy Vercel, nhớ commit/push file font từ máy của thầy lên repo riêng của thầy.

## Kiểm tra nhanh
Mở trình duyệt tại:

```txt
http://localhost:5174/fonts/BrianGesco.ttf
```

Nếu trình duyệt tải được file font hoặc hiện nội dung lạ của file font thì đường dẫn đúng. Nếu hiện 404 là font chưa nằm đúng vị trí.
