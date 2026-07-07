export const HISTORY_KEY = 'bet-v4-history';
export const PROMPTS_KEY = 'bet-v4-prompts';
export const BANK_KEY = 'bet-v4-question-bank';

export function uid(prefix = 'item') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function readList(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(Array.isArray(list) ? list : []));
  window.dispatchEvent(new CustomEvent('bet-library-updated', { detail: { key } }));
}

export function loadHistory() {
  return readList(HISTORY_KEY);
}

export function loadPrompts() {
  return readList(PROMPTS_KEY);
}

export function loadBank() {
  return readList(BANK_KEY);
}

export function addHistoryEntry(entry) {
  const current = loadHistory();
  const item = {
    id: uid('history'),
    createdAt: new Date().toISOString(),
    kind: 'ai-output',
    toolSlug: '',
    toolTitle: 'Brian English Tools',
    title: 'Untitled',
    content: '',
    tags: [],
    ...entry,
  };
  writeList(HISTORY_KEY, [item, ...current].slice(0, 120));
  return item;
}

export function savePromptEntry(prompt) {
  const current = loadPrompts();
  const item = {
    id: uid('prompt'),
    createdAt: new Date().toISOString(),
    title: 'Untitled prompt',
    body: '',
    category: 'General',
    ...prompt,
  };
  writeList(PROMPTS_KEY, [item, ...current].slice(0, 120));
  return item;
}

export function addBankItems(items) {
  const clean = (Array.isArray(items) ? items : [])
    .filter((item) => item && String(item.question || '').trim())
    .map((item) => ({
      id: uid('q'),
      createdAt: new Date().toISOString(),
      type: 'mcq',
      level: 'B2-C1',
      topic: '',
      source: '',
      question: '',
      options: [],
      answer: '',
      explanation: '',
      ...item,
    }));
  if (!clean.length) return [];
  writeList(BANK_KEY, [...clean, ...loadBank()].slice(0, 500));
  return clean;
}

export function deleteFromList(key, id) {
  writeList(key, readList(key).filter((item) => item.id !== id));
}

export function clearList(key) {
  writeList(key, []);
}

export function exportJson(filename, data) {
  downloadFile(filename, JSON.stringify(data, null, 2), 'application/json;charset=utf-8');
}

export function downloadFile(filename, content, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function slugify(text) {
  return String(text || 'brian-english-tools')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'brian-english-tools';
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }[char]));
}

export function buildPrintableHtml(title, content) {
  const safeTitle = escapeHtml(title || 'Brian English Output');
  const safeContent = escapeHtml(content || '').replace(/\n/g, '<br>');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<style>@font-face{font-family:BrianGesco;src:url('/fonts/BrianGesco.ttf?v=6.8') format('truetype');font-weight:100 900;font-style:normal;font-display:swap;}
body{font-family:BrianGesco,Inter,Arial,sans-serif;line-height:1.65;color:#111827;margin:0;background:#f3f6fb}.page{max-width:900px;margin:30px auto;background:white;padding:42px;border-radius:20px;box-shadow:0 20px 60px rgba(15,23,42,.12)}h1{font-size:34px;margin:0 0 18px;color:#0f172a}pre{white-space:pre-wrap;font:inherit}.meta{color:#64748b;margin-bottom:24px}@media print{body{background:white}.page{box-shadow:none;margin:0;border-radius:0}}
</style>
</head>
<body><main class="page"><h1>${safeTitle}</h1><p class="meta">Created with Brian English Studio V1.0</p><pre>${safeContent}</pre></main></body>
</html>`;
}

export function buildWordDoc(title, content) {
  const safeTitle = escapeHtml(title || 'Brian English Output');
  const safeContent = escapeHtml(content || '').replace(/\n/g, '<br>');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${safeTitle}</title></head><body><h1>${safeTitle}</h1><p><em>Created with Brian English Studio V1.0</em></p><div>${safeContent}</div></body></html>`;
}

export function exportAsHtml(title, content) {
  downloadFile(`${slugify(title)}.html`, buildPrintableHtml(title, content), 'text/html;charset=utf-8');
}

export function exportAsWord(title, content) {
  downloadFile(`${slugify(title)}.doc`, buildWordDoc(title, content), 'application/msword;charset=utf-8');
}

function normalizeOptionText(text) {
  return String(text || '').replace(/^[-–—•\s]*/g, '').replace(/^[A-Da-d][).:\-]\s*/i, '').trim();
}

