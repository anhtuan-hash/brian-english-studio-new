import React, { useMemo, useRef, useState } from 'react';
import SectionHeader from '../components/SectionHeader.jsx';
import AppCard from '../components/AppCard.jsx';
import { GAME_APPS } from '../data/apps.js';
import { hasToolAccess } from '../utils/permissions.js';

const SAVED_KEY = 'bes-game-hub-links-v1';

const PLATFORMS = {
  games4esl: {
    label: 'Games4ESL',
    icon: '🎲',
    home: 'https://games4esl.com/teacher-tools/',
    color: 'games4esl',
    embed: true,
    supportsIframeCode: false,
    descriptionVi: 'Cổng mở nhanh Games4ESL: vòng quay, memory, hangman, pass the ball, hot seat, mystery box, wordsearch, bingo, worksheet và scoreboard.',
    descriptionEn: 'Quick launcher for Games4ESL: spinner, memory, hangman, pass the ball, hot seat, mystery box, wordsearch, bingo, worksheets and scoreboard.',
    quickLinks: [
      ['Tất cả tool', 'All tools', 'https://games4esl.com/teacher-tools/'],
      ['Vòng quay', 'Spin the Wheel', 'https://games4esl.com/teacher-tools/spin-the-wheel/'],
      ['Lật thẻ', 'Memory Game', 'https://games4esl.com/teacher-tools/memory-game/'],
      ['Hangman', 'Hangman', 'https://games4esl.com/teacher-tools/hangman/'],
      ['Pass the Ball', 'Pass the Ball', 'https://games4esl.com/teacher-tools/pass-the-ball-online/'],
      ['Hot Seat', 'Hot Seat', 'https://games4esl.com/teacher-tools/hot-seat-game/'],
      ['Mystery Box', 'Mystery Box', 'https://games4esl.com/teacher-tools/mystery-box-online/'],
      ['Word Search', 'Word Search', 'https://games4esl.com/teacher-tools/word-search-generator/'],
      ['Bingo', 'Bingo', 'https://games4esl.com/teacher-tools/bingo-card-generator/'],
      ['Missing Letter', 'Missing Letter', 'https://games4esl.com/teacher-tools/missing-letter-worksheet-generator/'],
      ['Unscramble', 'Unscramble', 'https://games4esl.com/teacher-tools/unscramble-worksheet-generator/'],
      ['Scrambled Sentences', 'Scrambled Sentences', 'https://games4esl.com/teacher-tools/scrambled-sentences/'],
      ['Fill Blank', 'Fill Blank', 'https://games4esl.com/teacher-tools/fill-in-the-blank/'],
      ['Writing Practice', 'Writing Practice', 'https://games4esl.com/teacher-tools/writing-practice-worksheet-generator/'],
      ['Chia nhóm', 'Random Groups', 'https://games4esl.com/teacher-tools/random-group-generator/'],
      ['Scoreboard', 'Scoreboard', 'https://games4esl.com/teacher-tools/game-scoreboard/'],
    ],
  },
  wordwall: {
    label: 'Wordwall',
    icon: '🧱',
    home: 'https://wordwall.net/community',
    color: 'teal',
    embed: true,
    supportsIframeCode: true,
    descriptionVi: 'Vocabulary games, matching, quiz, random wheel, group sort, open box, maze chase.',
    descriptionEn: 'Vocabulary games, matching, quiz, random wheel, group sort, open box, maze chase.',
    quickLinks: [
      ['Cộng đồng', 'Community', 'https://wordwall.net/community'],
      ['Hoạt động của tôi', 'My activities', 'https://wordwall.net/myactivities'],
      ['Tạo hoạt động', 'Create', 'https://wordwall.net/create/picktemplate'],
      ['Đăng nhập', 'Sign in', 'https://wordwall.net/account/login'],
    ],
  },
  educaplay: {
    label: 'Educaplay',
    icon: '🐸',
    home: 'https://www.educaplay.com/learning-resources/',
    color: 'green',
    embed: true,
    supportsIframeCode: true,
    descriptionVi: 'Crossword, Froggy Jumps, matching, memory, quiz, dictation, word search, fill in blanks.',
    descriptionEn: 'Crosswords, Froggy Jumps, matching, memory, quizzes, dictation, word search, fill-in-the-blanks.',
    quickLinks: [
      ['Kho hoạt động', 'Activities', 'https://www.educaplay.com/learning-resources/'],
      ['Tạo hoạt động', 'Create', 'https://www.educaplay.com/editor/'],
      ['Đăng nhập', 'Sign in', 'https://www.educaplay.com/login/'],
    ],
  },
  learningapps: {
    label: 'LearningApps',
    icon: '🧩',
    home: 'https://learningapps.org/',
    color: 'blue',
    embed: true,
    supportsIframeCode: true,
    descriptionVi: 'Mini-game miễn phí: matching, ordering, fill gaps, memory, group sort.',
    descriptionEn: 'Free mini-games: matching, ordering, fill gaps, memory, group sort.',
    quickLinks: [
      ['Trang chủ', 'Home', 'https://learningapps.org/'],
      ['Duyệt app', 'Browse apps', 'https://learningapps.org/index.php?overview&s=&category=0&tool='],
      ['Tạo app', 'Create app', 'https://learningapps.org/createApp.php'],
      ['Đăng nhập', 'Sign in', 'https://learningapps.org/login.php'],
    ],
  },
  h5p: {
    label: 'H5P',
    icon: '🎛️',
    home: 'https://h5p.org/content-types-and-applications',
    color: 'navy',
    embed: true,
    supportsIframeCode: true,
    descriptionVi: 'Interactive video, drag-drop, quiz, memory game, course presentation. Dán iframe embed của nội dung H5P để chạy đẹp nhất.',
    descriptionEn: 'Interactive video, drag-drop, quizzes, memory games, course presentations. Paste the H5P content iframe for best results.',
    quickLinks: [
      ['Content types', 'Content types', 'https://h5p.org/content-types-and-applications'],
      ['H5P.com', 'H5P.com', 'https://h5p.com/'],
      ['Examples', 'Examples', 'https://h5p.org/content-types-and-applications'],
    ],
  },
  genially: {
    label: 'Genially',
    icon: '✨',
    home: 'https://view.genially.com/',
    color: 'orange',
    embed: true,
    supportsIframeCode: true,
    descriptionVi: 'Escape room, board game, interactive presentation, gamified lesson. Nên dán link view.genially hoặc iframe embed.',
    descriptionEn: 'Escape rooms, board games, interactive presentations, gamified lessons. Paste a view.genially link or iframe embed.',
    quickLinks: [
      ['Templates', 'Templates', 'https://genially.com/templates/'],
      ['Dashboard', 'Dashboard', 'https://app.genially.com/'],
      ['Đăng nhập', 'Sign in', 'https://app.genially.com/login'],
    ],
  },
  bookwidgets: {
    label: 'BookWidgets',
    icon: '📘',
    home: 'https://www.bookwidgets.com/',
    color: 'cyan',
    embed: true,
    supportsIframeCode: true,
    descriptionVi: 'Worksheet, quiz, bingo, memory, crossword, live widgets. Dùng link play hoặc iframe từ BookWidgets.',
    descriptionEn: 'Worksheets, quizzes, bingo, memory, crosswords, live widgets. Use a play link or iframe from BookWidgets.',
    quickLinks: [
      ['Trang chủ', 'Home', 'https://www.bookwidgets.com/'],
      ['Dashboard', 'Dashboard', 'https://www.bookwidgets.com/dashboard'],
      ['Đăng nhập', 'Sign in', 'https://www.bookwidgets.com/login'],
    ],
  },
  classtools: {
    label: 'ClassTools.net',
    icon: '🧰',
    home: 'https://www.classtools.net/',
    color: 'gray',
    embed: true,
    supportsIframeCode: true,
    descriptionVi: 'Arcade game, random picker, countdown, dustbin game, quiz, diagram tools.',
    descriptionEn: 'Arcade games, random picker, countdown, dustbin game, quizzes, diagram tools.',
    quickLinks: [
      ['Trang chủ', 'Home', 'https://www.classtools.net/'],
      ['Random picker', 'Random picker', 'https://www.classtools.net/random-name-picker/'],
      ['Countdown', 'Countdown', 'https://www.classtools.net/timer/'],
      ['Arcade', 'Arcade', 'https://www.classtools.net/arcade/'],
    ],
  },
  kahoot: {
    label: 'Kahoot',
    icon: '🟣',
    home: 'https://kahoot.com/',
    color: 'purple',
    embed: 'limited',
    supportsIframeCode: true,
    descriptionVi: 'Live quiz và review game. Public/unlisted kahoot có thể nhúng; private kahoot thường phải mở tab riêng.',
    descriptionEn: 'Live quiz and review games. Public/unlisted kahoots may embed; private kahoots usually need a new tab.',
    quickLinks: [
      ['Trang chủ', 'Home', 'https://kahoot.com/'],
      ['Discover', 'Discover', 'https://create.kahoot.it/discover'],
      ['Đăng nhập', 'Sign in', 'https://create.kahoot.it/auth/login'],
    ],
  },
  scattergories: {
    label: 'Scattergories',
    icon: '🔤',
    home: 'https://swellgarfo.com/scattergories/',
    color: 'pink',
    embed: true,
    supportsIframeCode: false,
    descriptionVi: 'Scattergories online để warm-up, từ vựng, brainstorming theo chủ điểm.',
    descriptionEn: 'Online Scattergories for warm-ups, vocabulary review, and topic brainstorming.',
    quickLinks: [
      ['Scattergories', 'Scattergories', 'https://swellgarfo.com/scattergories/'],
    ],
  },
  baamboozle: {
    label: 'Baamboozle',
    icon: '🅱️',
    home: 'https://www.baamboozle.com/games',
    color: 'amber',
    embed: false,
    supportsIframeCode: false,
    descriptionVi: 'Baamboozle mở bằng tab mới vì website chặn iframe. Studio vẫn lưu link và tạo prompt nội dung nhanh.',
    descriptionEn: 'Baamboozle opens in a new tab because it blocks iframe embedding. Studio still saves links and prepares content quickly.',
    quickLinks: [
      ['Kho game', 'Games', 'https://www.baamboozle.com/games'],
      ['Trang chủ', 'Home', 'https://www.baamboozle.com/'],
      ['Class PIN', 'Class PIN', 'https://www.baamboozle.com/join'],
      ['Đăng nhập', 'Sign in', 'https://www.baamboozle.com/login'],
    ],
  },
};

