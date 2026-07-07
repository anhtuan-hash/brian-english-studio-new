import React, { useEffect, useMemo, useState } from 'react';
import SectionHeader from '../components/SectionHeader.jsx';
import LiveActivityPlayer from '../components/LiveActivityPlayer.jsx';
import AICopilotPanel from '../components/AICopilotPanel.jsx';
import {
  BANK_KEY,
  HISTORY_KEY,
  PROMPTS_KEY,
  addBankItems,
  addQuestionsFromTextToBank,
  bankToText,
  clearList,
  deleteFromList,
  downloadFile,
  exportAsHtml,
  exportAsWord,
  exportJson,
  loadBank,
  loadHistory,
  loadPrompts,
  parseMcqFromText,
  readList,
  savePromptEntry,
  slugify,
  writeList,
} from '../utils/library.js';

function useLibraryData() {
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((value) => value + 1);
  useEffect(() => {
    const onUpdate = () => refresh();
    window.addEventListener('bet-library-updated', onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener('bet-library-updated', onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, []);
  return {
    version,
    refresh,
    history: loadHistory(),
    prompts: loadPrompts(),
    bank: loadBank(),
  };
}

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));
  } catch {
    return iso || '';
  }
}

function copyText(text, afterCopy) {
  navigator.clipboard.writeText(text || '').then(afterCopy).catch(afterCopy);
}

const LIBRARY_HERO_SPOTLIGHTS = [
  {
    id: 'prompts',
    icon: '💬',
    titleVi: 'Prompt mẫu',
    title: 'Prompt sets',
    descVi: 'Xây kho prompt tái sử dụng cho nhiều nhiệm vụ khác nhau.',
    desc: 'Build reusable prompt collections for multiple tasks.',
    tone: 'violet',
  },
  {
    id: 'history',
    icon: '🕘',
    titleVi: 'Lịch sử output',
    title: 'Output history',
    descVi: 'Xem lại và tái sử dụng các nội dung AI đã tạo bất cứ lúc nào.',
    desc: 'Review and reuse your AI-generated outputs anytime.',
    tone: 'mint',
  },
];

const LIBRARY_HERO_QUICK_ITEMS = [
  {
    id: 'prompts',
    icon: '💬',
    titleVi: 'Prompt mẫu',
    title: 'Prompt sets',
    descVi: 'Quản lý và tái sử dụng bộ prompt đã lưu.',
    desc: 'Manage and reuse prompt collections.',
    tone: 'violet',
  },
  {
    id: 'history',
    icon: '🕘',
    titleVi: 'Lịch sử output',
    title: 'Output history',
    descVi: 'Mở lại và dạy nhanh từ nội dung đã tạo.',
    desc: 'Open and reuse generated outputs quickly.',
    tone: 'mint',
  },
  {
    id: 'bank',
    icon: '📒',
    titleVi: 'Ngân hàng câu hỏi',
    title: 'Question bank',
    descVi: 'Lưu trữ và tổ chức câu hỏi để kiểm tra, luyện tập.',
    desc: 'Store and organize questions for tests and practice.',
    tone: 'gold',
  },
];