function cleanQuestionText(text) {
  return String(text || '')
    .replace(/^[-–—•\s]*/g, '')
    .replace(/^(?:question|câu)\s*\d{1,3}\s*(?:[).:-]|\.\s*)?\s*(?:\([^)]+\)\s*)?/i, '')
    .replace(/^\d{1,3}\s*[).:-]\s*(?:\([^)]+\)\s*)?/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeAnswerLetter(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const direct = raw.match(/^[A-D]/i)?.[0];
  if (direct) return direct.toUpperCase();
  const picked = raw.match(/(?:chọn|chon|answer|đáp\s*án|dap\s*an|correct(?:\s+answer)?)\s*[:：-]?\s*([A-D])/i)?.[1];
  return picked ? picked.toUpperCase() : '';
}

function parseAnswerKey(text) {
  const map = {};
  const answerText = String(text || '');
  const answerSection = answerText.split(/(?:answer\s*key|đáp\s*án|dap\s*an|keys?)\s*[:\n]/i).slice(1).join('\n') || answerText;
  const patterns = [
    /(?:^|\n|\s)(\d{1,3})\s*[).:-]?\s*([A-D])(?:\s|$|[,;])/gi,
    /(?:question|câu|cau)\s*(\d{1,3})\s*[:.\-–]?\s*(?:\([^)]+\)\s*)?(?:answer|đáp\s*án|dap\s*an|chọn|chon)?\s*[:\-–]?\s*([A-D])/gi,
    /(?:answer|đáp\s*án|dap\s*an)\s*(?:for)?\s*(?:question|câu|cau)?\s*(\d{1,3})\s*[:\-–]\s*([A-D])/gi,
    /(?:^|\n)\s*(?:câu|cau|question)?\s*(\d{1,3})\s*[:.)-]\s*(?:chọn|chon)\s*([A-D])\b/gi,
  ];
  for (const pattern of patterns) {
    for (const match of answerSection.matchAll(pattern)) map[Number(match[1])] = match[2].toUpperCase();
  }
  return map;
}

function splitInlineOptions(line) {
  const text = String(line || '');
  const marker = /(?:^|\s|\|)([A-Da-d])\s*[).:：-]\s+/g;
  const positions = [];
  let match;
  while ((match = marker.exec(text))) {
    positions.push({ letter: match[1].toUpperCase(), index: match.index, end: marker.lastIndex });
  }
  if (positions.length < 2) return null;
  const question = text.slice(0, positions[0].index).replace(/\|+$/g, '').trim();
  const options = positions.map((pos, idx) => {
    const next = positions[idx + 1]?.index ?? text.length;
    return text.slice(pos.end, next).replace(/\|+$/g, '').trim();
  });
  return { question, options };
}

function splitOptionOnlyLine(line) {
  const split = splitInlineOptions(line);
  if (!split) return null;
  return split.options.map((option) => option.replace(/(?:answer|đáp\s*án|dap\s*an|chọn|chon)\s*[:\-]?\s*[A-Da-d]\s*$/i, '').trim());
}

function extractAnswerAtEnd(text) {
  return normalizeAnswerLetter(String(text || '').match(/(?:answer|đáp\s*án|dap\s*an|chọn|chon|correct\s*answer)\s*[:\-]?\s*([A-Da-d])\s*$/i)?.[1] || '');
}