const DEFAULT_SAVED = Object.fromEntries(Object.keys(PLATFORMS).map((key) => [key, []]));


const HERO_PLATFORM_ORDER = ['wordwall', 'educaplay', 'learningapps', 'h5p', 'genially', 'bookwidgets', 'classtools'];

const GAME_HERO_SPOTLIGHTS = [
  {
    platform: 'games4esl',
    icon: '🧰',
    title: 'Treasure Hunt',
    descVi: 'Lưu nhanh platform yêu thích và mở dạy trực tiếp.',
    desc: 'Save favorite platforms and launch them live in class.',
    tone: 'mint',
    quickUrl: 'https://games4esl.com/teacher-tools/',
  },
  {
    platform: 'wordwall',
    icon: '🔤',
    title: 'Word Rush',
    descVi: 'Ôn tập nhanh bằng quiz, timed, memory và nhiều game lớp học.',
    desc: 'Fast review with quiz, timed challenges, memory and class games.',
    tone: 'violet',
    quickUrl: 'https://wordwall.net/community',
  },
];

const GAME_HERO_QUICK_ITEMS = [
  {
    platform: 'games4esl',
    icon: '🧰',
    title: 'Treasure Hunt',
    descVi: 'Lưu nhanh platform yêu thích và mở dạy trực tiếp.',
    desc: 'Save favorite platforms and launch them live in class.',
    tone: 'mint',
    quickUrl: 'https://games4esl.com/teacher-tools/',
  },
  {
    platform: 'wordwall',
    icon: '🏆',
    title: 'Quiz Arena',
    descVi: 'Chạy iframe hoặc mở trực tiếp trên website.',
    desc: 'Run inside an iframe or open directly on the website.',
    tone: 'sky',
    quickUrl: 'https://wordwall.net/community',
  },
  {
    platform: 'classtools',
    icon: '⚡',
    title: 'Warm-up tools',
    descVi: 'Hot seat, random picker, scoreboard và nhiều launcher khác.',
    desc: 'Hot seat, random picker, scoreboards and more launchers.',
    tone: 'peach',
    quickUrl: 'https://www.classtools.net/',
  },
];