function LibraryHeroIllustration({ language }) {
  return (
    <div className="library-hero-illustration" aria-hidden="true">
      <span className="library-hero-orbit one" />
      <span className="library-hero-orbit two" />
      <span className="library-hero-cube cube-a" />
      <span className="library-hero-cube cube-b" />
      <span className="library-hero-cube cube-c" />
      <span className="library-hero-cube cube-d" />

      <div className="library-iso-center">
        <div className="library-screen-header">
          <img src="/logo-brian-english.png" alt="" />
          <strong>{language === 'vi' ? 'Thư viện giáo viên' : 'Teacher Library'}</strong>
          <span>×</span>
        </div>
        <div className="library-search-row" />
        <div className="library-screen-body">
          <div className="library-sidebar-col">
            <i /><i /><i /><i /><i /><i />
          </div>
          <div className="library-content-grid">
            <span className="folder blue" />
            <span className="folder purple" />
            <span className="folder yellow" />
            <span className="folder mint" />
            <span className="line long" />
            <span className="line short" />
            <span className="line med" />
            <span className="line med2" />
          </div>
        </div>
      </div>

      <div className="library-float-card prompt-card">
        <span className="soft-badge violet">💬</span>
        <strong>{language === 'vi' ? 'Prompt mẫu' : 'Prompt sets'}</strong>
      </div>
      <div className="library-float-card history-card">
        <span className="soft-badge mint">🕘</span>
        <strong>{language === 'vi' ? 'Lịch sử output' : 'Output history'}</strong>
      </div>
      <div className="library-float-card question-card">
        <span className="soft-badge gold">📒</span>
        <strong>{language === 'vi' ? 'Ngân hàng câu hỏi' : 'Question bank'}</strong>
      </div>
      <div className="library-float-card saved-card">
        <span className="soft-badge green">📁</span>
        <strong>{language === 'vi' ? 'Tài nguyên đã lưu' : 'Saved resources'}</strong>
      </div>
      <div className="library-float-card lesson-card">
        <span className="soft-badge sky">🎓</span>
        <strong>{language === 'vi' ? 'Học liệu' : 'Lesson assets'}</strong>
      </div>
      <div className="library-float-card notes-card">
        <span className="soft-badge plum">📝</span>
        <strong>{language === 'vi' ? 'Ghi chú AI' : 'AI notes'}</strong>
      </div>
      <span className="library-dash dash-a" />
      <span className="library-dash dash-b" />
      <span className="library-dash dash-c" />
      <span className="library-dash dash-d" />
      <span className="library-dash dash-e" />
      <span className="library-dash dash-f" />
    </div>
  );
}

function LibrarySpotlightCard({ item, language, onOpen }) {
  return (
    <button type="button" className={`library-spotlight-card tone-${item.tone}`} onClick={() => onOpen(item.id)}>
      <span className="library-soft-icon">{item.icon}</span>
      <strong>{language === 'vi' ? item.titleVi : item.title}</strong>
      <small>{language === 'vi' ? item.descVi : item.desc}</small>
      <em>{language === 'vi' ? 'Xem ngay' : 'View now'}</em>
    </button>
  );
}

function LibraryQuickRow({ item, language, onOpen }) {
  return (
    <button type="button" className={`library-quick-row tone-${item.tone}`} onClick={() => onOpen(item.id)}>
      <span className="library-soft-icon">{item.icon}</span>
      <span>
        <strong>{language === 'vi' ? item.titleVi : item.title}</strong>
        <small>{language === 'vi' ? item.descVi : item.desc}</small>
      </span>
      <b>›</b>
    </button>
  );
}

function LibraryShowcaseHero({ language, historyCount, promptCount, bankCount, onOpen }) {
  return (
    <section className="library-showcase-hero" aria-label={language === 'vi' ? 'Hero thư viện' : 'Library hero'}>
      <div className="library-hero-main-card">
        <div className="library-hero-copy-v61">
          <div className="library-mini-brand">
            <span>{language === 'vi' ? 'Thư viện giáo viên' : 'Teacher library'}</span>
          </div>
          <h1>{language === 'vi' ? 'Thư viện giáo viên' : 'Teacher Library'}</h1>
          <p>
            {language === 'vi'
              ? 'Lưu lịch sử tạo bài, prompt mẫu, output AI, ngân hàng câu hỏi và học liệu lớp học trong một nơi để tái sử dụng nhanh.'
              : 'Save generated work, reusable prompts, AI outputs, question banks, and classroom resources in one place for fast reuse.'}
          </p>
          <div className="library-hero-buttons">
            <button type="button" className="primary" onClick={() => onOpen('history')}>
              {language === 'vi' ? 'Mở thư viện' : 'Open library'}
            </button>
            <button type="button" className="secondary" onClick={() => onOpen('prompts')}>
              {language === 'vi' ? 'Khám phá thêm' : 'Explore more'}
            </button>
          </div>
          <div className="library-hero-stats-v61">
            <span><b>{promptCount}</b><small>{language === 'vi' ? 'Prompt mẫu' : 'Prompt sets'}</small></span>
            <span><b>{historyCount}</b><small>{language === 'vi' ? 'Output đã lưu' : 'Saved outputs'}</small></span>
            <span><b>{bankCount}</b><small>{language === 'vi' ? 'Ngân hàng câu hỏi' : 'Question banks'}</small></span>
          </div>
        </div>
        <LibraryHeroIllustration language={language} />
      </div>

      <aside className="library-hero-side-panel">
        <div className="library-spotlight-grid">
          {LIBRARY_HERO_SPOTLIGHTS.map((item) => (
            <LibrarySpotlightCard key={item.id} item={item} language={language} onOpen={onOpen} />
          ))}
        </div>
        <div className="library-quick-panel">
          <h2>Teacher Library</h2>
          {LIBRARY_HERO_QUICK_ITEMS.map((item) => (
            <LibraryQuickRow key={item.id} item={item} language={language} onOpen={onOpen} />
          ))}
        </div>
      </aside>
    </section>
  );
}

