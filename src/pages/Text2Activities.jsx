import React, { useMemo, useState } from 'react';
import {
  ACTIVITY_TEMPLATES,
  SAMPLE_CONTENT,
  buildStandaloneHtml,
  buildTeacherText,
  downloadFile,
  parseActivity,
  seededShuffle,
  slugify,
} from '../utils/activityEngine.js';
import { generateActivityWithGemini } from '../utils/gemini.js';
import { addHistoryEntry, addQuestionsFromActivity, exportAsWord } from '../utils/library.js';

function useToast() {
  const [message, setMessage] = useState('');
  const show = (text) => {
    setMessage(text);
    window.clearTimeout(show.timer);
    show.timer = window.setTimeout(() => setMessage(''), 2200);
  };
  return [message, show];
}

function QuizPreview({ activity, language }) {
  const [answers, setAnswers] = useState({});
  const correct = Object.entries(answers).filter(([index, answerIndex]) => activity.questions[Number(index)].answerIndex === answerIndex).length;

  return (
    <div className="activity-stack">
      {activity.questions.map((question, index) => {
        const chosen = answers[index];
        return (
          <article className="activity-card" key={question.id}>
            <div className="question-topline">
              <span>{language === 'vi' ? 'Câu' : 'Question'} {index + 1}</span>
              {chosen !== undefined && <strong className={chosen === question.answerIndex ? 'good-text' : 'bad-text'}>{chosen === question.answerIndex ? 'Correct' : 'Try again'}</strong>}
            </div>
            <h3>{question.question}</h3>
            <div className="option-grid">
              {question.options.map((option, optionIndex) => {
                const isChosen = chosen === optionIndex;
                const isCorrect = question.answerIndex === optionIndex;
                const cls = isChosen ? (isCorrect ? 'option ok' : 'option bad') : 'option';
                return (
                  <button key={option} className={cls} onClick={() => setAnswers((prev) => ({ ...prev, [index]: optionIndex }))}>
                    <span>{String.fromCharCode(65 + optionIndex)}</span>
                    {option}
                  </button>
                );
              })}
            </div>
            {chosen !== undefined && (
              <p className="feedback-line">
                {chosen === question.answerIndex
                  ? (language === 'vi' ? 'Chính xác.' : 'Correct.')
                  : `${language === 'vi' ? 'Đáp án đúng' : 'Correct answer'}: ${String.fromCharCode(65 + question.answerIndex)}. ${question.options[question.answerIndex]}`}
                {question.explanation ? ` — ${question.explanation}` : ''}
              </p>
            )}
          </article>
        );
      })}
      <div className="score-strip">
        <strong>{language === 'vi' ? 'Điểm' : 'Score'}: {correct}/{activity.questions.length}</strong>
        <button className="ghost" onClick={() => setAnswers({})}>{language === 'vi' ? 'Làm lại' : 'Reset'}</button>
      </div>
    </div>
  );
}

function MatchPreview({ activity, language }) {
  const definitions = useMemo(() => seededShuffle(activity.pairs.map((pair) => pair.right), activity.pairs.map((p) => p.right).join('|')), [activity]);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState({});
  const matched = Object.values(result).filter(Boolean).length;

  const pickDefinition = (definition) => {
    if (selected === null) return;
    const pair = activity.pairs[selected];
    const ok = pair.right === definition;
    setResult((prev) => ({ ...prev, [selected]: ok }));
    setSelected(null);
  };

  return (
    <div className="match-layout">
      <div className="match-column">
        <h3>{language === 'vi' ? 'Thuật ngữ' : 'Terms'}</h3>
        {activity.pairs.map((pair, index) => (
          <button
            key={pair.id}
            className={`match-chip ${selected === index ? 'selected' : ''} ${result[index] === true ? 'ok' : ''} ${result[index] === false ? 'bad' : ''}`}
            onClick={() => setSelected(index)}
          >
            {pair.left}
          </button>
        ))}
      </div>
      <div className="match-column">
        <h3>{language === 'vi' ? 'Nghĩa / định nghĩa' : 'Definitions'}</h3>
        {definitions.map((definition) => (
          <button key={definition} className="match-chip" onClick={() => pickDefinition(definition)}>{definition}</button>
        ))}
      </div>
      <div className="score-strip span-two">
        <strong>{language === 'vi' ? 'Đã nối đúng' : 'Matched'}: {matched}/{activity.pairs.length}</strong>
        <span>{selected === null ? (language === 'vi' ? 'Chọn một thuật ngữ trước.' : 'Choose a term first.') : (language === 'vi' ? 'Bây giờ chọn nghĩa đúng.' : 'Now choose the correct definition.')}</span>
      </div>
    </div>
  );
}