function GamesHeroIllustration() {
  return (
    <div className="games-hero-illustration" aria-hidden="true">
      <span className="games-hero-orbit one" />
      <span className="games-hero-orbit two" />
      <span className="games-hero-cube cube-a" />
      <span className="games-hero-cube cube-b" />
      <span className="games-hero-cube cube-c" />
      <span className="games-hero-cube cube-d" />
      <span className="games-hero-dot dot-a" />
      <span className="games-hero-dot dot-b" />
      <span className="games-hero-dot dot-c" />

      <div className="games-console-center">
        <span className="games-console-dot" />
        <div className="games-console-screen">
          <div className="games-console-chart"><i /><i /><i /></div>
          <div className="games-console-stars"><span>★</span><span>★</span></div>
        </div>
        <div className="games-console-pad">
          <span className="dpad"><i /><i /></span>
          <span className="buttons"><b /><b /><b /><b /></span>
        </div>
      </div>

      <div className="games-float-card treasure-card">
        <strong>Treasure Hunt</strong>
        <div className="icon-card">🧰</div>
        <small>Launcher nhanh</small>
      </div>

      <div className="games-float-card wordrush-card">
        <strong>Word Rush</strong>
        <div className="abc-card"><span>A</span><span>B</span><span>C</span></div>
        <small>Ôn tập tốc độ</small>
      </div>

      <div className="games-float-card quizarena-card">
        <strong>Quiz Arena</strong>
        <div className="trophy-card">🏆</div>
        <small>Thi đua nhóm</small>
      </div>

      <div className="games-float-card warmup-card">
        <strong>Warm-up Tools</strong>
        <div className="bolt-card">⚡</div>
        <small>Khởi động nhanh</small>
      </div>

      <div className="games-float-card picker-card">
        <strong>Random Picker</strong>
        <div className="question-card">?</div>
        <small>Chọn ngẫu nhiên</small>
      </div>

      <div className="games-float-card battle-card">
        <strong>Team Battle</strong>
        <div className="team-card"><span /><span /></div>
        <small>Thi đấu lớp học</small>
      </div>
    </div>
  );
}