function getBestMcqText(text) {
  const raw = String(text || '').replace(/\r/g, '');
  const section = raw.match(/(?:^|\n)\s*(?:#+\s*)?GOOGLE FORM QUESTIONS\s*\n([\s\S]*)/i);
  return section ? section[1] : raw;
}

export function parseMcqFromText(text, meta = {}) {
  const raw = getBestMcqText(text);
  const lines = raw.split('\n').map((line) => line.trim()).filter(Boolean);
  const answerMap = parseAnswerKey(text);
  const questions = [];
  let current = null;

  const pushCurrent = () => {
    if (!current) return;
    const inferredAnswer = current.answer || answerMap[current.number] || '';
    const options = current.options.map(normalizeOptionText).filter(Boolean);
    if (current.question && options.length >= 2) {
      questions.push({
        ...meta,
        question: cleanQuestionText(current.question),
        options,
        answer: normalizeAnswerLetter(inferredAnswer),
        explanation: String(current.explanation || '').trim(),
      });
    }
    current = null;
  };

  for (const originalLine of lines) {
    let line = originalLine.replace(/^\|+|\|+$/g, '').trim();
    if (!line || /^[-|\s]+$/.test(line)) continue;
    if (/^(?:#|\*\*)?\s*(?:matrix|ma\s*trận|instructions?|hướng\s*dẫn)\b/i.test(line)) continue;
    if (/^(?:#|\*\*)?\s*(?:answer\s*key|đáp\s*án|dap\s*an)\s*$/i.test(line)) continue;

    const inline = line.match(/^(?:(?:question|câu|cau)\s*)?(\d{1,3})\s*(?:[).:-]|\.\s*)\s*(?:\([^)]+\)\s*)?(.+)/i);
    if (inline) {
      const rest = inline[2];
      const inlineSplit = splitInlineOptions(rest);
      if (inlineSplit && inlineSplit.options.length >= 2) {
        const cleanOptions = inlineSplit.options.map((option) => String(option || '').replace(/(?:answer|đáp\s*án|dap\s*an|chọn|chon)\s*[:\-]?\s*[A-Da-d]\s*$/i, '').trim());
        pushCurrent();
        current = {
          number: Number(inline[1]),
          question: inlineSplit.question,
          options: cleanOptions,
          answer: extractAnswerAtEnd(rest) || answerMap[Number(inline[1])] || '',
          explanation: '',
        };
        continue;
      }
      if (!/^\s*[A-Da-d][).:：-]/.test(rest) && rest.length > 4 && !/^lời\s*giải|^phương\s*pháp|^cách\s*giải/i.test(rest)) {
        pushCurrent();
        current = { number: Number(inline[1]), question: rest, options: [], answer: answerMap[Number(inline[1])] || '', explanation: '' };
        continue;
      }
    }

    const qWord = line.match(/^(?:question|câu|cau)\s*(\d{1,3})\s*(?:[:.)-]|\.\s*)\s*(?:\([^)]+\)\s*)?(.+)/i);
    if (qWord) {
      pushCurrent();
      current = { number: Number(qWord[1]), question: qWord[2], options: [], answer: answerMap[Number(qWord[1])] || '', explanation: '' };
      continue;
    }

    const optionLine = splitOptionOnlyLine(line);
    if (optionLine && current) {
      current.options.push(...optionLine);
      const answerAtEnd = extractAnswerAtEnd(line);
      if (answerAtEnd) current.answer = answerAtEnd;
      continue;
    }

    const optionMatch = line.match(/^([A-Da-d])\s*[).:：-]\s+(.+)/);
    if (optionMatch && current) {
      current.options.push(optionMatch[2]);
      continue;
    }

    const answerMatch = line.match(/^(?:answer|đáp\s*án|dap\s*an|correct\s*answer|chọn|chon)\s*[:\-]?\s*([A-Da-d])/i);
    if (answerMatch && current) {
      current.answer = answerMatch[1].toUpperCase();
      continue;
    }

    const explainMatch = line.match(/^(?:explanation|giải\s*thích|rationale)\s*[:\-]\s*(.+)/i);
    if (explainMatch && current) {
      current.explanation = current.explanation ? `${current.explanation} ${explainMatch[1]}` : explainMatch[1];
      continue;
    }

    if (current && current.options.length === 0 && !/^(?:#+|---|\*)/.test(line) && line.length < 220) {
      current.question = `${current.question} ${line}`.trim();
    } else if (current && current.explanation && !/^(?:#+|---|\*)/.test(line)) {
      current.explanation = `${current.explanation} ${line}`.trim();
    }
  }
  pushCurrent();
  return questions;
}

export function addQuestionsFromTextToBank(text, meta = {}) {
  return addBankItems(parseMcqFromText(text, meta));
}

export function addQuestionsFromActivity(activity, meta = {}) {
  if (!activity || !Array.isArray(activity.questions)) return [];
  const items = activity.questions.map((q) => ({
    ...meta,
    question: q.question,
    options: q.options,
    answer: typeof q.answerIndex === 'number' ? String.fromCharCode(65 + q.answerIndex) : q.answer || '',
    explanation: q.explanation || '',
  }));
  return addBankItems(items);
}

export function bankToText(items, includeAnswer = true) {
  return (items || []).map((item, index) => {
    const options = (item.options || []).map((option, optionIndex) => `${String.fromCharCode(65 + optionIndex)}. ${option}`).join('\n');
    return `${index + 1}. ${item.question}\n${options}${includeAnswer ? `\nAnswer: ${item.answer || ''}` : ''}${item.explanation ? `\nExplanation: ${item.explanation}` : ''}`;
  }).join('\n\n');
}
