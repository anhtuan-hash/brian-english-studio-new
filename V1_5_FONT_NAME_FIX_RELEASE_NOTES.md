# Brian English Studio V1.5 - Font Name Fix

## Đã sửa

- Sửa đúng tên font nội bộ của font thầy gửi: `1FTV HF Gesco`.
- Thêm PostScript font name: `1FTVHFGesco`.
- Ép font trên toàn bộ React app, dashboard, nút, input, card, panel, menu.
- Ép font trên TextLab iframe.
- Ép font trong CSS export của Activity Studio/TextLab.
- Sửa lỗi duplicate `setGlobalLoading` trong `src/main.jsx`.
- Giữ giao diện Material U / Android app grid.

## Kiểm tra

- `npm test`: 10/10 smoke checks passed.
- `npm run build`: build thành công.

## Lưu ý font

Bản này không phát tán lại file `.ttf`. Hệ thống sẽ tự dùng font nếu font đã được cài trong máy với tên `1FTV HF Gesco`, hoặc nếu thầy tự đặt file vào `public/fonts/BrianGesco.ttf`, hoặc chọn file trong Cài đặt > Font cá nhân.