function GamesSpotlightCard({ item, language, onOpen }) {
  return (
    <button type="button" className={`games-spotlight-card tone-${item.tone}`} onClick={() => onOpen(item.platform, item.quickUrl)}>
      <span className="games-soft-icon">{item.icon}</span>
      <strong>{item.title}</strong>
      <small>{language === 'vi' ? item.descVi : item.desc}</small>
      <em>{language === 'vi' ? 'Mở ngay' : 'Open now'}</em>
    </button>
  );
}

function GamesQuickRow({ item, language, onOpen }) {
  return (
    <button type="button" className={`games-quick-row tone-${item.tone}`} onClick={() => onOpen(item.platform, item.quickUrl)}>
      <span className="games-soft-icon">{item.icon}</span>
      <span>
        <strong>{item.title}</strong>
        <small>{language === 'vi' ? item.descVi : item.desc}</small>
      </span>
      <b>›</b>
    </button>
  );
}

function GamePopularPlatformTile({ item, active, onSelect }) {
  return (
    <button type="button" className={`games-popular-tile ${active ? 'is-active' : ''}`} onClick={() => onSelect(item.key)}>
      <span>{item.icon}</span>
      <strong>{item.label}</strong>
    </button>
  );
}

function GamesShowcaseHero({ language, totalSaved, activeLabel, onPlayNow, onOpenPlatform, onSelectPlatform }) {
  const popularPlatforms = HERO_PLATFORM_ORDER
    .map((key) => ({ key, ...(PLATFORMS[key] || {}) }))
    .filter((item) => item.label);

  return (
    <>
      <section className="games-showcase-hero" aria-label={language === 'vi' ? 'Hero trò chơi' : 'Games hero'}>
        <div className="games-hero-main-card">
          <div className="games-hero-copy-v58">
            <div className="games-mini-brand">
              <img src="/logo-brian-english.png" alt="Brian English logo" />
              <span>Brian English Studio</span>
            </div>
            <h1>{language === 'vi' ? 'Học mà chơi Lớp học sôi động' : 'Play to learn A lively classroom'}</h1>
            <p>
              {language === 'vi'
                ? 'Kho trò chơi và nền tảng tương tác giúp tạo tiết học sôi động, luyện tập nhanh, thi đua nhóm và tăng hứng thú học tập.'
                : 'A game-based teaching hub for fast review, team competition, warm-ups and lively classroom interaction.'}
            </p>
            <div className="games-hero-buttons">
              <button type="button" className="primary" onClick={onPlayNow}>
                {language === 'vi' ? 'Chơi ngay' : 'Play now'}
              </button>
              <button type="button" className="secondary" onClick={() => (window.location.hash = '#/library')}>
                {language === 'vi' ? 'Xem thư viện' : 'View library'}
              </button>
            </div>
            <div className="games-hero-stats-v58">
              <span><b>{Object.keys(PLATFORMS).length}</b><small>{language === 'vi' ? 'nền tảng game' : 'game platforms'}</small></span>
              <span><b>{totalSaved}</b><small>{language === 'vi' ? 'liên kết đã lưu' : 'saved links'}</small></span>
              <span><b>{activeLabel}</b><small>{language === 'vi' ? 'đang mở' : 'live platform'}</small></span>
            </div>
          </div>
          <GamesHeroIllustration />
        </div>

        <aside className="games-hero-side-panel">
          <div className="games-spotlight-grid">
            {GAME_HERO_SPOTLIGHTS.map((item) => (
              <GamesSpotlightCard key={item.title} item={item} language={language} onOpen={onOpenPlatform} />
            ))}
          </div>
          <div className="games-quick-panel">
            <h2>{language === 'vi' ? 'Truy cập nhanh các trò chơi dạy học' : 'Quick access to classroom games'}</h2>
            {GAME_HERO_QUICK_ITEMS.map((item) => (
              <GamesQuickRow key={item.title} item={item} language={language} onOpen={onOpenPlatform} />
            ))}
          </div>
        </aside>
      </section>

      <div className="games-popular-strip">
        <div className="games-popular-head">
          <strong>{language === 'vi' ? 'Nền tảng game phổ biến' : 'Popular game platforms'}</strong>
        </div>
        <div className="games-popular-list">
          {popularPlatforms.map((item) => (
            <GamePopularPlatformTile key={item.key} item={item} onSelect={onSelectPlatform} />
          ))}
        </div>
      </div>
    </>
  );
}

