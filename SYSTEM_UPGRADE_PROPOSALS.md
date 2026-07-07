# Đề xuất nâng cấp sau rà soát hệ thống Brian English Studio

Ngày rà soát: 06/07/2026

## 1. Nhận diện thương hiệu và trải nghiệm giao diện

Đã cập nhật trong bản này:
- Xoá các dòng mô tả dài về bản V1.0/Game Hub khỏi giao diện chính.
- Tăng kích thước logo ở thanh điều hướng, hero trang chủ và footer.
- Thêm khối nhận diện Brian English Studio nổi bật trên trang chủ.

Đề xuất tiếp theo:
- Tạo bộ logo responsive gồm favicon, app icon, logo ngang và logo vuông.
- Thêm màn hình splash/loading có logo lớn, slogan ngắn và hiệu ứng Metro.
- Cho phép chọn 3 theme nhận diện: xanh dương chuẩn, xanh navy chuyên nghiệp, sáng tối thiểu.

## 2. Tổ chuyên môn

Đề xuất ưu tiên cao:
- Tách rõ 3 vai trò: TTCM, tổ viên, quản trị hệ thống.
- Có luồng duyệt hồ sơ nhiều bước: Đã nộp → TTCM xem → Cần chỉnh sửa / Đã duyệt → Lưu kho.
- Thêm SLA duyệt hồ sơ: hồ sơ nào quá hạn nộp, quá hạn duyệt, bị trả lại nhiều lần.
- Tạo hồ sơ năng lực từng giáo viên: nhiệm vụ, minh chứng, chuyên đề, dự giờ, tập huấn, đóng góp.
- Tạo thư viện minh chứng theo năm học, học kỳ, chuyên đề, giáo viên và loại hồ sơ.

Đề xuất trung hạn:
- Dán/tải biên bản họp để AI tách thành nhiệm vụ có người phụ trách và hạn hoàn thành.
- Xuất báo cáo sinh hoạt tổ theo mẫu Word/PDF.
- Tạo biểu đồ tải việc từng giáo viên theo tháng/học kỳ.

## 3. AI TTCM và AI workflow

Đề xuất ưu tiên cao:
- Thêm lịch sử prompt/output theo từng tài khoản.
- Cho phép lưu mẫu prompt riêng cho TTCM, giáo viên và admin.
- Có chế độ “kiểm tra trước khi xuất”: AI tự rà lỗi chính tả, format, nội dung trùng lặp.
- Tạo bảng log dùng AI: thời gian, tài khoản, công cụ, model, trạng thái thành công/lỗi.

Đề xuất bảo mật:
- Ở bản sản xuất, nên chuyển API Key sang backend proxy/serverless function thay vì lưu hoàn toàn ở trình duyệt.
- Cho phép admin đặt giới hạn model, quota và provider theo vai trò.

## 4. Thông báo và thanh trạng thái

Đã có:
- Thanh trạng thái có thời gian, tài khoản, trạng thái AI, thống kê tổ chuyên môn, trạng thái nhạc nền.
- Panel thông báo có thể thao tác nhanh.

Đề xuất tiếp theo:
- Thêm bộ lọc thông báo: Hệ thống, AI, Tổ chuyên môn, Lịch làm việc, Hồ sơ cần duyệt.
- Cho phép ghim thông báo quan trọng.
- Thêm nút “Tạo nhắc việc từ thông báo”.
- Thêm badge đỏ ở menu khi có hồ sơ/tác vụ quá hạn.

## 5. Nhạc nền toàn hệ thống

Đã có:
- Nhạc nền không phát lại từ đầu khi chuyển trang.
- Lưu cấu hình theo tài khoản.

Đề xuất tiếp theo:
- Tạo playlist nhiều bài.
- Có chế độ “dạy học”: tự giảm âm khi mở hoạt động/đếm giờ/game.
- Có preset âm lượng: Lớp học, Soạn bài, Trình chiếu, Yên tĩnh.

## 6. Game Hub và công cụ lớp học

Đề xuất:
- Tạo thư viện link game theo chủ đề: từ vựng, ngữ pháp, reading, speaking, ice-breaker.
- Lưu game yêu thích theo lớp/khối/chuyên đề.
- Thêm mẫu prompt AI để biến bài học thành hoạt động game.
- Cảnh báo website nào không hỗ trợ iframe và tự đề xuất mở tab mới.

