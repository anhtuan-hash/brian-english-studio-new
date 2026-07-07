# Brian English Studio V1.3 — Material U Android Grid

## Đã chỉnh

- Tối ưu lại ngôn ngữ hiển thị theo hướng Material You / Material 3 của Android.
- Giữ giao diện lưới ứng dụng dạng app drawer.
- Tăng độ nổi khối nhưng vẫn phẳng: surface rõ, bo góc lớn, icon nổi, shadow nhẹ.
- Đồng bộ token màu toàn hệ thống: primary, surface, container, outline, light/dark mode.
- Ép toàn bộ React app dùng font cá nhân `BrianGesco`.
- Ép Activity Studio / TextLab iframe dùng font cá nhân.
- Ép HTML xuất ra từ Activity Studio dùng font cá nhân và Material U style.
- Xoá thanh indicator/progress phía dưới thanh điều hướng.
- Bỏ hiệu ứng glass/WP8 quá mạnh, thay bằng motion nhẹ kiểu Material.

## Cách đặt font cá nhân

Đặt file font của thầy vào:

```txt
public/fonts/BrianGesco.ttf
```

Vì file font là tài sản riêng của thầy, bản phát hành này chỉ cấu hình đường dẫn và không đóng gói lại file `.ttf`.