function slugifyKeyword(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^#+/, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function extractIframeSrc(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const match = raw.match(/<iframe[^>]+src=["']([^"']+)["'][^>]*>/i);
  if (match?.[1]) return match[1].replace(/&amp;/g, '&');
  return '';
}

function makeSearchUrl(platform, raw) {
  const q = encodeURIComponent(raw);
  const slug = slugifyKeyword(raw) || 'english';
  switch (platform) {
    case 'games4esl': return `https://games4esl.com/?s=${q}`;
    case 'wordwall': return `https://wordwall.net/community/${slug}`;
    case 'educaplay': return `https://www.educaplay.com/learning-resources/?q=${q}`;
    case 'learningapps': return `https://learningapps.org/index.php?s=${q}`;
    case 'classtools': return `https://www.classtools.net/?s=${q}`;
    case 'kahoot': return `https://create.kahoot.it/discover?query=${q}`;
    case 'baamboozle': return `https://www.baamboozle.com/search?q=${q}`;
    case 'genially': return `https://genially.com/templates/?s=${q}`;
    default: return PLATFORMS[platform]?.home || PLATFORMS.wordwall.home;
  }
}

function normalizeUrl(platform, value) {
  const rawInput = String(value || '').trim();
  const config = PLATFORMS[platform] || PLATFORMS.wordwall;
  const iframeSrc = extractIframeSrc(rawInput);
  const raw = iframeSrc || rawInput;
  if (!raw) return config.home;

  if (platform === 'scattergories') return 'https://swellgarfo.com/scattergories/';

  if (platform === 'games4esl') {
    if (/^https?:\/\//i.test(raw)) return raw;
    if (raw.startsWith('//')) return `https:${raw}`;
    if (raw.startsWith('/')) return `https://games4esl.com${raw}`;
    const lowered = raw.toLowerCase();
    const toolMap = {
      wheel: 'spin-the-wheel', spinner: 'spin-the-wheel', spin: 'spin-the-wheel',
      memory: 'memory-game', matching: 'memory-game',
      hangman: 'hangman', ball: 'pass-the-ball-online', pass: 'pass-the-ball-online',
      hotseat: 'hot-seat-game', 'hot seat': 'hot-seat-game',
      mystery: 'mystery-box-online', box: 'mystery-box-online',
      wordsearch: 'word-search-generator', 'word search': 'word-search-generator',
      bingo: 'bingo-card-generator', missing: 'missing-letter-worksheet-generator',
      unscramble: 'unscramble-worksheet-generator', scramble: 'scrambled-sentences', sentence: 'scrambled-sentences',
      blank: 'fill-in-the-blank', cloze: 'fill-in-the-blank', writing: 'writing-practice-worksheet-generator',
      group: 'random-group-generator', groups: 'random-group-generator', scoreboard: 'game-scoreboard', score: 'game-scoreboard',
    };
    const hit = Object.entries(toolMap).find(([key]) => lowered.includes(key));
    if (hit) return `https://games4esl.com/teacher-tools/${hit[1]}/`;
    return makeSearchUrl(platform, raw);
  }

  if (/^https?:\/\//i.test(raw)) {
    if (platform === 'learningapps' && /learningapps\.org\/(display\?|watch\?)/i.test(raw)) return raw;
    return raw;
  }

  if (raw.startsWith('//')) return `https:${raw}`;

  if (platform === 'baamboozle') {
    if (/^\d{3,}$/.test(raw)) return `https://www.baamboozle.com/game/${raw}`;
    if (raw.startsWith('/')) return `https://www.baamboozle.com${raw}`;
    return makeSearchUrl(platform, raw);
  }

  if (platform === 'wordwall') {
    if (/^\d{3,}$/.test(raw)) return `https://wordwall.net/resource/${raw}`;
    if (raw.startsWith('/')) return `https://wordwall.net${raw}`;
    return makeSearchUrl(platform, raw);
  }

  if (platform === 'learningapps') {
    if (/^[a-z0-9]{5,}$/i.test(raw)) return `https://learningapps.org/watch?v=${raw}`;
    if (raw.startsWith('/')) return `https://learningapps.org${raw}`;
    return makeSearchUrl(platform, raw);
  }

  if (platform === 'educaplay') {
    if (raw.startsWith('/')) return `https://www.educaplay.com${raw}`;
    return makeSearchUrl(platform, raw);
  }

  return makeSearchUrl(platform, raw);
}

function getSavedLinks() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVED_KEY) || '{}');
    return { ...DEFAULT_SAVED, ...Object.fromEntries(Object.keys(PLATFORMS).map((key) => [key, Array.isArray(data[key]) ? data[key] : []])) };
  } catch {
    return DEFAULT_SAVED;
  }
}

