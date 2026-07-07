import React, { useEffect, useMemo, useState } from 'react';
import SectionHeader from '../components/SectionHeader.jsx';
import RouteHero from '../components/RouteHero.jsx';
import AICopilotPanel from '../components/AICopilotPanel.jsx';
import { addHistoryEntry, addQuestionsFromTextToBank, downloadFile, loadBank, slugify } from '../utils/library.js';

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function answerToText(item) {
  const answer = String(item.answer || '').trim();
  const options = Array.isArray(item.options) ? item.options : [];
  if (/^[A-D]$/i.test(answer)) {
    return String(options[answer.toUpperCase().charCodeAt(0) - 65] || answer).trim();
  }
  return answer;
}

function buildSessionItems(items, shouldShuffleOptions) {
  return items.map((item, index) => {
    const originalOptions = Array.isArray(item.options) ? item.options.filter(Boolean) : [];
    const correctText = answerToText(item);
    const optionObjects = originalOptions.map((text, optionIndex) => ({
      id: `${item.id || index}-${optionIndex}`,
      text,
      originalLetter: String.fromCharCode(65 + optionIndex),
    }));
    const options = shouldShuffleOptions ? shuffleArray(optionObjects) : optionObjects;
    return {
      ...item,
      sessionId: `${item.id || 'q'}-${index}-${Math.random().toString(36).slice(2, 7)}`,
      correctText,
      options,
    };
  });
}