function PairsPreview({ activity, language }) {
  const cards = useMemo(() => seededShuffle(activity.pairs.flatMap((pair, index) => [
    { id: `${pair.id}-a`, pairIndex: index, text: pair.left },
    { id: `${pair.id}-b`, pairIndex: index, text: pair.right },
  ]), activity.pairs.map((pair) => pair.left + pair.right).join('|')), [activity]);
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState([]);
  const [moves, setMoves] = useState(0);

  const flip = (cardIndex) => {
    if (done.includes(cardIndex) || open.includes(cardIndex) || open.length >= 2) return;
    const nextOpen = [...open, cardIndex];
    setOpen(nextOpen);
    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextOpen;
      if (cards[a].pairIndex === cards[b].pairIndex) {
        setTimeout(() => {
          setDone((prev) => [...prev, a, b]);
          setOpen([]);
        }, 350);
      } else {
        setTimeout(() => setOpen([]), 850);
      }
    }
  };

  return (
    <div className="activity-stack">
      <div className="pairs-grid">
        {cards.map((card, index) => {
          const revealed = open.includes(index) || done.includes(index);
          return (
            <button key={card.id} className={`pair-card ${revealed ? 'revealed' : ''} ${done.includes(index) ? 'ok' : ''}`} onClick={() => flip(index)}>
              {revealed ? card.text : '?'}
            </button>
          );
        })}
      </div>
      <div className="score-strip">
        <strong>{language === 'vi' ? 'Số lượt' : 'Moves'}: {moves}</strong>
        <span>{language === 'vi' ? 'Cặp đã tìm' : 'Pairs found'}: {done.length / 2}/{activity.pairs.length}</span>
      </div>
    </div>
  );
}

function CardsPreview({ activity, language }) {
  const [index, setIndex] = useState(0);
  const current = activity.prompts[index];
  return (
    <div className="speaking-stage">
      <div className="big-card">
        <span>{language === 'vi' ? 'Thẻ speaking' : 'Speaking card'} {index + 1}/{activity.prompts.length}</span>
        <h2>{current.text}</h2>
      </div>
      <div className="preview-actions centered">
        <button onClick={() => setIndex((index + 1) % activity.prompts.length)}>{language === 'vi' ? 'Tiếp theo' : 'Next'}</button>
        <button onClick={() => setIndex(Math.floor(Math.random() * activity.prompts.length))}>Random</button>
        <button onClick={() => setIndex(0)}>{language === 'vi' ? 'Về đầu' : 'First'}</button>
      </div>
    </div>
  );
}

function BoxPreview({ activity, language }) {
  const [opened, setOpened] = useState({});
  return (
    <div className="activity-stack">
      <div className="box-grid">
        {activity.boxes.map((box, index) => (
          <button key={box.id} className={`mystery-box ${opened[index] ? 'opened' : ''}`} onClick={() => setOpened((prev) => ({ ...prev, [index]: true }))}>
            {opened[index] ? (
              <>
                {box.points !== null && <strong>{box.points} pts</strong>}
                <span>{box.text}</span>
              </>
            ) : (
              <>
                <strong>{index + 1}</strong>
                <span>{language === 'vi' ? 'Mở hộp' : 'Open'}</span>
              </>
            )}
          </button>
        ))}
      </div>
      <button className="ghost" onClick={() => setOpened({})}>{language === 'vi' ? 'Đóng tất cả' : 'Reset boxes'}</button>
    </div>
  );
}

