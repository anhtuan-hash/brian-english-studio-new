import { ACTIVITY_TEMPLATES, SAMPLE_CONTENT, buildTeacherText, parseActivity } from '../src/utils/activityEngine.js';
import { parseMcqFromText, bankToText } from '../src/utils/library.js';

const checks = [];
const add = (name, ok, detail = '') => checks.push({ name, ok, detail });

for (const tpl of ACTIVITY_TEMPLATES) {
  const parsed = parseActivity(tpl.id, SAMPLE_CONTENT[tpl.id] || '');
  const text = parsed.ok ? buildTeacherText(`Sample ${tpl.title}`, tpl.id, parsed.data) : '';
  add(`parse ${tpl.id}`, parsed.ok && text.length > 20, `${text.length} chars`);
}

const sample = `1. While I _____ dinner, the phone rang.\nA. was cooking\nB. cooked\nC. cook\nD. have cooked\nAnswer: A\n\n2. They _____ TV when the lights went out. A. watched B. were watching C. watch D. have watched Answer: B`;
const mcq = parseMcqFromText(sample, { level: 'B2-C1', source: 'smoke' });
add('parse MCQ text', mcq.length === 2 && mcq[0].answer === 'A' && mcq[1].answer === 'B', `${mcq.length} questions`);
const bankText = bankToText(mcq, true);
add('bank export text', bankText.includes('Answer: A') && bankText.includes('Answer: B'), `${bankText.length} chars`);

const thptSample = `Câu 1.(VD) Trong cuộc khai thác thuộc địa lần thứ hai ở Đông Dương 1919-1929, thực dân Pháp tập trung đầu tư vào
A. Ngành chế tạo máy.      B. Công nghiệp luyện kim.
C. Đồn điền cao su.        D. Công nghiệp hóa chất.

Lời giải
Chọn C

Câu 2.(NB) Nội dung nào sau đây phản ánh đúng tình hình Việt Nam sau Hiệp định Giơnevơ năm 1954 về Đông Dương?
A. Đất nước tạm thời bị chia cắt làm hai miền Nam, Bắc.
B. Miền Bắc chưa được giải phóng.
C. Miền Nam đã được giải phóng.
D. Cả nước được giải phóng và thống nhất.
Đáp án: A`;
const thptMcq = parseMcqFromText(thptSample, { level: 'THPT', source: 'smoke-thpt' });
add('parse THPT Google Form style', thptMcq.length === 2 && thptMcq[0].answer === 'C' && thptMcq[1].answer === 'A', `${thptMcq.length} questions`);

const failed = checks.filter((item) => !item.ok);
for (const item of checks) {
  console.log(`${item.ok ? '✓' : '×'} ${item.name} ${item.detail ? '- ' + item.detail : ''}`);
}
if (failed.length) {
  console.error(`\n${failed.length} smoke check(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${checks.length} smoke checks passed.`);
