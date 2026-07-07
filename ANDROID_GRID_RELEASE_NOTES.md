# Brian English Studio V1.1 - Android App Grid

## Đã cập nhật

- Chuyển trang `Ứng dụng` từ bố cục chia nhóm dọc sang lưới ứng dụng kiểu Android app drawer.
- Mỗi ứng dụng hiển thị dưới dạng card/icon hiện đại: icon nổi khối, tên app, nhóm chức năng, mô tả ngắn và nút mở nhanh.
- Bổ sung thanh tìm kiếm ứng dụng và chip hiển thị chế độ `Lưới`.
- Đưa các mục hệ thống vào cùng một lưới: Tài nguyên, Thư viện, Luyện tập, Trò chơi, Công cụ, Liên hệ, Quản trị.
- Giữ TextCare Fixer là một ứng dụng độc lập.
- Khai báo font cá nhân BrianGesco trên toàn hệ thống React và TextLab.

## Font cá nhân

Vì file font không được đóng gói trong bản zip, hãy copy file font cá nhân của bạn vào:

```txt
public/fonts/BrianGesco.ttf
```

Sau đó chạy lại:

```bash
npm install
npm run dev
```

Hoặc build:

```bash
npm run build
```
