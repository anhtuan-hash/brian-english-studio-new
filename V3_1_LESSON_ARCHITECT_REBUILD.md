# Brian English Studio V3.1 - Lesson Architect Rebuild

## Trọng tâm
Xây dựng lại toàn bộ giao diện Lesson Architect theo đúng 3 cơ chế sử dụng:

1. GV gửi giáo án đã soạn sẵn, chọn năng lực số phù hợp, AI bổ sung phần năng lực số.
2. GV gửi tài liệu/nội dung bài dạy, AI phân tích và gợi ý thông số bài dạy + năng lực số, sau đó AI soạn giáo án.
3. GV nhập từ khóa/yêu cầu, AI phân tích, đề xuất thông số và hoàn thiện giáo án.

## Đã loại khỏi màn hình chính
- Loại bỏ khu vực tạo slide khỏi Lesson Architect để giao diện bám đúng cơ chế app hiện tại.
- Loại bỏ các nút/phần phụ không phục vụ trực tiếp cho 3 luồng soạn giáo án.

## Giao diện mới
- Hero mới giải thích rõ luồng làm việc.
- 3 thẻ workflow lớn, dễ chọn.
- Khu vực nhập nguồn riêng cho từng workflow.
- Khu vực AI phân tích và tự áp dụng gợi ý vào form.
- Khu vực chọn năng lực số rõ ràng.
- Panel tạo giáo án và khu vực kết quả tách riêng.

## Sau khi có giáo án
- Copy nội dung.
- Tải TXT / MD / HTML / Word .doc.
- Lưu giáo án vào hồ sơ cá nhân trong Thư viện.

## Kiểm tra
- npm run build: thành công.
- npm test: 11/11 smoke checks passed.