function HistoryPanel({ language, data, refresh, setToast, setLivePayload }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((item) => `${item.title} ${item.toolTitle} ${item.content}`.toLowerCase().includes(q));
  }, [data, query]);

  const clear = () => {
    if (confirm(language === 'vi' ? 'Xoá toàn bộ lịch sử?' : 'Clear all history?')) {
      clearList(HISTORY_KEY);
      refresh();
    }
  };

  const openLive = (item) => {
    if (item.activityData) {
      setLivePayload({ title: item.title, payload: item.activityData });
      return;
    }
    const questions = parseMcqFromText(item.content, { source: item.title, level: item.level || 'B2-C1', topic: item.toolTitle || '' });
    if (questions.length) setLivePayload({ title: item.title, payload: { questions } });
    else setToast(language === 'vi' ? 'Mục này chưa chuyển được thành hoạt động tương tác.' : 'This item cannot be converted into an interactive activity yet.');
  };

  return (
    <section className="library-section">
      <div className="library-toolbar">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={language === 'vi' ? 'Tìm trong lịch sử...' : 'Search history...'} />
        <button onClick={() => exportJson('brian-history.json', data)} disabled={!data.length}>JSON</button>
        <button onClick={clear} disabled={!data.length}>{language === 'vi' ? 'Xoá hết' : 'Clear'}</button>
      </div>
      {!filtered.length ? (
        <div className="empty-state"><p>{language === 'vi' ? 'Chưa có lịch sử. Hãy tạo nội dung bằng AI hoặc lưu hoạt động trước.' : 'No history yet. Generate with AI or save an activity first.'}</p></div>
      ) : (
        <div className="library-list">
          {filtered.map((item) => (
            <article className="library-card" key={item.id}>
              <div className="library-card-head">
                <div>
                  <span className="eyebrow">{item.toolTitle || item.kind}</span>
                  <h3>{item.title}</h3>
                  <small>{formatDate(item.createdAt)} · {item.level || ''} {item.itemCount ? `· ${item.itemCount} items` : ''}</small>
                </div>
                <button onClick={() => { deleteFromList(HISTORY_KEY, item.id); refresh(); }}>×</button>
              </div>
              <pre>{item.content}</pre>
              <div className="preview-actions wrap-actions">
                <button className="primary" onClick={() => openLive(item)}>{language === 'vi' ? 'Chơi trực tiếp' : 'Live play'}</button>
                <button onClick={() => copyText(item.content, () => setToast(language === 'vi' ? 'Đã copy.' : 'Copied.'))}>Copy</button>
                <button onClick={() => downloadFile(`${slugify(item.title)}.txt`, item.content)}>TXT</button>
                <button onClick={() => exportAsHtml(item.title, item.content)}>HTML</button>
                <button onClick={() => exportAsWord(item.title, item.content)}>Word .doc</button>
                <button onClick={() => { const added = addQuestionsFromTextToBank(item.content, { source: item.title, level: item.level || 'B2-C1', topic: item.toolTitle || '' }); refresh(); setToast(language === 'vi' ? `Đã thêm ${added.length} câu vào ngân hàng.` : `Added ${added.length} questions to bank.`); }}>{language === 'vi' ? 'Đưa vào ngân hàng' : 'To bank'}</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function PromptPanel({ language, data, refresh, setToast }) {
  const [title, setTitle] = useState('B2-C1 Word Form Test');
  const [category, setCategory] = useState('Assessment');
  const [body, setBody] = useState('Create 50 B2-C1 word form multiple-choice questions. Do not repeat content words. Include answer key.');

  const save = () => {
    if (!body.trim()) return;
    savePromptEntry({ title: title || 'Untitled prompt', category, body });
    refresh();
    setToast(language === 'vi' ? 'Đã lưu prompt.' : 'Prompt saved.');
  };

  return (
    <section className="library-section prompt-layout">
      <article className="panel builder-panel mini-panel">
        <h2>{language === 'vi' ? 'Lưu prompt mẫu' : 'Save reusable prompt'}</h2>
        <label>{language === 'vi' ? 'Tên prompt' : 'Prompt title'}</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <label>{language === 'vi' ? 'Nhóm' : 'Category'}</label>
        <input value={category} onChange={(e) => setCategory(e.target.value)} />
        <label>Prompt</label>
        <textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} />
        <button className="primary full" onClick={save}>{language === 'vi' ? 'Lưu prompt' : 'Save prompt'}</button>
      </article>
      <article className="panel builder-panel mini-panel">
        <div className="library-card-head">
          <h2>{language === 'vi' ? 'Prompt đã lưu' : 'Saved prompts'}</h2>
          <button onClick={() => exportJson('brian-prompts.json', data)} disabled={!data.length}>JSON</button>
        </div>
        <div className="prompt-list">
          {data.length ? data.map((item) => (
            <div className="prompt-item" key={item.id}>
              <strong>{item.title}</strong>
              <small>{item.category} · {formatDate(item.createdAt)}</small>
              <p>{item.body}</p>
              <div className="preview-actions wrap-actions">
                <button onClick={() => copyText(item.body, () => setToast(language === 'vi' ? 'Đã copy prompt.' : 'Prompt copied.'))}>Copy</button>
                <button onClick={() => { deleteFromList(PROMPTS_KEY, item.id); refresh(); }}>Delete</button>
              </div>
            </div>
          )) : <p className="muted-line">{language === 'vi' ? 'Chưa có prompt.' : 'No prompts yet.'}</p>}
        </div>
      </article>
    </section>
  );
}

function BankPanel({ language, data, refresh, setToast, setLivePayload }) {
  const [query, setQuery] = useState('');
  const [paste, setPaste] = useState('');
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((item) => `${item.question} ${item.topic} ${item.level} ${item.source}`.toLowerCase().includes(q));
  }, [data, query]);
  const text = bankToText(filtered, includeAnswers);

  const importFromPaste = () => {
    const added = addQuestionsFromTextToBank(paste, { source: 'Manual import', level: 'B2-C1' });
    refresh();
    setToast(language === 'vi' ? `Đã nhận diện ${added.length} câu.` : `Detected ${added.length} questions.`);
  };

  const addManual = () => {
    addBankItems([{ question: language === 'vi' ? 'Nhập câu hỏi mẫu ở đây.' : 'Enter your sample question here.', options: ['Option A', 'Option B', 'Option C', 'Option D'], answer: 'A', level: 'B2-C1', source: 'Manual' }]);
    refresh();
  };

  return (
    <section className="library-section">
      <div className="library-toolbar">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={language === 'vi' ? 'Tìm câu hỏi / level / topic...' : 'Search question / level / topic...'} />
        <label className="check-line"><input type="checkbox" checked={includeAnswers} onChange={(e) => setIncludeAnswers(e.target.checked)} /> {language === 'vi' ? 'Kèm đáp án' : 'Include answers'}</label>
        <button onClick={addManual}>{language === 'vi' ? 'Thêm mẫu' : 'Add sample'}</button>
      </div>

      <div className="bank-grid">
        <article className="panel builder-panel mini-panel">
          <h2>{language === 'vi' ? 'Nhập từ AI result' : 'Import from AI output'}</h2>
          <p className="muted-line">{language === 'vi' ? 'Dán nội dung có câu trắc nghiệm A-D, hệ thống sẽ cố gắng nhận diện và đưa vào ngân hàng.' : 'Paste text containing A-D multiple-choice questions; the app will try to detect them.'}</p>
          <textarea rows={8} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="1. Question...&#10;A. ...&#10;B. ...&#10;C. ...&#10;D. ...&#10;Answer: A" />
          <button className="primary full" onClick={importFromPaste} disabled={!paste.trim()}>{language === 'vi' ? 'Nhập vào ngân hàng' : 'Import to bank'}</button>
        </article>

        <article className="panel builder-panel mini-panel">
          <h2>{language === 'vi' ? 'Xuất ngân hàng câu hỏi' : 'Export question bank'}</h2>
          <p className="stat-big">{filtered.length}/{data.length}</p>
          <div className="preview-actions wrap-actions">
            <button className="primary" onClick={() => setLivePayload({ title: language === 'vi' ? 'Luyện tập từ ngân hàng câu hỏi' : 'Question Bank Live Practice', payload: { questions: filtered } })} disabled={!filtered.length}>{language === 'vi' ? 'Chơi trực tiếp' : 'Live play'}</button>
            <button onClick={() => copyText(text, () => setToast(language === 'vi' ? 'Đã copy đề.' : 'Copied.'))} disabled={!filtered.length}>Copy</button>
            <button onClick={() => downloadFile('question-bank.txt', text)} disabled={!filtered.length}>TXT</button>
            <button onClick={() => exportAsWord('Question Bank', text)} disabled={!filtered.length}>Word .doc</button>
            <button onClick={() => exportJson('question-bank.json', filtered)} disabled={!filtered.length}>JSON</button>
            <button onClick={() => { if (confirm(language === 'vi' ? 'Xoá toàn bộ ngân hàng câu hỏi?' : 'Clear question bank?')) { clearList(BANK_KEY); refresh(); } }} disabled={!data.length}>{language === 'vi' ? 'Xoá hết' : 'Clear'}</button>
          </div>
        </article>
      </div>

      <div className="library-list compact-list">
        {filtered.length ? filtered.map((item, index) => (
          <article className="question-row" key={item.id}>
            <div>
              <strong>{index + 1}. {item.question}</strong>
              <small>{item.level} · {item.source || item.topic || 'Question bank'}</small>
              <ol type="A">
                {(item.options || []).map((option) => <li key={option}>{option}</li>)}
              </ol>
              {includeAnswers && <p><b>Answer:</b> {item.answer || '—'} {item.explanation ? `· ${item.explanation}` : ''}</p>}
            </div>
            <button onClick={() => { deleteFromList(BANK_KEY, item.id); refresh(); }}>×</button>
          </article>
        )) : <div className="empty-state"><p>{language === 'vi' ? 'Chưa có câu hỏi phù hợp.' : 'No matching questions.'}</p></div>}
      </div>
    </section>
  );
}


function LibraryAIPanel({ language, apiKey, aiModel, hasApiKey, refresh, setToast }) {
  return (
    <section className="library-ai-grid">
      <AICopilotPanel
        language={language}
        apiKey={apiKey}
        aiModel={aiModel}
        hasApiKey={hasApiKey}
        title={language === 'vi' ? 'AI nhập nhanh ngân hàng câu hỏi' : 'AI Question Bank Importer'}
        description={language === 'vi' ? 'Sinh câu hỏi A-D và nhập thẳng vào ngân hàng câu hỏi.' : 'Generate A-D questions and import them directly into the question bank.'}
        task="Create multiple-choice questions for the local question bank."
        defaultInstruction="Create 30 B2-C1 multiple-choice questions about English grammar, vocabulary and word form. Include answer key and explanations."
        defaultCount={30}
        outputFormat="Use numbered MCQ format: 1. Question\nA. option\nB. option\nC. option\nD. option\nAnswer: A\nExplanation: short explanation."
        applyLabel={language === 'vi' ? 'Nhập vào ngân hàng' : 'Import to bank'}
        onApply={(text, meta) => { const added = addQuestionsFromTextToBank(text, { source: 'Teacher Vault AI', level: meta.level, topic: meta.instruction }); refresh(); setToast(language === 'vi' ? `Đã nhập ${added.length} câu vào ngân hàng.` : `Imported ${added.length} questions to the bank.`); }}
      />
      <AICopilotPanel
        language={language}
        apiKey={apiKey}
        aiModel={aiModel}
        hasApiKey={hasApiKey}
        title={language === 'vi' ? 'AI tạo prompt thư viện' : 'AI Prompt Library Builder'}
        description={language === 'vi' ? 'Tạo prompt mẫu và lưu vào kho prompt.' : 'Generate reusable prompts and save them to the prompt library.'}
        task="Create a reusable prompt for an English teacher."
        defaultInstruction="Create a reusable prompt for generating a complete THPT English test with answer key, matrix and explanations."
        defaultCount={1}
        outputFormat="Return one complete reusable prompt only. No markdown fence."
        applyLabel={language === 'vi' ? 'Lưu prompt' : 'Save prompt'}
        onApply={(text, meta) => { savePromptEntry({ title: 'AI Prompt', category: 'AI Generated', body: text }); refresh(); setToast(language === 'vi' ? 'Đã lưu prompt AI.' : 'AI prompt saved.'); }}
      />
    </section>
  );
}

function ImportExportPanel({ language, refresh, setToast }) {
  const [jsonText, setJsonText] = useState('');
  const importJson = () => {
    try {
      const data = JSON.parse(jsonText);
      if (data.history) writeList(HISTORY_KEY, data.history);
      if (data.prompts) writeList(PROMPTS_KEY, data.prompts);
      if (data.bank) writeList(BANK_KEY, data.bank);
      refresh();
      setToast(language === 'vi' ? 'Đã nhập dữ liệu.' : 'Data imported.');
    } catch {
      setToast(language === 'vi' ? 'JSON không hợp lệ.' : 'Invalid JSON.');
    }
  };
  const exportAll = () => {
    exportJson('brian-english-studio-v20-library.json', {
      history: readList(HISTORY_KEY),
      prompts: readList(PROMPTS_KEY),
      bank: readList(BANK_KEY),
      exportedAt: new Date().toISOString(),
    });
  };
  return (
    <section className="library-section">
      <article className="panel builder-panel">
        <h2>{language === 'vi' ? 'Sao lưu / khôi phục' : 'Backup / restore'}</h2>
        <p className="muted-line">{language === 'vi' ? 'Dữ liệu lưu trong trình duyệt. Khi đổi máy hoặc xoá cache, nên xuất JSON để sao lưu.' : 'Data is stored in this browser. Export JSON before changing devices or clearing cache.'}</p>
        <div className="preview-actions wrap-actions"><button className="primary" onClick={exportAll}>{language === 'vi' ? 'Xuất toàn bộ JSON' : 'Export all JSON'}</button></div>
        <label>{language === 'vi' ? 'Dán file JSON đã sao lưu' : 'Paste backup JSON'}</label>
        <textarea rows={10} value={jsonText} onChange={(e) => setJsonText(e.target.value)} />
        <button className="secondary" onClick={importJson} disabled={!jsonText.trim()}>{language === 'vi' ? 'Nhập dữ liệu' : 'Import data'}</button>
      </article>
    </section>
  );
}

export default function Library({ language, apiKey, aiModel, hasApiKey }) {
  const [tab, setTab] = useState('history');
  const [toast, setToast] = useState('');
  const [livePayload, setLivePayload] = useState(null);
  const { history, prompts, bank, refresh } = useLibraryData();
  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => setToast(''), 2400);
  };
  const tabs = [
    ['history', language === 'vi' ? 'Lịch sử' : 'History', history.length],
    ['prompts', 'Prompt Studio', prompts.length],
    ['bank', language === 'vi' ? 'Ngân hàng câu hỏi' : 'Question Bank', bank.length],
    ['ai', language === 'vi' ? 'AI nhập liệu' : 'AI Importer', 0],
    ['backup', language === 'vi' ? 'Sao lưu' : 'Backup', 0],
  ];
  return (
    <div className="page narrow library-page library-page-v61">
      <LibraryShowcaseHero
        language={language}
        historyCount={history.length}
        promptCount={prompts.length}
        bankCount={bank.length}
        onOpen={setTab}
      />
      <div className="library-tabs">
        {tabs.map(([id, label, count]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}{count ? ` · ${count}` : ''}</button>)}
      </div>
      {tab === 'history' && <HistoryPanel language={language} data={history} refresh={refresh} setToast={showToast} setLivePayload={setLivePayload} />}
      {tab === 'prompts' && <PromptPanel language={language} data={prompts} refresh={refresh} setToast={showToast} />}
      {tab === 'bank' && <BankPanel language={language} data={bank} refresh={refresh} setToast={showToast} setLivePayload={setLivePayload} />}
      {tab === 'ai' && <LibraryAIPanel language={language} apiKey={apiKey} aiModel={aiModel} hasApiKey={hasApiKey} refresh={refresh} setToast={showToast} />}
      {tab === 'backup' && <ImportExportPanel language={language} refresh={refresh} setToast={showToast} />}
      {livePayload && (
        <div className="live-fullscreen">
          <div className="live-fullscreen-head">
            <div><span className="eyebrow">Live Classroom Mode</span><h2>{livePayload.title}</h2></div>
            <button className="primary" onClick={() => setLivePayload(null)}>× {language === 'vi' ? 'Đóng' : 'Close'}</button>
          </div>
          <LiveActivityPlayer payload={livePayload.payload} language={language} title={livePayload.title} />
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
