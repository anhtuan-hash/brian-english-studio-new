# Brian English Studio V2.2 - TextCare Administrative Document Workflow

## Nội dung đã nâng cấp

- Xây dựng lại TextCare Fixer thành quy trình riêng cho văn bản hành chính.
- Hỗ trợ tải file hoặc dán text:
  - TXT / MD / HTML / CSV
  - DOCX bằng mammoth
  - PDF có text bằng pdfjs-dist
- Hệ thống tự nhận diện văn bản:
  - Loại văn bản: Công văn, Kế hoạch, Quyết định, Thông báo, Tờ trình, Báo cáo, Biên bản...
  - Quốc hiệu
  - Tiêu ngữ
  - Cơ quan ban hành
  - Số/ký hiệu văn bản
  - Địa danh và thời gian
  - Tên loại/trích yếu
  - Nội dung
  - Chức vụ/người ký
  - Nơi nhận
- Bổ sung ô AI nhập liệu:
  - AI tạo dữ liệu mới từ yêu cầu.
  - AI chỉnh văn bản nguồn theo Nghị định 30/2020/NĐ-CP.
  - AI không bịa dữ liệu hành chính còn thiếu; dùng [CẦN BỔ SUNG: ...].
- Hiển thị preview A4 theo tinh thần trình bày văn bản hành chính:
  - A4
  - lề trái rộng hơn
  - Times New Roman cho phần văn bản preview/download
- Có bước duyệt preview trước khi tải xuống.
- Tải xuống:
  - Word .doc
  - HTML
  - TXT
- Giữ TextCare là ứng dụng độc lập.

## Kiểm tra kỹ thuật

- npm test: 11/11 passed
- npm run build: thành công