function saveLinks(saved) {
  const compact = Object.fromEntries(Object.keys(PLATFORMS).map((key) => [key, (saved[key] || []).slice(0, 20)]));
  localStorage.setItem(SAVED_KEY, JSON.stringify(compact));
}

function getTitle(platform, input, url) {
  const raw = String(input || '').trim();
  if (raw && !/^\s*</.test(raw) && !/^https?:\/\//i.test(raw) && raw.length < 90) return raw;
  const label = PLATFORMS[platform]?.label || 'Game';
  return url
    .replace(/^https?:\/\/(www\.)?/, `${label} / `)
    .replace(/\?.*$/, '')
    .replace(/\/$/, '')
    .slice(0, 90);
}

function platformEmbedStatus(item, language) {
  if (item.embed === true) return language === 'vi' ? 'Nhúng iframe' : 'Iframe';
  if (item.embed === 'limited') return language === 'vi' ? 'Iframe giới hạn' : 'Limited iframe';
  return language === 'vi' ? 'Tab mới' : 'New tab';
}

export default function Games({ language, currentUser }) {
  const [platform, setPlatform] = useState('games4esl');
  const [input, setInput] = useState('');
  const [saved, setSaved] = useState(() => getSavedLinks());
  const [frameUrl, setFrameUrl] = useState(PLATFORMS.games4esl.home);
  const [framePlatform, setFramePlatform] = useState('games4esl');
  const [frameKey, setFrameKey] = useState(1);
  const [iframeFullscreen, setIframeFullscreen] = useState(false);
  const frameWrapRef = useRef(null);
  const active = PLATFORMS[platform];
  const frameActive = PLATFORMS[framePlatform] || PLATFORMS.wordwall;
  const savedForActive = saved[platform] || [];

  const quickLinks = useMemo(() => active.quickLinks.map(([vi, en, url]) => ({ label: language === 'vi' ? vi : en, url })), [active, language]);

  const openUrl = (value = input, targetPlatform = platform, mode = 'auto') => {
    const url = normalizeUrl(targetPlatform, value);
    const target = PLATFORMS[targetPlatform] || PLATFORMS.wordwall;
    if (target.embed && mode !== 'tab') {
      setFrameUrl(url);
      setFramePlatform(targetPlatform);
      setFrameKey((n) => n + 1);
      setPlatform(targetPlatform);
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const addSaved = () => {
    const url = normalizeUrl(platform, input || (platform === framePlatform ? frameUrl : ''));
    const title = getTitle(platform, input, url);
    const nextPlatformLinks = [{ title, url }, ...(saved[platform] || []).filter((item) => item.url !== url)].slice(0, 20);
    const next = { ...saved, [platform]: nextPlatformLinks };
    setSaved(next);
    saveLinks(next);
  };

  const removeSaved = (url) => {
    const next = { ...saved, [platform]: (saved[platform] || []).filter((item) => item.url !== url) };
    setSaved(next);
    saveLinks(next);
  };

  const copyImportPrompt = async () => {
    const prompt = language === 'vi'
      ? `Tạo nội dung game tương tác cho ${active.label}. Chủ điểm: ${input || 'English vocabulary / grammar'}. Xuất dạng bảng gồm: Question | Correct answer | Wrong answer 1 | Wrong answer 2 | Wrong answer 3 | Hint. Nội dung phù hợp học sinh THPT, câu ngắn, rõ, có thể copy vào ${active.label}.`
      : `Create interactive game content for ${active.label}. Topic: ${input || 'English vocabulary / grammar'}. Output as a table: Question | Correct answer | Wrong answer 1 | Wrong answer 2 | Wrong answer 3 | Hint. Make it suitable for high-school English learners and easy to copy into ${active.label}.`;
    await navigator.clipboard?.writeText(prompt);
  };

  const goFullscreen = async () => {
    const el = frameWrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch {
      setIframeFullscreen((v) => !v);
    }
  };

  const loadQuickLink = (url) => {
    if (active.embed) openUrl(url, platform);
    else window.open(url, '_blank', 'noopener,noreferrer');
  };

  const openSaved = (item) => {
    if (active.embed) openUrl(item.url, platform);
    else window.open(item.url, '_blank', 'noopener,noreferrer');
  };

  if (currentUser && !hasToolAccess(currentUser, 'game-hub')) {
    return (
      <div className="page narrow">
        <SectionHeader
          eyebrow="Game Hub"
          title={language === 'vi' ? 'Game Hub đang chờ cấp quyền' : 'Game Hub access required'}
          text={language === 'vi'
            ? 'Giáo viên vẫn nhìn thấy Game Hub, nhưng cần bấm Xin quyền để admin duyệt trước khi sử dụng.'
            : 'Teachers can still see Game Hub, but they need to request admin approval before using it.'}
        />
        <div className="card-grid two">
          <AppCard item={GAME_APPS[0]} language={language} currentUser={currentUser} />
        </div>
      </div>
    );
  }

  return (
    <div className="page game-hub-page game-hub-v33 game-hub-v58 game-hub-v1">
      <GamesShowcaseHero
        language={language}
        totalSaved={Object.values(saved).reduce((sum, list) => sum + list.length, 0)}
        activeLabel={frameActive?.label || '—'}
        onPlayNow={() => document.querySelector('.game-hub-shell')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        onOpenPlatform={(targetPlatform, value) => openUrl(value || '', targetPlatform)}
        onSelectPlatform={(targetPlatform) => setPlatform(targetPlatform)}
      />

      <section className="game-hub-shell panel">
        <div className="game-platform-tabs multi-platform-tabs">
          {Object.entries(PLATFORMS).map(([key, item]) => (
            <button key={key} className={`platform-tab ${platform === key ? 'active' : ''} ${item.color}`} onClick={() => setPlatform(key)}>
              <span>{item.icon}</span>
              <strong>{item.label}</strong>
              <small>{platformEmbedStatus(item, language)}</small>
            </button>
          ))}
        </div>

        <div className={`game-platform-card ${active.color}`}>
          <div className="game-platform-info">
            <div className="game-platform-icon">{active.icon}</div>
            <div>
              <h2>{active.label} Portal</h2>
              <p>{language === 'vi' ? active.descriptionVi : active.descriptionEn}</p>
            </div>
          </div>
          <div className="game-platform-actions">
            <button className="primary" onClick={() => openUrl('', platform)}>{active.embed ? (language === 'vi' ? 'Tải vào Studio' : 'Load in Studio') : (language === 'vi' ? 'Mở tab mới' : 'Open new tab')}</button>
            <button className="secondary" onClick={() => openUrl(input || active.home, platform, 'tab')}>{language === 'vi' ? 'Mở tab riêng' : 'Open tab'}</button>
            <button className="secondary" onClick={() => setInput('')}>{language === 'vi' ? 'Xoá ô nhập' : 'Clear'}</button>
          </div>
        </div>

        <div className="game-open-panel">
          <div className="game-urlbar">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) openUrl(); }}
              placeholder={active.supportsIframeCode
                ? (language === 'vi' ? `Dán link, mã, từ khóa hoặc iframe code của ${active.label}...` : `Paste ${active.label} link, code, keyword, or iframe embed code...`)
                : (language === 'vi' ? `Dán link, mã hoặc từ khóa của ${active.label}...` : `Paste ${active.label} link, code, or keyword...`)}
            />
            <div className="game-url-actions">
              <button className="primary" onClick={() => openUrl()}>{active.embed ? (language === 'vi' ? 'Tải vào khung' : 'Load frame') : (language === 'vi' ? 'Mở tab mới' : 'Open tab')}</button>
              <button className="secondary" onClick={addSaved}>{language === 'vi' ? 'Lưu link' : 'Save link'}</button>
              <button className="secondary" onClick={copyImportPrompt}>{language === 'vi' ? 'Copy prompt AI' : 'Copy AI prompt'}</button>
            </div>
          </div>

          <div className="game-quickbar">
            {quickLinks.map((item) => (
              <button key={item.url} onClick={() => loadQuickLink(item.url)}>{item.label}</button>
            ))}
          </div>
        </div>

        <div className="embed-helper-note">
          <strong>{language === 'vi' ? 'Mẹo nhúng:' : 'Embed tip:'}</strong>{' '}
          {language === 'vi'
            ? 'Một số trang có thể chặn iframe. Nếu khung không tải, hãy bấm Tab riêng. Với Wordwall/Educaplay/H5P/Genially/BookWidgets/Kahoot, có thể dán mã <iframe ...>; Studio sẽ tự lấy src.'
            : 'Some websites may block iframes. If the frame does not load, click New tab. For Wordwall/Educaplay/H5P/Genially/BookWidgets/Kahoot, paste the full <iframe ...> code; Studio extracts the src.'}
        </div>

        {frameActive.embed ? (
          <div className={`game-embed-shell ${iframeFullscreen ? 'pseudo-fullscreen' : ''}`} ref={frameWrapRef}>
            <div className="game-embed-toolbar">
              <div>
                <strong>{frameActive.icon} {frameActive.label} Live Frame</strong>
                <small>{frameUrl}</small>
              </div>
              <div className="preview-actions wrap-actions">
                <button onClick={() => setFrameKey((n) => n + 1)}>{language === 'vi' ? 'Tải lại' : 'Reload'}</button>
                <button onClick={goFullscreen}>{language === 'vi' ? 'Toàn màn hình' : 'Fullscreen'}</button>
                <button onClick={() => window.open(frameUrl, '_blank', 'noopener,noreferrer')}>{language === 'vi' ? 'Tab riêng' : 'New tab'}</button>
                {iframeFullscreen ? <button onClick={() => setIframeFullscreen(false)}>Esc</button> : null}
              </div>
            </div>
            <iframe
              key={frameKey}
              className="game-embed-frame"
              title={`${frameActive.label} embedded in Brian English Studio`}
              src={frameUrl}
              allow="fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera; gamepad; accelerometer; gyroscope"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <div className="frame-fallback-note">
              {language === 'vi'
                ? 'Nếu khung trắng hoặc báo refused to connect, hãy dùng link/mã embed chính thức của hoạt động hoặc bấm Tab riêng.'
                : 'If the frame is blank or says refused to connect, use the official activity embed link/code or click New tab.'}
            </div>
          </div>
        ) : (
          <div className="baamboozle-newtab-panel panel-lite">
            <h3>{language === 'vi' ? `${active.label} dùng tab mới` : `${active.label} opens in a new tab`}</h3>
            <p>{language === 'vi'
              ? 'Website này không nên nhúng trực tiếp. Studio dùng làm cổng mở nhanh, lưu link và tạo prompt nội dung game.'
              : 'This website is better opened in a new tab. Studio works as a quick launcher, saved-link hub, and AI prompt helper.'}</p>
            <button className="primary" onClick={() => openUrl('', platform, 'tab')}>{language === 'vi' ? `Mở ${active.label}` : `Open ${active.label}`}</button>
          </div>
        )}

        <div className="saved-game-links panel-lite">
          <div className="saved-game-head">
            <h3>{language === 'vi' ? `Link đã lưu - ${active.label}` : `Saved links - ${active.label}`}</h3>
            <span>{savedForActive.length}/20</span>
          </div>
          {savedForActive.length === 0 ? (
            <p className="muted-note">{language === 'vi' ? 'Chưa có link nào. Dán link hoặc iframe code rồi bấm Lưu link.' : 'No saved links yet. Paste a link or iframe code, then click Save link.'}</p>
          ) : (
            <div className="saved-link-list">
              {savedForActive.map((item) => (
                <div className="saved-link-item" key={item.url}>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.url}</small>
                  </div>
                  <div>
                    <button className="primary" onClick={() => openSaved(item)}>{language === 'vi' ? 'Mở' : 'Open'}</button>
                    <button className="ghost danger" onClick={() => removeSaved(item.url)}>×</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
