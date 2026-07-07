# V1.5 Font cá nhân - sửa đúng tên font nội bộ

Mình đã kiểm tra metadata của font thầy gửi. Tên font nội bộ chính xác là:

- Family name: `1FTV HF Gesco`
- PostScript name: `1FTVHFGesco`

Các bản trước gọi thêm một số tên có dấu gạch nối nên có máy sẽ fallback về font mặc định. Bản này đã sửa toàn hệ thống sang đúng tên nội bộ, đồng thời vẫn giữ tên alias `BrianGesco`.

## Cách app nạp font

1. Nếu font đã được cài trên máy: app gọi `local("1FTV HF Gesco")` và `local("1FTVHFGesco")`.
2. Nếu thầy tự đặt font vào dự án: app gọi `/fonts/BrianGesco.ttf`.
3. Nếu chọn file trong Cài đặt > Font cá nhân: app lưu font vào trình duyệt và áp dụng ngay.

## Lưu ý deploy

Để học sinh/máy khác cũng thấy đúng font trên Vercel, cần tự đặt file font vào:

```txt
public/fonts/BrianGesco.ttf
```

Trước khi push/deploy.