## 7. Thư viện và dữ liệu

Đề xuất ưu tiên cao:
- Thêm sao lưu/phục hồi dữ liệu thủ công bằng JSON.
- Có nút reset theo từng phân hệ, kèm xác nhận 2 bước.
- Tách dữ liệu theo tài khoản và vai trò rõ hơn.
- Tạo tag/chủ đề cho tài liệu, prompt, đề kiểm tra, hồ sơ tổ chuyên môn.

Đề xuất dài hạn:
- Đồng bộ thư viện lên Supabase Storage.
- Có tìm kiếm toàn văn trong tài liệu đã lưu.
- Có phân quyền tài liệu: riêng tư, chia sẻ tổ, chia sẻ toàn trường.

## 8. Kiểm thử và vận hành

Đề xuất:
- Bổ sung test cho từng luồng chính: đăng nhập, mở tool, lưu thư viện, nộp hồ sơ, duyệt hồ sơ, lưu kho, thêm lịch.
- Tạo trang “Health Check” cho admin: Supabase, API AI, Storage, trạng thái local data.
- Tạo checklist trước khi deploy: build, test, kiểm tra quyền, kiểm tra dữ liệu mẫu, kiểm tra mobile.

## 9. Ưu tiên triển khai gợi ý

### Nên làm ngay
1. Badge thông báo quá hạn trên thanh trạng thái.
2. Lịch sử duyệt hồ sơ TTCM.
3. Sao lưu/phục hồi dữ liệu JSON.
4. Playlist nhạc nền.
5. Trang Health Check cho admin.

### Nên làm ở bản tiếp theo
1. Hồ sơ năng lực giáo viên.
2. AI tách nhiệm vụ từ biên bản họp.
3. Báo cáo tổ chuyên môn xuất Word/PDF.
4. Đồng bộ kho hồ sơ lên Supabase Storage.
5. Tìm kiếm toàn văn trong thư viện.


## 10. Cập nhật đề xuất sau rà soát UI/UX mới

Đã cập nhật trong bản này:
- Bỏ lớp hiệu ứng gương lỏng/liquid glass để giao diện nhẹ, phẳng và dễ đọc hơn.
- Làm lại indicator theo phong cách Windows Phone 8: thanh chấm chạy ngang tối giản, không còn dạng thanh chữ dài.
- Làm mượt chuyển cảnh toàn hệ thống bằng chuyển động nhẹ hơn, ít xoay/blur hơn.
- Chuẩn hóa thông báo trên thanh trạng thái thành thẻ có thể bấm trực tiếp và có nút thao tác riêng.

Đề xuất tính năng mới nên bổ sung tiếp:
1. **Trung tâm thông báo thao tác nhanh nâng cao**: lọc theo AI, hồ sơ, lịch, hệ thống; ghim thông báo quan trọng; tạo nhiệm vụ/nhắc việc từ thông báo.
2. **Bộ mẫu văn bản hành chính theo trường**: lưu mẫu riêng cho thông báo, kế hoạch, báo cáo, biên bản, tờ trình, công văn; tự chèn thông tin trường/người ký.
3. **Đồng bộ kho hồ sơ lên Supabase Storage**: lưu file minh chứng thật trên cloud, phân quyền TTCM/tổ viên/admin và tìm lại theo năm học/học kỳ/giáo viên.
4. **Lịch sử xử lý hồ sơ TTCM**: mỗi lần duyệt, trả lại, lưu kho, đổi thư mục đều có log thời gian, người thao tác và ghi chú.
5. **Tìm kiếm toàn hệ thống**: tìm trong hồ sơ tổ, lịch, nhiệm vụ, biên bản, prompt AI, thư viện và tài liệu đã upload.
6. **Bảng điều khiển tác vụ tuần**: tự gom việc cần làm trong 7 ngày từ lịch, nhiệm vụ, hồ sơ chờ duyệt và thông báo nộp minh chứng.
7. **Gói xuất báo cáo chuyên môn**: xuất Word/PDF gồm dashboard, lịch, nhiệm vụ, hồ sơ, minh chứng, đề xuất nâng cấp và nhận xét AI.
8. **Chế độ trình chiếu/TV dashboard**: hiển thị đồng hồ, thông báo, lịch tuần, nhiệm vụ sắp đến và nhạc nền cho màn hình phòng tổ.