function SortPreview({ activity, language }) {
  const [bank, setBank] = useState(activity.items);
  const [selected, setSelected] = useState(null);
  const [drops, setDrops] = useState(() => Object.fromEntries(activity.categories.map((category) => [category, []])));
  const [score, setScore] = useState(null);

  const moveToCategory = (category, itemId = selected) => {
    if (!itemId) return;
    const item = bank.find((entry) => entry.id === itemId);
    if (!item) return;
    setDrops((prev) => ({ ...prev, [category]: [...prev[category], item] }));
    setBank((prev) => prev.filter((entry) => entry.id !== itemId));
    setSelected(null);
    setScore(null);
  };

  const reset = () => {
    setBank(activity.items);
    setDrops(Object.fromEntries(activity.categories.map((category) => [category, []])));
    setSelected(null);
    setScore(null);
  };

  const check = () => {
    const placed = Object.entries(drops).flatMap(([category, items]) => items.map((item) => ({ ...item, placed: category })));
    const right = placed.filter((item) => item.category === item.placed).length;
    setScore({ right, total: activity.items.length });
  };

  return (
    <div className="activity-stack">
      <div className="bank-panel">
        <h3>{language === 'vi' ? 'Kho item' : 'Item bank'}</h3>
        <div className="tag-bank">
          {bank.map((item) => (
            <button key={item.id} className={selected === item.id ? 'tag selected' : 'tag'} draggable onDragStart={(event) => event.dataTransfer.setData('text/plain', item.id)} onClick={() => setSelected(item.id)}>
              {item.text}
            </button>
          ))}
        </div>
        <small>{language === 'vi' ? 'Bấm item rồi bấm nhóm, hoặc kéo thả vào nhóm.' : 'Click an item then a group, or drag and drop.'}</small>
      </div>
      <div className="sort-grid">
        {activity.categories.map((category) => (
          <div key={category} className="sort-drop" onClick={() => moveToCategory(category)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); moveToCategory(category, event.dataTransfer.getData('text/plain')); }}>
            <h3>{category}</h3>
            <div className="tag-bank">
              {drops[category].map((item) => <span key={item.id} className="tag placed">{item.text}</span>)}
            </div>
          </div>
        ))}
      </div>
      <div className="score-strip">
        <div className="preview-actions">
          <button onClick={check}>{language === 'vi' ? 'Kiểm tra' : 'Check'}</button>
          <button onClick={reset}>{language === 'vi' ? 'Làm lại' : 'Reset'}</button>
        </div>
        {score && <strong>{language === 'vi' ? 'Điểm' : 'Score'}: {score.right}/{score.total}</strong>}
      </div>
    </div>
  );
}

function UnjumblePreview({ activity, language }) {
  const [built, setBuilt] = useState({});
  const [used, setUsed] = useState({});
  const [feedback, setFeedback] = useState({});

  const addWord = (sentenceIndex, wordIndex, word) => {
    const key = `${sentenceIndex}-${wordIndex}`;
    if (used[key]) return;
    setBuilt((prev) => ({ ...prev, [sentenceIndex]: [...(prev[sentenceIndex] || []), word] }));
    setUsed((prev) => ({ ...prev, [key]: true }));
  };

  const resetSentence = (sentenceIndex) => {
    setBuilt((prev) => ({ ...prev, [sentenceIndex]: [] }));
    setFeedback((prev) => ({ ...prev, [sentenceIndex]: '' }));
    setUsed((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => !key.startsWith(`${sentenceIndex}-`))));
  };

  const check = (sentenceIndex) => {
    const answer = (built[sentenceIndex] || []).join(' ');
    const correct = answer === activity.sentences[sentenceIndex].text;
    setFeedback((prev) => ({ ...prev, [sentenceIndex]: correct ? 'correct' : activity.sentences[sentenceIndex].text }));
  };

  return (
    <div className="activity-stack">
      {activity.sentences.map((sentence, sentenceIndex) => (
        <article className="activity-card" key={sentence.id}>
          <div className="question-topline"><span>{language === 'vi' ? 'Câu' : 'Sentence'} {sentenceIndex + 1}</span></div>
          <div className="tag-bank">
            {sentence.words.map((word, wordIndex) => {
              const key = `${sentenceIndex}-${wordIndex}`;
              return <button key={key} disabled={used[key]} className="tag" onClick={() => addWord(sentenceIndex, wordIndex, word)}>{word}</button>;
            })}
          </div>
          <div className="answer-line">{(built[sentenceIndex] || []).join(' ') || (language === 'vi' ? 'Bấm các từ để xếp câu...' : 'Click words to build the sentence...')}</div>
          <div className="preview-actions">
            <button onClick={() => check(sentenceIndex)}>{language === 'vi' ? 'Kiểm tra' : 'Check'}</button>
            <button onClick={() => resetSentence(sentenceIndex)}>{language === 'vi' ? 'Làm lại' : 'Reset'}</button>
          </div>
          {feedback[sentenceIndex] && <p className={feedback[sentenceIndex] === 'correct' ? 'good-text' : 'bad-text'}>{feedback[sentenceIndex] === 'correct' ? (language === 'vi' ? 'Chính xác.' : 'Correct.') : `${language === 'vi' ? 'Đáp án' : 'Answer'}: ${feedback[sentenceIndex]}`}</p>}
        </article>
      ))}
    </div>
  );
}