function csvEscape(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function buildReportCsv(title, results) {
  const rows = [['Test Title', 'No.', 'Question', 'Student Answer', 'Correct Answer', 'Result', 'Level', 'Topic', 'Source']];
  results.forEach((item, index) => {
    rows.push([
      title,
      index + 1,
      item.question,
      item.choiceText || '(blank)',
      item.correctText || '',
      item.isCorrect ? 'Correct' : 'Incorrect',
      item.level || '',
      item.topic || '',
      item.source || '',
    ]);
  });
  return rows.map((row) => row.map(csvEscape).join(',')).join('\n');
}

function buildReportText(title, results, startedAt, finishedAt) {
  const correct = results.filter((item) => item.isCorrect).length;
  const percent = results.length ? Math.round((correct / results.length) * 100) : 0;
  const lines = [
    `${title}`,
    `Score: ${correct}/${results.length} (${percent}%)`,
    `Started: ${startedAt ? new Date(startedAt).toLocaleString() : ''}`,
    `Finished: ${finishedAt ? new Date(finishedAt).toLocaleString() : ''}`,
    '',
    'REVIEW',
  ];
  results.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.question}`);
    (item.options || []).forEach((option, optionIndex) => {
      lines.push(`${String.fromCharCode(65 + optionIndex)}. ${option.text}`);
    });
    lines.push(`Your answer: ${item.choiceText || '(blank)'}`);
    lines.push(`Correct answer: ${item.correctText || ''}`);
    lines.push(`Result: ${item.isCorrect ? 'Correct' : 'Incorrect'}`);
    if (item.explanation) lines.push(`Explanation: ${item.explanation}`);
    lines.push('');
  });
  return lines.join('\n');
}

export default function StudentPractice({ language, apiKey, aiModel, hasApiKey }) {
  const [bank, setBank] = useState(() => loadBank());
  useEffect(() => {
    const refresh = () => setBank(loadBank());
    window.addEventListener('bet-library-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('bet-library-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  const [title, setTitle] = useState('Brian English Practice');
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('All');
  const [count, setCount] = useState(20);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState(30);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [showInstantFeedback, setShowInstantFeedback] = useState(true);
  const [stage, setStage] = useState('setup');
  const [session, setSession] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(secondsPerQuestion);
  const [results, setResults] = useState([]);
  const [locked, setLocked] = useState(false);
  const [startedAt, setStartedAt] = useState('');
  const [finishedAt, setFinishedAt] = useState('');
  const [toast, setToast] = useState('');

  const levels = useMemo(() => ['All', ...Array.from(new Set(bank.map((item) => item.level).filter(Boolean)))], [bank]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bank.filter((item) => {
      const hasOptions = Array.isArray(item.options) && item.options.length >= 2;
      const levelOk = level === 'All' || item.level === level;
      const qOk = !q || `${item.question} ${item.topic} ${item.source} ${item.level}`.toLowerCase().includes(q);
      return hasOptions && levelOk && qOk;
    });
  }, [bank, level, query]);

  const current = session[currentIndex];
  const correctCount = results.filter((item) => item.isCorrect).length;
  const percent = results.length ? Math.round((correctCount / results.length) * 100) : 0;
  const progressPercent = session.length ? Math.round(((currentIndex + (stage === 'results' ? 1 : 0)) / session.length) * 100) : 0;

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => setToast(''), 2400);
  };

  const startPractice = () => {
    const pool = shuffleQuestions ? shuffleArray(filtered) : [...filtered];
    const chosen = pool.slice(0, Math.min(Number(count) || 1, pool.length));
    const items = buildSessionItems(chosen, shuffleOptions);
    setSession(items);
    setResults([]);
    setCurrentIndex(0);
    setTimeLeft(Number(secondsPerQuestion) || 30);
    setLocked(false);
    setStartedAt(new Date().toISOString());
    setFinishedAt('');
    setStage('running');
  };

  const finishPractice = (finalResults) => {
    setResults(finalResults);
    setFinishedAt(new Date().toISOString());
    setStage('results');
    setLocked(false);
  };

  const chooseAnswer = (choiceText = '') => {
    if (!current || locked) return;
    const cleanChoice = String(choiceText || '').trim();
    const cleanCorrect = String(current.correctText || '').trim();
    const record = {
      ...current,
      choiceText: cleanChoice,
      isCorrect: cleanChoice && cleanCorrect && cleanChoice.toLowerCase() === cleanCorrect.toLowerCase(),
      timeUsed: Math.max(0, (Number(secondsPerQuestion) || 30) - timeLeft),
    };
    const nextResults = [...results, record];
    setResults(nextResults);
    setLocked(true);

    const advance = () => {
      if (currentIndex + 1 >= session.length) {
        finishPractice(nextResults);
      } else {
        setCurrentIndex((value) => value + 1);
        setTimeLeft(Number(secondsPerQuestion) || 30);
        setLocked(false);
      }
    };

    if (showInstantFeedback && cleanChoice) {
      window.setTimeout(advance, 850);
    } else {
      advance();
    }
  };

  useEffect(() => {
    if (stage !== 'running' || locked || !current) return undefined;
    if (timeLeft <= 0) {
      chooseAnswer('');
      return undefined;
    }
    const timer = window.setTimeout(() => setTimeLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [stage, locked, currentIndex, timeLeft]);

  const reportText = useMemo(() => buildReportText(title, results, startedAt, finishedAt), [title, results, startedAt, finishedAt]);
  const reportCsv = useMemo(() => buildReportCsv(title, results), [title, results]);

  const saveReport = () => {
    addHistoryEntry({
      kind: 'practice-report',
      toolSlug: 'student-practice',
      toolTitle: 'Student Practice',
      title: `${title} · ${correctCount}/${results.length}`,
      content: reportText,
      tags: ['practice', 'score-report'],
      itemCount: results.length,
    });
    showToast(language === 'vi' ? 'Đã lưu báo cáo vào Thư viện.' : 'Report saved to Library.');
  };

  return (
    <div className="page narrow practice-page">
      <button className="back-btn" onClick={() => window.history.back()}>← {language === 'vi' ? 'Quay lại' : 'Back'}</button>
      <RouteHero
        eyebrow="Student Practice"
        title={language === 'vi' ? 'Luyện tập có chấm điểm' : 'Scored student practice'}
        description={language === 'vi' ? 'Tạo bài luyện tập từ ngân hàng câu hỏi, có đồng hồ, phản hồi tức thì, xem lại đáp án và xuất báo cáo sau khi làm bài.' : 'Build timed practice from the question bank with instant feedback, review mode and report export.'}
        primary={{ label: language === 'vi' ? 'Thiết lập bài luyện tập' : 'Set up practice', onClick: () => window.scrollTo({ top: 520, behavior: 'smooth' }) }}
        secondary={{ label: language === 'vi' ? 'Mở thư viện' : 'Open library', onClick: () => (window.location.hash = '#/library') }}
        stats={[
          { label: language === 'vi' ? 'câu hỏi hiện có' : 'questions ready', value: bank.length, tone: 'blue' },
          { label: language === 'vi' ? 'phù hợp bộ lọc' : 'matching filter', value: filtered.length, tone: 'green' },
          { label: language === 'vi' ? 'chế độ' : 'mode', value: stage === 'setup' ? (language === 'vi' ? 'Thiết lập' : 'Setup') : (language === 'vi' ? 'Làm bài' : 'Live'), tone: 'orange' },
        ]}
        tiles={[
          { icon: '⏱️', title: language === 'vi' ? 'Timed practice' : 'Timed practice', text: language === 'vi' ? 'Cài giây mỗi câu và tự động chấm điểm.' : 'Set seconds per question with auto scoring.', tone: 'orange' },
          { icon: '🧾', title: language === 'vi' ? 'Phản hồi tức thì' : 'Instant feedback', text: language === 'vi' ? 'Hiện giải thích và rà soát ngay sau mỗi câu.' : 'Show explanations and feedback right after each answer.', tone: 'green' },
          { icon: '📈', title: language === 'vi' ? 'Báo cáo kết quả' : 'Result reports', text: language === 'vi' ? 'Xuất báo cáo, CSV và lưu lịch sử làm bài.' : 'Export reports, CSV files and keep practice history.', tone: 'blue' },
        ]}
        accent="green"
        icon="🎯"
      />

      {stage === 'setup' && (
        <section className="practice-grid">
          <AICopilotPanel
            language={language}
            apiKey={apiKey}
            aiModel={aiModel}
            hasApiKey={hasApiKey}
            title={language === 'vi' ? 'AI tạo bài luyện tập' : 'AI Practice Builder'}
            description={language === 'vi' ? 'Sinh câu hỏi luyện tập và đưa vào ngân hàng để học sinh làm ngay.' : 'Generate practice questions and add them to the bank for immediate student practice.'}
            task="Create student practice MCQs for timed self-study."
            defaultInstruction="Create 20 B2 multiple-choice practice questions about Past Simple vs Past Continuous. Include answer key and explanations."
            defaultCount={20}
            outputFormat="Use numbered MCQ format: 1. Question
A. option
B. option
C. option
D. option
Answer: A
Explanation: short explanation."
            applyLabel={language === 'vi' ? 'Đưa vào luyện tập' : 'Add to practice bank'}
            onApply={(text, meta) => { const added = addQuestionsFromTextToBank(text, { source: 'AI Practice Builder', level: meta.level, topic: meta.instruction }); setBank(loadBank()); setQuery('AI Practice Builder'); showToast(language === 'vi' ? `Đã thêm ${added.length} câu. Có thể bắt đầu luyện tập.` : `Added ${added.length} questions. Ready to start practice.`); }}
          />

          <article className="panel builder-panel">
            <h2>2. {language === 'vi' ? 'Thiết lập bài luyện tập' : 'Practice settings'}</h2>
            <label>{language === 'vi' ? 'Tên bài luyện tập' : 'Practice title'}</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
            <div className="two-fields">
              <div><label>Level</label><select value={level} onChange={(e) => setLevel(e.target.value)}>{levels.map((item) => <option key={item}>{item}</option>)}</select></div>
              <div><label>{language === 'vi' ? 'Số câu' : 'Questions'}</label><input type="number" min="1" max="200" value={count} onChange={(e) => setCount(Number(e.target.value) || 1)} /></div>
            </div>
            <div className="two-fields">
              <div><label>{language === 'vi' ? 'Giây/câu' : 'Seconds/question'}</label><input type="number" min="5" max="300" value={secondsPerQuestion} onChange={(e) => setSecondsPerQuestion(Number(e.target.value) || 30)} /></div>
              <div><label>{language === 'vi' ? 'Tìm kiếm' : 'Search'}</label><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="word form, past simple..." /></div>
            </div>
            <label className="check-line"><input type="checkbox" checked={shuffleQuestions} onChange={(e) => setShuffleQuestions(e.target.checked)} /> {language === 'vi' ? 'Đảo thứ tự câu hỏi' : 'Shuffle questions'}</label>
            <label className="check-line"><input type="checkbox" checked={shuffleOptions} onChange={(e) => setShuffleOptions(e.target.checked)} /> {language === 'vi' ? 'Đảo phương án A-D' : 'Shuffle options'}</label>
            <label className="check-line"><input type="checkbox" checked={showInstantFeedback} onChange={(e) => setShowInstantFeedback(e.target.checked)} /> {language === 'vi' ? 'Hiện phản hồi nhanh sau mỗi câu' : 'Show quick feedback after each answer'}</label>
            <div className="hint-box"><strong>{filtered.length}</strong> {language === 'vi' ? 'câu phù hợp trong ngân hàng.' : 'matching questions in your bank.'}</div>
            <button className="primary full" onClick={startPractice} disabled={!filtered.length}>{language === 'vi' ? 'Bắt đầu luyện tập' : 'Start practice'}</button>
            {!bank.length && <p className="muted-line">{language === 'vi' ? 'Chưa có ngân hàng câu hỏi. Vào Thư viện để nhập câu hỏi hoặc dùng AI tạo nội dung rồi đưa vào ngân hàng.' : 'Your question bank is empty. Import questions in Library or generate AI content and send it to the bank.'}</p>}
          </article>

          <article className="panel preview-panel">
            <div className="preview-head"><div><span className="eyebrow">3. Preview</span><h2>{language === 'vi' ? 'Câu hỏi sẽ được chọn' : 'Questions to use'}</h2></div></div>
            <div className="practice-preview-list">
              {filtered.slice(0, 8).map((item, index) => (
                <div className="practice-preview-item" key={item.id || index}>
                  <strong>{index + 1}. {item.question}</strong>
                  <small>{item.level || 'Level'} · {item.source || item.topic || 'Question bank'}</small>
                </div>
              ))}
              {!filtered.length && <div className="empty-state"><p>{language === 'vi' ? 'Không có câu hỏi phù hợp.' : 'No matching questions.'}</p></div>}
            </div>
          </article>
        </section>
      )}

      {stage === 'running' && current && (
        <section className="panel practice-player">
          <div className="practice-topline">
            <div>
              <span className="eyebrow">{currentIndex + 1}/{session.length}</span>
              <h2>{title}</h2>
            </div>
            <strong className={timeLeft <= 5 ? 'timer danger-time' : 'timer'}>{timeLeft}s</strong>
          </div>
          <div className="practice-progress"><span style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }} /></div>
          <article className="practice-question-card">
            <h1>{current.question}</h1>
            <div className="practice-options">
              {current.options.map((option, optionIndex) => {
                const isChosen = locked && results[results.length - 1]?.choiceText === option.text;
                const isCorrect = locked && current.correctText.toLowerCase() === option.text.toLowerCase();
                return (
                  <button
                    key={option.id}
                    className={`${isChosen ? 'chosen' : ''} ${isCorrect ? 'correct' : ''}`}
                    onClick={() => chooseAnswer(option.text)}
                    disabled={locked}
                  >
                    <span>{String.fromCharCode(65 + optionIndex)}</span>
                    <strong>{option.text}</strong>
                  </button>
                );
              })}
            </div>
            {locked && showInstantFeedback && (
              <div className="answer-line">
                <strong>{results[results.length - 1]?.isCorrect ? (language === 'vi' ? 'Đúng!' : 'Correct!') : (language === 'vi' ? 'Chưa đúng.' : 'Not quite.')}</strong>
                {' '}{language === 'vi' ? 'Đáp án:' : 'Answer:'} {current.correctText}
              </div>
            )}
          </article>
          <div className="preview-actions wrap-actions modal-actions">
            <button onClick={() => finishPractice(results)}>{language === 'vi' ? 'Kết thúc sớm' : 'Finish now'}</button>
            <button className="danger-btn" onClick={() => setStage('setup')}>{language === 'vi' ? 'Thoát' : 'Exit'}</button>
          </div>
        </section>
      )}

      {stage === 'results' && (
        <section className="practice-results">
          <article className="panel result-summary">
            <span className="eyebrow">3. Score Report</span>
            <h1>{correctCount}/{results.length}</h1>
            <p>{language === 'vi' ? `Điểm số: ${percent}%` : `Score: ${percent}%`}</p>
            <div className="preview-actions wrap-actions">
              <button className="primary" onClick={() => setStage('setup')}>{language === 'vi' ? 'Tạo bài khác' : 'New practice'}</button>
              <button onClick={saveReport}>{language === 'vi' ? 'Lưu thư viện' : 'Save report'}</button>
              <button onClick={() => navigator.clipboard.writeText(reportText).then(() => showToast(language === 'vi' ? 'Đã copy báo cáo.' : 'Copied report.'))}>Copy</button>
              <button onClick={() => downloadFile(`${slugify(title)}-practice-report.txt`, reportText)}>TXT</button>
              <button onClick={() => downloadFile(`${slugify(title)}-practice-report.csv`, reportCsv, 'text/csv;charset=utf-8')}>CSV</button>
            </div>
          </article>
          <div className="library-list compact-list">
            {results.map((item, index) => (
              <article className={`question-row result-row ${item.isCorrect ? 'ok' : 'wrong'}`} key={item.sessionId}>
                <div>
                  <strong>{index + 1}. {item.question}</strong>
                  <small>{item.level || ''} · {item.source || item.topic || 'Question bank'}</small>
                  <ol type="A">
                    {(item.options || []).map((option) => <li key={option.id}>{option.text}</li>)}
                  </ol>
                  <p><b>{language === 'vi' ? 'Bạn chọn:' : 'Your answer:'}</b> {item.choiceText || '—'}</p>
                  <p><b>{language === 'vi' ? 'Đáp án:' : 'Answer:'}</b> {item.correctText || '—'}</p>
                  {item.explanation && <p><b>{language === 'vi' ? 'Giải thích:' : 'Explanation:'}</b> {item.explanation}</p>}
                </div>
                <span className="result-pill">{item.isCorrect ? '✓' : '×'}</span>
              </article>
            ))}
          </div>
        </section>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
