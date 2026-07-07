# Brian English Studio - tinh gọn app dashboard

## Đã chỉnh

1. Dashboard ứng dụng đã được tinh gọn:
   - Không còn hiển thị riêng QuizForge AI.
   - Không còn hiển thị riêng WordForm Forge.
   - Không còn hiển thị riêng GapCraft Builder.
   - TextCare Fixer vẫn được giữ thành app độc lập.

2. Exam Studio được nâng cấp thành trung tâm đánh giá chính:
   - Đề kiểm tra hoàn chỉnh
   - Quiz nhanh
   - Word Form
   - Cloze Test
   - Câu hỏi THPT
   - Format Google Form

3. Activity Studio được tinh gọn template:
   - Random Prompt gộp Spin Selector / Random Picker / Prompt Cards.
   - Matching gộp Match Link / Memory Match theo cùng dữ liệu cặp.
   - Gap Fill / Cloze gộp Blank Builder / Cloze Passage.
   - Unscramble / Sentence Builder gộp các hoạt động xếp trật tự câu.

4. Trang chủ đã đổi card nổi bật từ QuizForge AI sang Exam Studio.

## Kiểm tra kỹ thuật

- `npm run build`: chạy thành công.
- `npm test`: 10/10 smoke checks passed.

## Lưu ý font

Bản zip này không đính kèm file font `.ttf`. Nếu cần dùng font cá nhân, hãy copy lại font của thầy vào đúng các đường dẫn trong dự án cũ:

- `public/fonts/BrianGesco.ttf`
- `public/textlab/assets/brian-font.ttf`