function WordsearchPreview({ activity, language }) {
  const [found, setFound] = useState({});
  return (
    <div className="wordsearch-layout">
      <div className="letter-grid" style={{ gridTemplateColumns: `repeat(${activity.grid.length}, 1fr)` }}>
        {activity.grid.flat().map((letter, index) => <span key={`${letter}-${index}`}>{letter}</span>)}
      </div>
      <div className="word-list">
        <h3>{language === 'vi' ? 'Từ cần tìm' : 'Words to find'}</h3>
        {activity.entries.map((entry) => (
          <button key={entry.word} className={found[entry.word] ? 'word-clue done' : 'word-clue'} onClick={() => setFound((prev) => ({ ...prev, [entry.word]: !prev[entry.word] }))}>
            <strong>{entry.word}</strong>
            {entry.clue && <span>{entry.clue}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

function ActivityPreview({ selected, activity, language }) {
  if (selected === 'quiz') return <QuizPreview activity={activity} language={language} />;
  if (selected === 'match') return <MatchPreview activity={activity} language={language} />;
  if (selected === 'pairs') return <PairsPreview activity={activity} language={language} />;
  if (selected === 'cards') return <CardsPreview activity={activity} language={language} />;
  if (selected === 'box') return <BoxPreview activity={activity} language={language} />;
  if (selected === 'sort') return <SortPreview activity={activity} language={language} />;
  if (selected === 'unjumble') return <UnjumblePreview activity={activity} language={language} />;
  if (selected === 'wordsearch') return <WordsearchPreview activity={activity} language={language} />;
  return null;
}

export default function Text2Activities({ tool, language, apiKey, aiModel, hasApiKey }) {
  const [selected, setSelected] = useState('quiz');
  const [title, setTitle] = useState('Past Simple vs Past Continuous');
  const [content, setContent] = useState(SAMPLE_CONTENT.quiz);
  const [toast, showToast] = useToast();
  const [aiTopic, setAiTopic] = useState('Past Simple vs Past Continuous for grade 12 students');
  const [aiSource, setAiSource] = useState('');
  const [aiLevel, setAiLevel] = useState('B2-C1');
  const [aiCount, setAiCount] = useState(8);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [liveFullscreen, setLiveFullscreen] = useState(false);
  const template = ACTIVITY_TEMPLATES.find((item) => item.id === selected) || ACTIVITY_TEMPLATES[0];
  const parsed = useMemo(() => parseActivity(selected, content), [selected, content]);
  const activity = parsed.data;

  const changeTemplate = (id) => {
    setSelected(id);
    setContent(SAMPLE_CONTENT[id] || '');
  };

  const copyTeacherText = async () => {
    const text = buildTeacherText(title, selected, activity);
    try {
      await navigator.clipboard.writeText(text);
      showToast(language === 'vi' ? 'Đã copy nội dung giáo viên.' : 'Teacher text copied.');
    } catch {
      showToast(language === 'vi' ? 'Không copy được trên trình duyệt này.' : 'Copy failed in this browser.');
    }
  };

  const exportHtml = () => {
    const html = buildStandaloneHtml({ title, templateId: selected, activity });
    downloadFile(`${slugify(title)}-${selected}.html`, html, 'text/html;charset=utf-8');
  };

  const exportJson = () => {
    downloadFile(`${slugify(title)}-${selected}.json`, JSON.stringify({ title, template: selected, activity }, null, 2), 'application/json;charset=utf-8');
  };

  const exportWord = () => {
    exportAsWord(title, buildTeacherText(title, selected, activity));
  };

  const saveActivity = () => {
    const text = buildTeacherText(title, selected, activity);
    addHistoryEntry({
      kind: 'activity',
      toolSlug: 'text2activities',
      toolTitle: 'Text2Activities',
      title,
      content: text,
      level: aiLevel,
      itemCount: content.split('\n').filter((line) => line.trim()).length,
      template: selected,
      tags: [selected, aiLevel],
      template: selected,
      activityData: { template: selected, title, content, activity },
    });
    const added = selected === 'quiz' ? addQuestionsFromActivity(activity, { source: title, level: aiLevel, topic: selected }) : [];
    showToast(language === 'vi' ? `Đã lưu vào thư viện${added.length ? ` và thêm ${added.length} câu vào ngân hàng` : ''}.` : `Saved to library${added.length ? ` and added ${added.length} questions to bank` : ''}.`);
  };

  const generateWithAi = async () => {
    setAiError('');
    if (!hasApiKey) {
      setAiError(language === 'vi' ? 'Chưa có AI provider. Vào Settings để cấu hình provider/API key trước.' : 'Missing AI provider. Configure a provider/API key in Settings first.');
      return;
    }
    setAiLoading(true);
    try {
      const result = await generateActivityWithGemini({
        apiKey,
        model: aiModel,
        templateId: selected,
        topic: aiTopic,
        sourceText: aiSource,
        level: aiLevel,
        itemCount: aiCount,
        language,
      });
      setTitle(result.title || title);
      setContent(result.content || '');
      addHistoryEntry({
        kind: 'activity-ai-draft',
        toolSlug: 'text2activities',
        toolTitle: 'Text2Activities',
        title: result.title || title,
        content: result.content || '',
        level: aiLevel,
        itemCount: aiCount,
        template: selected,
        tags: [selected, aiLevel],
        template: selected,
        activityData: { template: selected, title: result.title || title, content: result.content || '' },
      });
      showToast(language === 'vi' ? 'AI đã tạo hoạt động và lưu bản nháp vào thư viện.' : 'AI activity generated and draft saved to library.');
    } catch (err) {
      setAiError(err.message || String(err));
    } finally {
      setAiLoading(false);
    }
  };


  const toolTitle = language === 'vi' ? tool.titleVi || tool.title : tool.title;
  const toolDesc = language === 'vi' ? tool.descVi || tool.desc : tool.desc;

  return (
    <div className="page tool-page text2activities-page">
      <button className="back-btn" onClick={() => window.history.back()}>← {language === 'vi' ? 'Quay lại' : 'Back'}</button>
      <section className="tool-hero panel">
        <div>
          <span className="eyebrow">V1.0 · AI Activities + Games + Library + Practice</span>
          <h1><span>{tool.icon}</span> {toolTitle}</h1>
          <p>{toolDesc} {language === 'vi' ? 'Bản V1.0 có thể tạo nội dung bằng AI, lưu thư viện, đưa vào ngân hàng câu hỏi và dùng cho game/đề kiểm tra/luyện tập.' : 'V1.0 can generate with AI, save to the library, build a question bank and reuse content in games, tests and practice.'}</p>
        </div>
        <div className="tool-state">
          <span>⚡ Offline</span>
          <span>✨ AI Ready</span>
          <span>{hasApiKey ? '🔐 API OK' : '🔑 Optional API'}</span>
        </div>
      </section>

      <section className="panel ai-activity-panel">
        <div className="preview-head">
          <div>
            <span className="eyebrow">AI Generator</span>
            <h2>{language === 'vi' ? 'Tạo dữ liệu hoạt động bằng Gemini' : 'Generate activity data with Gemini'}</h2>
          </div>
          <div className="tool-state compact-state">
            <span>{aiModel || 'gemini-3.5-flash'}</span>
            <span>{hasApiKey ? 'API OK' : 'No API Key'}</span>
          </div>
        </div>
        <div className="ai-inline-grid">
          <div>
            <label>{language === 'vi' ? 'Chủ điểm / yêu cầu' : 'Topic / instruction'}</label>
            <input value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} placeholder="Past Simple vs Past Continuous" />
          </div>
          <div>
            <label>Level</label>
            <select value={aiLevel} onChange={(e) => setAiLevel(e.target.value)}>
              <option>A2-B1</option>
              <option>B1-B2</option>
              <option>B2-C1</option>
              <option>C1</option>
              <option>THPT</option>
            </select>
          </div>
          <div>
            <label>{language === 'vi' ? 'Số item' : 'Items'}</label>
            <input type="number" min="1" max="50" value={aiCount} onChange={(e) => setAiCount(Number(e.target.value) || 1)} />
          </div>
        </div>
        <label>{language === 'vi' ? 'Nội dung nguồn tuỳ chọn' : 'Optional source text'}</label>
        <textarea value={aiSource} onChange={(e) => setAiSource(e.target.value)} rows={4} placeholder={language === 'vi' ? 'Dán từ vựng, đoạn văn hoặc yêu cầu cụ thể nếu có...' : 'Paste vocabulary, a reading text, or detailed requirements if needed...'} />
        <div className="input-actions">
          <button className="primary" onClick={generateWithAi} disabled={aiLoading}>{aiLoading ? (language === 'vi' ? 'Đang tạo...' : 'Generating...') : (language === 'vi' ? '✨ Tạo bằng AI' : '✨ Generate with AI')}</button>
          {!hasApiKey && <button className="secondary" onClick={() => (window.location.hash = '#/settings')}>{language === 'vi' ? 'Nhập API key' : 'Add API key'}</button>}
        </div>
        {aiError && <p className="error-box">⚠️ {aiError}</p>}
      </section>

      <section className="builder-grid">
        <div className="panel builder-panel sticky-builder">
          <h2>1. {language === 'vi' ? 'Chọn template' : 'Choose template'}</h2>
          <div className="template-grid compact">
            {ACTIVITY_TEMPLATES.map((tpl) => (
              <button key={tpl.id} className={selected === tpl.id ? 'template active' : 'template'} onClick={() => changeTemplate(tpl.id)}>
                <span>{tpl.icon}</span>
                <strong>{tpl.title}</strong>
                <small>{language === 'vi' ? tpl.descVi : tpl.desc}</small>
              </button>
            ))}
          </div>
          <div className="hint-box">
            <strong>{language === 'vi' ? 'Cách nhập:' : 'Input format:'}</strong>{' '}
            {language === 'vi' ? template.hintVi : template.hint}
          </div>
        </div>

        <div className="panel builder-panel">
          <h2>2. {language === 'vi' ? 'Nội dung của bạn' : 'Your content'}</h2>
          <label>{language === 'vi' ? 'Tiêu đề hoạt động' : 'Activity title'}</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
          <label>{language === 'vi' ? 'Dữ liệu đầu vào' : 'Input data'}</label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={16} />
          <div className="input-actions">
            <button className="secondary" onClick={() => setContent(SAMPLE_CONTENT[selected] || '')}>{language === 'vi' ? 'Nạp mẫu' : 'Load sample'}</button>
            <button className="secondary" onClick={() => setContent('')}>{language === 'vi' ? 'Xoá' : 'Clear'}</button>
          </div>
          <div className="mini-stats">
            <span>{language === 'vi' ? 'Dòng' : 'Lines'}: {content.split('\n').filter((line) => line.trim()).length}</span>
            <span>{language === 'vi' ? 'Template' : 'Template'}: {template.title}</span>
          </div>
        </div>
      </section>

      <section className="panel preview-panel">
        <div className="preview-head">
          <div>
            <span className="eyebrow">3. {language === 'vi' ? 'Hoạt động tương tác' : 'Interactive Preview'}</span>
            <h2>{title || 'My Activity'}</h2>
          </div>
          <div className="preview-actions">
            <button className="primary" onClick={() => setLiveFullscreen(true)}>{language === 'vi' ? 'Dạy trực tiếp' : 'Live play'}</button>
            <button onClick={copyTeacherText}>{language === 'vi' ? 'Copy đáp án' : 'Copy key'}</button>
            <button onClick={saveActivity}>{language === 'vi' ? 'Lưu thư viện' : 'Save'}</button>
            <button onClick={exportHtml}>{language === 'vi' ? 'Xuất HTML' : 'Export HTML'}</button>
            <button onClick={exportWord}>Word .doc</button>
            <button onClick={exportJson}>JSON</button>
            <button onClick={() => window.print()}>{language === 'vi' ? 'In' : 'Print'}</button>
          </div>
        </div>

        {!parsed.ok ? (
          <div className="empty-state"><p>{language === 'vi' ? 'Nhập nội dung để tạo hoạt động.' : 'Enter content to generate an activity.'}</p></div>
        ) : (
          <ActivityPreview selected={selected} activity={activity} language={language} />
        )}
      </section>

      {liveFullscreen && (
        <div className="live-fullscreen">
          <div className="live-fullscreen-head">
            <div><span className="eyebrow">Live Classroom Mode</span><h2>{title}</h2></div>
            <button className="primary" onClick={() => setLiveFullscreen(false)}>× {language === 'vi' ? 'Đóng' : 'Close'}</button>
          </div>
          <ActivityPreview selected={selected} activity={activity} language={language} />
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
