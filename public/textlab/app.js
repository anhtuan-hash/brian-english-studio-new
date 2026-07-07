/* Brian TextLab Activities - original implementation */
const TEMPLATES = [
  {id:"quiz", icon:"✅", name:"Quiz & Check", tag:"MCQ", desc:"Tạo câu hỏi kiểm tra nhanh. Đã gộp Quick Quiz và True/False vào nhóm kiểm tra.", hint:"Mỗi dòng: Câu hỏi | Đáp án đúng | Đáp án sai 1 | Đáp án sai 2 | Đáp án sai 3", sample:"What does meticulous mean? | very careful and detailed | careless | quick | ordinary\nWhich word means extremely useful? | invaluable | irrelevant | harmful | basic\nChoose the noun form of sustain. | sustainability | sustainable | sustainably | sustained"},
  {id:"flashcards", icon:"🃏", name:"Flip Cards", tag:"Cards", desc:"Tạo thẻ lật từ vựng, câu hỏi, định nghĩa hoặc mẫu câu.", hint:"Mỗi dòng: Mặt trước | Mặt sau", sample:"resilience | the ability to recover quickly\nmeticulous | very careful and precise\nplausible | seeming reasonable or likely"},
  {id:"wheel", icon:"🎡", name:"Random Prompt", tag:"Random", desc:"Bốc ngẫu nhiên câu hỏi/nhiệm vụ. Đã gộp Spin Selector, Random Picker và Prompt Cards.", hint:"Mỗi dòng là một câu hỏi, từ khóa hoặc nhiệm vụ để bốc ngẫu nhiên.", sample:"Define resilience\nGive a sentence with meticulous\nExplain transparency\nUse sustainability in a sentence\nAsk a friend a question"},
  {id:"matching", icon:"🔗", name:"Matching", tag:"Pairs", desc:"Nối cặp từ-nghĩa/câu hỏi-đáp án. Đã gộp Match Link và Memory Match về cùng nhóm dữ liệu cặp.", hint:"Mỗi dòng: Mục A | Mục B", sample:"resilience | ability to recover\nmeticulous | careful and detailed\nplausible | reasonable or likely\nundermine | weaken gradually"},
  {id:"cloze", icon:"✍️", name:"Gap Fill / Cloze", tag:"Cloze", desc:"Tạo điền khuyết câu ngắn hoặc đoạn văn. Đã gộp Blank Builder và Cloze Passage.", hint:"Viết câu/đoạn văn, đặt đáp án trong {ngoặc nhọn}.", sample:"A successful school requires {accountability}, {transparency}, and long-term {sustainability}. Teachers should work {collaboratively} to support students."},
  {id:"sentence", icon:"🧩", name:"Unscramble / Sentence Builder", tag:"Order", desc:"Xáo trật tự từ để học sinh ghép lại câu đúng. Dùng cho word order, syntax và sentence practice.", hint:"Mỗi dòng là một câu hoàn chỉnh.", sample:"The students were discussing the environmental issue.\nShe has become increasingly confident.\nTransparency can improve public trust."},
  {id:"ordering", icon:"↕️", name:"Sequence Ordering", tag:"Sequence", desc:"Sắp xếp bước, sự kiện hoặc câu theo đúng thứ tự.", hint:"Mỗi dòng là một mục theo thứ tự đúng.", sample:"Read the question carefully.\nUnderline the keywords.\nEliminate impossible answers.\nChoose the best option.\nReview your answer."},
  {id:"categories", icon:"🧺", name:"Category Sort", tag:"Sort", desc:"Phân loại từ/cụm từ/câu vào nhóm đúng.", hint:"Mỗi dòng: Tên nhóm | Item", sample:"Noun | resilience\nNoun | transparency\nAdjective | meticulous\nAdjective | plausible\nVerb | undermine\nAdverb | objectively"},
  {id:"bingo", icon:"▦", name:"Vocabulary Board", tag:"Board", desc:"Tạo bảng bingo từ danh sách từ/cụm từ để chơi nhanh trong lớp.", hint:"Mỗi dòng là một ô bingo. Cần ít nhất 24 mục.", sample:"resilience\nmeticulous\nplausible\nundermine\ninvaluable\nunprecedented\ntransparency\nsustainability\naccountability\ncomprehensive\ninclusive\ndetrimental\nobjective\nfeasible\nirrelevant\nprofound\nreluctant\ncollaborative\ninnovative\nethical\ncredible\nvalid\nrepresentative\nmaturity\nstability"},
  {id:"wordsearch", icon:"🔍", name:"Word Search", tag:"Puzzle", desc:"Tạo ô chữ tìm từ đơn giản cho từ vựng.", hint:"Mỗi dòng là một từ cần giấu. Nên dùng từ không dấu, không khoảng trắng.", sample:"resilience\nmeticulous\nplausible\nundermine\nvaluable\ntransparent\nsustain\naccountable"},
  {id:"crossword", icon:"🧱", name:"Crossword Lite", tag:"Puzzle", desc:"Tạo crossword dạng clue + ô nhập chữ.", hint:"Mỗi dòng: Đáp án | Gợi ý", sample:"resilience | ability to recover from difficulty\nmeticulous | very careful and detailed\nplausible | seeming reasonable\nundermine | to weaken gradually"},
  {id:"table", icon:"📊", name:"Study Table", tag:"Reference", desc:"Tạo bảng học tập nhanh từ dữ liệu văn bản.", hint:"Mỗi dòng: Cột 1 | Cột 2 | Cột 3 ...", sample:"Word | Family | Meaning\nresilience | resilient / resiliently | ability to recover\nmeticulous | meticulously / meticulousness | very careful\nplausible | plausibly / plausibility | reasonable"}
]

const AI_TEMPLATE_PROMPTS = {
  quiz: "Hãy tạo một bộ câu hỏi trắc nghiệm 4 lựa chọn theo đúng nội dung tôi cung cấp. Mỗi câu phải có 1 đáp án đúng và 3 đáp án nhiễu hợp lý, không trùng ý, phù hợp để kiểm tra nhanh trên lớp.",
  flashcards: "Hãy tạo bộ thẻ lật để học từ vựng/khái niệm. Mặt trước là từ, cụm từ hoặc câu hỏi ngắn; mặt sau là nghĩa, giải thích, ví dụ hoặc đáp án ngắn gọn.",
  wheel: "Hãy tạo danh sách prompt/nhiệm vụ bốc ngẫu nhiên cho hoạt động nói, ôn tập hoặc khởi động. Mỗi dòng là một nhiệm vụ rõ ràng, ngắn, có thể dùng ngay trên lớp.",
  matching: "Hãy tạo các cặp nối phù hợp. Bên trái là từ/cụm từ/câu hỏi; bên phải là nghĩa, định nghĩa, đáp án hoặc collocation tương ứng. Các cặp phải rõ ràng và không gây nhầm lẫn.",
  cloze: "Hãy tạo một đoạn văn hoặc chuỗi câu điền khuyết. Đặt chính xác mỗi đáp án cần điền trong dấu ngoặc nhọn { }. Nội dung phải tự nhiên, có ngữ cảnh và kiểm tra đúng trọng tâm.",
  sentence: "Hãy tạo các câu hoàn chỉnh để học sinh sắp xếp lại trật tự từ. Câu nên vừa đủ dài, có điểm ngữ pháp/từ vựng đáng luyện, không quá mơ hồ.",
  ordering: "Hãy tạo một chuỗi bước, sự kiện hoặc câu cần sắp xếp theo đúng thứ tự. Mỗi dòng là một mục theo thứ tự chuẩn từ đầu đến cuối.",
  categories: "Hãy tạo dữ liệu phân loại. Mỗi dòng gồm tên nhóm và một item thuộc nhóm đó. Các nhóm phải rõ tiêu chí, ví dụ: noun/adjective/verb/adverb, positive/negative, cause/effect, topic groups.",
  bingo: "Hãy tạo danh sách từ/cụm từ đủ nhiều để làm bảng Vocabulary Board/Bingo. Mỗi dòng là một ô. Ưu tiên từ khóa quan trọng, dễ gọi tên trong lớp và không lặp lại.",
  wordsearch: "Hãy tạo danh sách từ khóa để làm Word Search. Mỗi dòng chỉ gồm một từ không dấu, không khoảng trắng, ưu tiên từ vựng trọng tâm và độ dài vừa phải.",
  crossword: "Hãy tạo dữ liệu crossword. Mỗi dòng gồm đáp án và gợi ý. Đáp án nên là một từ không khoảng trắng; gợi ý rõ nghĩa nhưng không lộ trực tiếp đáp án.",
  table: "Hãy tạo bảng học tập từ nội dung tôi cung cấp. Dòng đầu là tiêu đề cột; các dòng sau là dữ liệu. Bảng phải giúp học sinh hệ thống hóa từ vựng, word family, nghĩa, ví dụ hoặc ghi chú."
};

function getTemplateAIPrompt(template = selectedTemplate){
  return AI_TEMPLATE_PROMPTS[template?.id] || `Hãy tạo nội dung phù hợp cho template ${template?.name || "đã chọn"}. Bám sát định dạng nhập liệu của template và trả về dữ liệu có thể dán trực tiếp.`;
}
function resetAIOutputForTemplate(){
  const output = document.getElementById("aiOutput");
  const use = document.getElementById("btnUseAI");
  const append = document.getElementById("btnAppendAI");
  if(output){ output.textContent = ""; output.classList.add("hidden"); }
  if(use) use.disabled = true;
  if(append) append.disabled = true;
}
function applyTemplateAIPrompt(template = selectedTemplate){
  const box = document.getElementById("aiInstruction");
  if(!box) return;
  box.value = getTemplateAIPrompt(template);
  box.dataset.templatePrompt = template?.id || "";
  resetAIOutputForTemplate();
  const status = document.getElementById("aiStatus");
  if(status){
    status.textContent = `Đã nạp prompt mẫu cho ${template?.name || "template"}. Có thể chỉnh lại yêu cầu rồi bấm tạo.`;
    status.dataset.type = "info";
  }
}


let selectedTemplate = TEMPLATES[0];
let zoom = 1;
let currentData = null;
let finished = false;

const $ = sel => document.querySelector(sel);
const preview = $("#activityPreview");
const ready = $("#activityReady");
const input = $("#contentInput");

function escapeHtml(str=""){
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
}
function splitLines(raw){return String(raw||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean)}
function parts(line){return line.split("|").map(x=>x.trim())}
function shuffle(arr){let a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]} return a}
function uid(){return Math.random().toString(36).slice(2,9)}
function normalizeText(text){
  return text.replace(/\t/g," | ").replace(/[ ]+\|[ ]+/g," | ").replace(/[ ]{2,}/g," ").trim();
}
function setTheme(value){document.body.dataset.style=value; localStorage.setItem("btl-style", value)}
function init(){
  const savedStyle = localStorage.getItem("btl-style") || "flat";
  $("#styleSelect").value=savedStyle; setTheme(savedStyle);
  renderTemplateGrid();
  selectTemplate("quiz");
  bindUI();
  input.value = selectedTemplate.sample;
  renderPreview();
}
function renderTemplateGrid(filter=""){
  const grid=$("#templateGrid");
  const q=filter.toLowerCase();
  grid.innerHTML = TEMPLATES.filter(t => (t.name+t.tag+t.desc).toLowerCase().includes(q)).map(t=>`
    <button class="template-card ${t.id===selectedTemplate?.id?'active':''}" data-template="${t.id}">
      <div class="icon">${t.icon}</div>
      <h4>${escapeHtml(t.name)}</h4>
      <span>${escapeHtml(t.tag)}</span>
    </button>
  `).join("");
}
function selectTemplate(id){
  selectedTemplate = TEMPLATES.find(t=>t.id===id) || TEMPLATES[0];
  $("#templateTitle").textContent = `${selectedTemplate.icon} ${selectedTemplate.name}`;
  $("#templateDescription").textContent = selectedTemplate.desc;
  $("#templateHint").textContent = selectedTemplate.hint;
  input.placeholder = selectedTemplate.hint;
  applyTemplateAIPrompt(selectedTemplate);
  renderTemplateGrid($("#searchTemplates").value || "");
  renderPreview();
}
function bindUI(){
  $("#templateGrid").addEventListener("click", e=>{
    const card=e.target.closest("[data-template]");
    if(card) selectTemplate(card.dataset.template);
  });
  $("#searchTemplates").addEventListener("input", e=>renderTemplateGrid(e.target.value));
  $("#styleSelect").addEventListener("change", e=>setTheme(e.target.value));
  $("#btnSample").addEventListener("click", ()=>{input.value=selectedTemplate.sample; renderPreview()});
  $("#btnClear").addEventListener("click", ()=>{input.value=""; renderPreview()});
  $("#btnNormalize").addEventListener("click", ()=>{input.value=normalizeText(input.value); renderPreview()});
  $("#btnCopyPrompt").addEventListener("click", copyAIPrompt);
  $("#fileInput").addEventListener("change", handleUpload);
  input.addEventListener("input", debounce(renderPreview, 250));
  $("#zoomIn").addEventListener("click", ()=>setZoom(zoom+.1));
  $("#zoomOut").addEventListener("click", ()=>setZoom(zoom-.1));
  $("#btnFinish").addEventListener("click", finishActivity);
  $("#btnDownload").addEventListener("click", downloadWork);
  $("#btnNew").addEventListener("click", resetAll);
  $("#btnGuideVi").addEventListener("click", ()=>$("#modalVi").showModal());
  $("#btnGuideEn").addEventListener("click", ()=>$("#modalEn").showModal());
  $("#btnOnlineGuide").addEventListener("click", ()=>$("#modalOnline").showModal());
  document.body.addEventListener("click", e=>{ if(e.target.matches("[data-close]")) e.target.closest("dialog").close(); });
  bindAIUI();
}
function debounce(fn,ms){let t; return (...args)=>{clearTimeout(t); t=setTimeout(()=>fn(...args),ms)}}
function setZoom(v){
  zoom = Math.min(1.6, Math.max(.6, Number(v.toFixed(1))));
  preview.style.transform = `scale(${zoom})`;
  $("#zoomLevel").textContent = `${Math.round(zoom*100)}%`;
}
function parseData(id, raw){
  const lines = splitLines(raw);
  if(!lines.length) return [];
  switch(id){
    case "quiz": return lines.map((l,i)=>{const p=parts(l); const correct=p[1]||""; return {q:p[0]||`Question ${i+1}`, correct, choices:shuffle([correct,...p.slice(2).filter(Boolean)])}});
    case "truefalse": return lines.map(l=>{const p=parts(l); return {statement:p[0]||"", answer:/^(true|t|đúng|dung|yes|y|1)$/i.test(p[1]||"")}});
    case "flashcards": return lines.map(l=>{const p=parts(l); return {front:p[0]||"", back:p[1]||""}});
    case "matching":
    case "memory": return lines.map((l,i)=>{const p=parts(l); return {id:i,a:p[0]||"",b:p[1]||""}});
    case "fillblank":
    case "cloze": return {text: raw, answers: [...raw.matchAll(/\{([^}]+)\}/g)].map(m=>m[1].trim())};
    case "unscramble": return lines.map(l=>{const p=parts(l); return {word:p[0]||"", hint:p[1]||""}});
    case "sentence": return lines.map(l=>l.trim()).filter(Boolean);
    case "ordering": return lines.map((text,i)=>({text, order:i}));
    case "categories": return lines.map(l=>{const p=parts(l); return {cat:p[0]||"Other", item:p[1]||""}}).filter(x=>x.item);
    case "bingo": return lines;
    case "wordsearch": return lines.map(w=>w.replace(/\s+/g,"").toUpperCase()).filter(Boolean);
    case "crossword": return lines.map(l=>{const p=parts(l); return {word:(p[0]||"").replace(/\s+/g,"").toUpperCase(), clue:p[1]||""}}).filter(x=>x.word);
    case "prompts": return lines;
    case "table": return lines.map(l=>parts(l));
    case "wheel":
    case "picker":
    default: return lines;
  }
}
function renderPreview(){
  const raw = input.value.trim();
  finished = false;
  $("#inputAlert").classList.toggle("hidden", !!raw);
  if(!raw){
    preview.className="activity-stage empty";
    preview.innerHTML="Activity preview appears here...";
    return;
  }
  try{
    currentData = parseData(selectedTemplate.id, raw);
    preview.className="activity-stage";
    renderActivity(preview, selectedTemplate.id, currentData, {title:selectedTemplate.name, mode:"preview"});
  }catch(err){
    preview.className="activity-stage empty";
    preview.innerHTML=`Không thể tạo preview. Kiểm tra format nhập liệu.<br><small>${escapeHtml(err.message)}</small>`;
  }
}
function finishActivity(){
  if(!input.value.trim()){
    $("#inputAlert").classList.remove("hidden");
    return;
  }
  currentData = parseData(selectedTemplate.id, input.value.trim());
  ready.className="activity-stage";
  renderActivity(ready, selectedTemplate.id, currentData, {title:selectedTemplate.name, mode:"ready"});
  finished = true;
  document.getElementById("readyPanel").scrollIntoView({behavior:"smooth", block:"start"});
}
function resetAll(){
  input.value="";
  ready.className="activity-stage empty";
  ready.innerHTML="Sau khi hoàn tất, hoạt động sẽ xuất hiện tại đây.";
  renderPreview();
}
function handleUpload(e){
  const file = e.target.files?.[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = () => {input.value = String(reader.result||""); renderPreview()};
  reader.readAsText(file);
}
function copyAIPrompt(){
  const prompt = `Bạn là trợ lý soạn hoạt động dạy tiếng Anh. Hãy chuyển nội dung bài học thành dữ liệu cho template "${selectedTemplate.name}".\n\nPrompt mẫu của giáo viên:\n${getTemplateAIPrompt(selectedTemplate)}\n\nĐịnh dạng bắt buộc:\n${selectedTemplate.hint}\n\nTrả về đúng dữ liệu có thể dán trực tiếp, không thêm giải thích.`;
  navigator.clipboard?.writeText(prompt);
  alert("Đã copy AI prompt.");
}
function renderActivity(container, id, data, options={}){
  container.innerHTML = ACTIVITY_RENDERERS[id]?.(data, options) || `<p>Unsupported activity.</p>`;
  bindActivity(container, id, data);
}

/* Renderers */
const ACTIVITY_RENDERERS = {
 quiz(data,opt){return `<div class="act" data-act="quiz"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Quiz")}</h2><div class="act-sub">Choose the best answer.</div></div><div class="score-pill">Score: <span data-score>0</span>/${data.length}</div></div><div class="card-stack">${data.map((q,i)=>`<div class="q-card" data-q="${i}" data-correct="${escapeHtml(q.correct)}"><b>${i+1}. ${escapeHtml(q.q)}</b><div class="q-options">${q.choices.map(c=>`<button class="option-btn" data-answer="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}</div></div>`).join("")}</div><div class="toolbar"><button class="btn ghost" data-reset-activity>Reset</button></div></div>`},
 truefalse(data,opt){return `<div class="act" data-act="tf"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"True / False")}</h2><div class="act-sub">Decide whether each statement is true or false.</div></div><div class="score-pill">Score: <span data-score>0</span>/${data.length}</div></div><div class="card-stack">${data.map((q,i)=>`<div class="q-card" data-q="${i}" data-answer="${q.answer}"><b>${i+1}. ${escapeHtml(q.statement)}</b><div class="q-options"><button class="option-btn" data-tf="true">True</button><button class="option-btn" data-tf="false">False</button></div></div>`).join("")}</div><div class="toolbar"><button class="btn ghost" data-reset-activity>Reset</button></div></div>`},
 flashcards(data,opt){return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Flashcards")}</h2><div class="act-sub">Click a card to flip.</div></div></div><div class="flip-grid">${data.map((c,i)=>`<div class="flip-card" data-front="${escapeHtml(c.front)}" data-back="${escapeHtml(c.back)}">${escapeHtml(c.front)}<small>click to flip</small></div>`).join("")}</div></div>`},
 wheel(data,opt){const n=Math.max(data.length,1); const colors=["#1479ff","#2fd2ff","#7c3aed","#17b26a","#f59e0b","#f04438","#38bdf8","#6366f1"]; const grad=data.map((_,i)=>`${colors[i%colors.length]} ${i*100/n}% ${(i+1)*100/n}%`).join(","); return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Spin Selector")}</h2><div class="act-sub">Spin to choose a random item.</div></div></div><div class="wheel-wrap"><div class="wheel" style="background:conic-gradient(${grad})" data-rotation="0"></div><button class="btn primary" data-spin>Spin</button><div class="prompt-card" data-spin-result>Ready?</div><div class="wheel-labels">${data.map(x=>`<span class="chip">${escapeHtml(x)}</span>`).join("")}</div></div></div>`},
 picker(data,opt){return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Random Picker")}</h2><div class="act-sub">Pick one item from your list.</div></div></div><div class="prompt-card" data-pick-result>Click Pick</div><div class="toolbar"><button class="btn primary" data-pick>Pick</button></div><div class="wheel-labels">${data.map(x=>`<span class="chip">${escapeHtml(x)}</span>`).join("")}</div></div>`},
 matching(data,opt){const left=shuffle(data), right=shuffle(data); return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Matching")}</h2><div class="act-sub">Click one item from each column to match.</div></div><div class="score-pill">Matched: <span data-matched>0</span>/${data.length}</div></div><div class="grid-two"><div class="match-list">${left.map(x=>`<button class="match-btn" data-side="a" data-id="${x.id}">${escapeHtml(x.a)}</button>`).join("")}</div><div class="match-list">${right.map(x=>`<button class="match-btn" data-side="b" data-id="${x.id}">${escapeHtml(x.b)}</button>`).join("")}</div></div></div>`},
 memory(data,opt){const cards=shuffle(data.flatMap(x=>[{pid:x.id,text:x.a},{pid:x.id,text:x.b}])); return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Memory Match")}</h2><div class="act-sub">Flip cards and find pairs.</div></div><div class="score-pill">Pairs: <span data-pairs>0</span>/${data.length}</div></div><div class="memory-grid">${cards.map((c,i)=>`<button class="memory-card" data-pid="${c.pid}" data-text="${escapeHtml(c.text)}" data-index="${i}">?</button>`).join("")}</div></div>`},
 fillblank(data,opt){return renderBlanks(data,opt,"Blank Builder")},
 cloze(data,opt){return renderBlanks(data,opt,"Cloze Passage")},
 unscramble(data,opt){return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Word Scramble")}</h2><div class="act-sub">Unscramble each word.</div></div></div><div class="card-stack">${data.map((x,i)=>{const scrambled=shuffle(x.word.toUpperCase().split("")).join(" ");return `<div class="q-card"><b>${i+1}. ${escapeHtml(scrambled)}</b><p>${escapeHtml(x.hint)}</p><input class="blank-input" data-unscramble="${escapeHtml(x.word.toLowerCase())}" placeholder="Your answer"></div>`}).join("")}</div><div class="toolbar"><button class="btn primary" data-check-unscramble>Check Answers</button></div><div class="feedback" data-feedback></div></div>`},
 sentence(data,opt){return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Sentence Builder")}</h2><div class="act-sub">Click words to rebuild each sentence.</div></div></div><div class="card-stack">${data.map((s,i)=>{const words=s.split(/\s+/); return `<div class="q-card" data-sentence="${escapeHtml(s)}"><b>${i+1}.</b><div class="sentence-board" data-board></div><div class="toolbar">${shuffle(words).map(w=>`<button class="word-chip" data-word="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join("")}</div><button class="btn ghost" data-check-sentence>Check</button><div class="feedback"></div></div>`}).join("")}</div></div>`},
 ordering(data,opt){const items=shuffle(data); return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Order Race")}</h2><div class="act-sub">Move items into the correct order.</div></div></div><div class="match-list" data-order-list>${items.map(x=>`<div class="q-card" data-order="${x.order}"><b>${escapeHtml(x.text)}</b><div class="toolbar"><button class="btn ghost" data-up>↑</button><button class="btn ghost" data-down>↓</button></div></div>`).join("")}</div><div class="toolbar"><button class="btn primary" data-check-order>Check Order</button></div><div class="feedback" data-feedback></div></div>`},
 categories(data,opt){const cats=[...new Set(data.map(x=>x.cat))]; const items=shuffle(data); return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Category Sort")}</h2><div class="act-sub">Select an item, then click its category.</div></div><div class="score-pill">Placed: <span data-placed>0</span>/${items.length}</div></div><div class="toolbar" data-cat-items>${items.map(x=>`<button class="chip" data-item="${escapeHtml(x.item)}" data-cat="${escapeHtml(x.cat)}">${escapeHtml(x.item)}</button>`).join("")}</div><div class="grid-two">${cats.map(c=>`<div class="drop-box" data-catbox="${escapeHtml(c)}"><h3>${escapeHtml(c)}</h3><div class="match-list"></div></div>`).join("")}</div></div>`},
 bingo(data,opt){let cells=shuffle(data).slice(0,24); cells.splice(12,0,"FREE"); return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Vocabulary Bingo")}</h2><div class="act-sub">Click cells as items are called.</div></div><div class="score-pill" data-bingo-status>Ready</div></div><div class="bingo-grid">${cells.map((x,i)=>`<button class="bingo-cell ${x==="FREE"?"on":""}" data-bingo="${i}">${escapeHtml(x)}</button>`).join("")}</div></div>`},
 wordsearch(data,opt){const grid=makeWordSearch(data); return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Word Search")}</h2><div class="act-sub">Click letters in a straight line to find words.</div></div></div><div class="toolbar">Words: ${data.map(w=>`<span class="chip" data-ws-word="${w}">${escapeHtml(w)}</span>`).join("")}</div><div class="wordsearch">${grid.map((row,r)=>`<div class="ws-row">${row.map((ch,c)=>`<button class="ws-cell" data-r="${r}" data-c="${c}">${ch}</button>`).join("")}</div>`).join("")}</div><div class="toolbar"><button class="btn ghost" data-clear-ws>Clear selection</button></div><div class="feedback" data-feedback></div></div>`},
 crossword(data,opt){return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Crossword Lite")}</h2><div class="act-sub">Type each answer using the clues.</div></div></div>${data.map((x,i)=>`<div class="crossword-row" data-word="${x.word}"><div><b>${i+1}.</b> ${escapeHtml(x.clue)}</div><div>${x.word.split("").map((_,j)=>`<input maxlength="1" class="letter-input" data-letter="${j}">`).join("")}</div></div>`).join("")}<div class="toolbar"><button class="btn primary" data-check-crossword>Check Answers</button><button class="btn ghost" data-show-crossword>Show Answers</button></div><div class="feedback" data-feedback></div></div>`},
 prompts(data,opt){return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Prompt Cards")}</h2><div class="act-sub">Draw a random speaking prompt.</div></div></div><div class="prompt-card" data-prompt-result>${escapeHtml(data[0]||"Prompt")}</div><div class="toolbar"><button class="btn primary" data-next-prompt>Next Prompt</button></div></div>`},
 table(data,opt){const head=data[0]||[]; const rows=data.slice(1); return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||"Study Table")}</h2><div class="act-sub">Reference table generated from your text.</div></div></div><div class="table-wrap"><table class="act-table"><thead><tr>${head.map(h=>`<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${head.map((_,i)=>`<td>${escapeHtml(r[i]||"")}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`}
};
function renderBlanks(data,opt,title){
  let i=0;
  const html = escapeHtml(data.text).replace(/\{([^}]+)\}/g,()=>`<input class="blank-input" data-blank="${i++}" placeholder="answer">`);
  return `<div class="act"><div class="act-header"><div><h2 class="act-title">${escapeHtml(opt.title||title)}</h2><div class="act-sub">Fill in the blanks, then check.</div></div></div><div class="q-card" data-answers="${escapeHtml(JSON.stringify(data.answers))}">${html.replace(/\n/g,"<br>")}</div><div class="toolbar"><button class="btn primary" data-check-blanks>Check Answers</button><button class="btn ghost" data-show-blanks>Show Answers</button></div><div class="feedback" data-feedback></div></div>`;
}
function makeWordSearch(words){
  const size=Math.max(12, Math.min(18, Math.max(...words.map(w=>w.length), 8)+4));
  const grid=Array.from({length:size},()=>Array.from({length:size},()=>null));
  words.forEach((word,idx)=>{
    let placed=false;
    for(let tries=0; tries<100 && !placed; tries++){
      const horizontal = Math.random()>.35;
      const r=Math.floor(Math.random()*(horizontal?size:size-word.length));
      const c=Math.floor(Math.random()*(horizontal?size-word.length:size));
      let ok=true;
      for(let i=0;i<word.length;i++){
        const rr=r+(horizontal?0:i), cc=c+(horizontal?i:0);
        if(grid[rr][cc] && grid[rr][cc]!==word[i]) ok=false;
      }
      if(ok){for(let i=0;i<word.length;i++){const rr=r+(horizontal?0:i), cc=c+(horizontal?i:0); grid[rr][cc]=word[i]} placed=true;}
    }
  });
  const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return grid.map(row=>row.map(ch=>ch || letters[Math.floor(Math.random()*letters.length)]));
}

/* Binders */
function bindActivity(container,id,data){
  container.querySelectorAll("[data-reset-activity]").forEach(b=>b.onclick=()=>renderActivity(container,id,data,{title:selectedTemplate?.name||"Activity"}));
  if(id==="quiz"){
    container.addEventListener("click", function onQuiz(e){
      const btn=e.target.closest(".option-btn"); if(!btn || !container.contains(btn)) return;
      const card=btn.closest(".q-card"); if(card.dataset.done) return;
      const correct=card.dataset.correct; card.dataset.done="1";
      card.querySelectorAll(".option-btn").forEach(x=>{ if(x.dataset.answer===correct) x.classList.add("correct")});
      if(btn.dataset.answer!==correct) btn.classList.add("wrong");
      updateScore(container,".q-card",".option-btn.correct");
    }, {once:false});
  }
  if(id==="truefalse"){
    container.addEventListener("click", e=>{
      const btn=e.target.closest("[data-tf]"); if(!btn) return;
      const card=btn.closest(".q-card"); if(card.dataset.done) return; card.dataset.done="1";
      const ok=String(card.dataset.answer)===String(btn.dataset.tf);
      btn.classList.add(ok?"correct":"wrong");
      card.querySelector(`[data-tf="${card.dataset.answer}"]`)?.classList.add("correct");
      updateScoreTF(container);
    });
  }
  if(id==="flashcards"){
    container.querySelectorAll(".flip-card").forEach(card=>card.onclick=()=>{
      const showingBack=card.dataset.state==="back"; card.dataset.state=showingBack?"front":"back";
      card.innerHTML=escapeHtml(showingBack?card.dataset.front:card.dataset.back)+`<small>click to flip</small>`;
    });
  }
  if(id==="wheel"){
    container.querySelector("[data-spin]")?.addEventListener("click",()=>{
      const wheel=container.querySelector(".wheel");
      const result=container.querySelector("[data-spin-result]");
      const index=Math.floor(Math.random()*data.length);
      const old=Number(wheel.dataset.rotation||0);
      const rot=old+1440+(360-(index*360/data.length));
      wheel.dataset.rotation=rot; wheel.style.transform=`rotate(${rot}deg)`;
      setTimeout(()=>{result.textContent=data[index]}, 2800);
    });
  }
  if(id==="picker"){
    container.querySelector("[data-pick]")?.addEventListener("click",()=>{container.querySelector("[data-pick-result]").textContent=data[Math.floor(Math.random()*data.length)]});
  }
  if(id==="matching"){
    let sel=null, matched=0;
    container.querySelectorAll(".match-btn").forEach(btn=>btn.onclick=()=>{
      if(btn.classList.contains("correct")) return;
      if(!sel){sel=btn; btn.classList.add("selected"); return;}
      if(sel===btn){sel.classList.remove("selected"); sel=null; return;}
      const ok=sel.dataset.id===btn.dataset.id && sel.dataset.side!==btn.dataset.side;
      if(ok){sel.classList.add("correct"); btn.classList.add("correct"); matched++; container.querySelector("[data-matched]").textContent=matched}
      else{btn.classList.add("wrong"); setTimeout(()=>btn.classList.remove("wrong"),600)}
      sel.classList.remove("selected"); sel=null;
    });
  }
  if(id==="memory"){
    let open=[]; let pairs=0;
    container.querySelectorAll(".memory-card").forEach(card=>card.onclick=()=>{
      if(card.classList.contains("done") || open.includes(card)) return;
      card.textContent=card.dataset.text; card.classList.add("revealed"); open.push(card);
      if(open.length===2){
        if(open[0].dataset.pid===open[1].dataset.pid){open.forEach(c=>c.classList.add("done")); pairs++; container.querySelector("[data-pairs]").textContent=pairs; open=[]}
        else{setTimeout(()=>{open.forEach(c=>{c.textContent="?"; c.classList.remove("revealed")}); open=[]},750)}
      }
    });
  }
  if(id==="fillblank" || id==="cloze"){
    bindBlanks(container);
  }
  if(id==="unscramble"){
    container.querySelector("[data-check-unscramble]")?.addEventListener("click",()=>{
      let ok=0, total=0;
      container.querySelectorAll("[data-unscramble]").forEach(inp=>{total++; const good=inp.value.trim().toLowerCase()===inp.dataset.unscramble.toLowerCase(); inp.classList.toggle("correct",good); inp.classList.toggle("wrong",!good); if(good) ok++;});
      container.querySelector("[data-feedback]").textContent=`${ok}/${total} correct.`;
    });
  }
  if(id==="sentence"){
    container.querySelectorAll(".word-chip").forEach(chip=>chip.onclick=()=>{
      if(chip.disabled) return; const card=chip.closest(".q-card"); const b=card.querySelector("[data-board]");
      const clone=document.createElement("button"); clone.className="word-chip"; clone.textContent=chip.dataset.word; clone.onclick=()=>{chip.disabled=false; clone.remove()};
      b.appendChild(clone); chip.disabled=true;
    });
    container.querySelectorAll("[data-check-sentence]").forEach(btn=>btn.onclick=()=>{
      const card=btn.closest(".q-card"); const built=[...card.querySelector("[data-board]").children].map(x=>x.textContent).join(" ");
      const ok=built===card.dataset.sentence; card.querySelector(".feedback").textContent=ok?"Correct!":"Try again."; card.querySelector(".feedback").style.color=ok?"#05603a":"#b42318";
    });
  }
  if(id==="ordering"){
    container.querySelectorAll("[data-up]").forEach(btn=>btn.onclick=()=>{const item=btn.closest(".q-card"); if(item.previousElementSibling)item.parentNode.insertBefore(item,item.previousElementSibling)});
    container.querySelectorAll("[data-down]").forEach(btn=>btn.onclick=()=>{const item=btn.closest(".q-card"); if(item.nextElementSibling)item.parentNode.insertBefore(item.nextElementSibling,item)});
    container.querySelector("[data-check-order]")?.addEventListener("click",()=>{const arr=[...container.querySelectorAll("[data-order]")].map(x=>Number(x.dataset.order)); const ok=arr.every((v,i)=>v===i); container.querySelector("[data-feedback]").textContent=ok?"Correct order!":"Not yet. Move the items again.";});
  }
  if(id==="categories"){
    let picked=null; let placed=0;
    container.querySelectorAll("[data-item]").forEach(btn=>btn.onclick=()=>{picked=btn; container.querySelectorAll("[data-item]").forEach(x=>x.classList.remove("selected")); btn.classList.add("selected")});
    container.querySelectorAll("[data-catbox]").forEach(box=>box.onclick=()=>{
      if(!picked) return;
      const ok=picked.dataset.cat===box.dataset.catbox;
      if(ok){const span=document.createElement("span"); span.className="chip correct"; span.textContent=picked.dataset.item; box.querySelector(".match-list").appendChild(span); picked.remove(); picked=null; placed++; container.querySelector("[data-placed]").textContent=placed}
      else{box.classList.add("wrong"); setTimeout(()=>box.classList.remove("wrong"),500)}
    });
  }
  if(id==="bingo"){
    container.querySelectorAll(".bingo-cell").forEach(cell=>cell.onclick=()=>{cell.classList.toggle("on"); checkBingo(container)});
  }
  if(id==="wordsearch"){
    let selected=[];
    container.querySelectorAll(".ws-cell").forEach(cell=>cell.onclick=()=>{cell.classList.toggle("sel"); selected=[...container.querySelectorAll(".ws-cell.sel")]; checkWordSelection(container,selected)});
    container.querySelector("[data-clear-ws]")?.addEventListener("click",()=>{container.querySelectorAll(".ws-cell.sel").forEach(c=>c.classList.remove("sel")); selected=[]});
  }
  if(id==="crossword"){
    container.querySelector("[data-check-crossword]")?.addEventListener("click",()=>{
      let ok=0,total=0;
      container.querySelectorAll("[data-word]").forEach(row=>{total++; const val=[...row.querySelectorAll(".letter-input")].map(i=>i.value.toUpperCase()).join(""); const good=val===row.dataset.word; row.classList.toggle("correct",good); row.classList.toggle("wrong",!good); if(good) ok++;});
      container.querySelector("[data-feedback]").textContent=`${ok}/${total} correct.`;
    });
    container.querySelector("[data-show-crossword]")?.addEventListener("click",()=>{container.querySelectorAll("[data-word]").forEach(row=>{row.dataset.word.split("").forEach((ch,i)=>row.querySelectorAll(".letter-input")[i].value=ch)})});
  }
  if(id==="prompts"){
    container.querySelector("[data-next-prompt]")?.addEventListener("click",()=>{container.querySelector("[data-prompt-result]").textContent=data[Math.floor(Math.random()*data.length)]});
  }
}
function updateScore(container){
  let score=0; container.querySelectorAll(".q-card").forEach(card=>{const chosen=[...card.querySelectorAll(".option-btn")].find(b=>b.classList.contains("correct") && b.dataset.answer===card.dataset.correct && card.dataset.done); const wrong=[...card.querySelectorAll(".option-btn")].some(b=>b.classList.contains("wrong")); if(chosen && !wrong) score++;});
  container.querySelector("[data-score]").textContent=score;
}
function updateScoreTF(container){
  let score=0; container.querySelectorAll(".q-card").forEach(card=>{const btn=card.querySelector(".option-btn.correct"); if(btn && btn.dataset.tf===card.dataset.answer) score++;});
  container.querySelector("[data-score]").textContent=score;
}
function bindBlanks(container){
  const card=container.querySelector("[data-answers]");
  const answers=JSON.parse(card.dataset.answers||"[]");
  container.querySelector("[data-check-blanks]")?.addEventListener("click",()=>{
    let ok=0;
    container.querySelectorAll("[data-blank]").forEach(inp=>{const idx=Number(inp.dataset.blank); const good=inp.value.trim().toLowerCase()===String(answers[idx]).toLowerCase(); inp.classList.toggle("correct",good); inp.classList.toggle("wrong",!good); if(good)ok++;});
    container.querySelector("[data-feedback]").textContent=`${ok}/${answers.length} correct.`;
  });
  container.querySelector("[data-show-blanks]")?.addEventListener("click",()=>container.querySelectorAll("[data-blank]").forEach(inp=>inp.value=answers[Number(inp.dataset.blank)]||""));
}
function checkBingo(container){
  const on=[...container.querySelectorAll(".bingo-cell")].map(c=>c.classList.contains("on"));
  const wins=[];
  for(let r=0;r<5;r++) wins.push([0,1,2,3,4].every(c=>on[r*5+c]));
  for(let c=0;c<5;c++) wins.push([0,1,2,3,4].every(r=>on[r*5+c]));
  wins.push([0,6,12,18,24].every(i=>on[i])); wins.push([4,8,12,16,20].every(i=>on[i]));
  container.querySelector("[data-bingo-status]").textContent=wins.some(Boolean)?"BINGO!":"Keep going";
}
function checkWordSelection(container,selected){
  const text=selected.map(c=>c.textContent).join("");
  const rev=text.split("").reverse().join("");
  const word=[...container.querySelectorAll("[data-ws-word]")].find(w=>w.dataset.wsWord===text || w.dataset.wsWord===rev);
  if(word){selected.forEach(c=>{c.classList.add("found"); c.classList.remove("sel")}); word.classList.add("correct"); container.querySelector("[data-feedback]").textContent=`Found: ${word.dataset.wsWord}`;}
}

/* Export ZIP without external libraries */
function crc32(str){
  const table = crc32.table || (crc32.table = (()=>{let c, table=[]; for(let n=0;n<256;n++){c=n; for(let k=0;k<8;k++) c=((c&1)?(0xEDB88320^(c>>>1)):(c>>>1)); table[n]=c>>>0;} return table})());
  let crc=0^(-1); for(let i=0;i<str.length;i++) crc=(crc>>>8)^table[(crc^str.charCodeAt(i))&0xFF]; return (crc^(-1))>>>0;
}
function strToU8(str){return new TextEncoder().encode(str)}
function dosDateTime(date=new Date()){
  const time=(date.getHours()<<11)|(date.getMinutes()<<5)|(Math.floor(date.getSeconds()/2));
  const dosdate=((date.getFullYear()-1980)<<9)|((date.getMonth()+1)<<5)|date.getDate();
  return {time,dosdate};
}
function u16(n){return [n&255,(n>>8)&255]}
function u32(n){return [n&255,(n>>8)&255,(n>>16)&255,(n>>24)&255]}
function makeZip(files){
  let localParts=[], centralParts=[], offset=0; const dt=dosDateTime();
  files.forEach(file=>{
    const nameBytes=strToU8(file.name), dataBytes=strToU8(file.content), crc=crc32(file.content), size=dataBytes.length;
    const local=new Uint8Array([0x50,0x4b,0x03,0x04,20,0,0,0,0,0,...u16(dt.time),...u16(dt.dosdate),...u32(crc),...u32(size),...u32(size),...u16(nameBytes.length),0,0]);
    localParts.push(local,nameBytes,dataBytes);
    const central=new Uint8Array([0x50,0x4b,0x01,0x02,20,0,20,0,0,0,0,0,...u16(dt.time),...u16(dt.dosdate),...u32(crc),...u32(size),...u32(size),...u16(nameBytes.length),0,0,0,0,0,0,0,0,0,0,...u32(offset)]);
    centralParts.push(central,nameBytes);
    offset += local.length + nameBytes.length + dataBytes.length;
  });
  const centralSize=centralParts.reduce((s,p)=>s+p.length,0);
  const end=new Uint8Array([0x50,0x4b,0x05,0x06,0,0,0,0,...u16(files.length),...u16(files.length),...u32(centralSize),...u32(offset),0,0]);
  return new Blob([...localParts,...centralParts,end], {type:"application/zip"});
}
function standaloneIndex(){
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(selectedTemplate.name)} - Brian Activity</title><link rel="stylesheet" href="style.css"></head><body><main class="standalone"><section class="activity-stage" id="stage"></section></main><script src="activity.js"><\/script></body></html>`;
}
function standaloneJs(){
  const id=selectedTemplate.id, raw=input.value.trim(), title=selectedTemplate.name;
  const core = document.querySelector("script[src='app.js']") ? "" : "";
  return `const __ACTIVITY_ID__=${JSON.stringify(id)};\nconst __RAW__=${JSON.stringify(raw)};\nconst __TITLE__=${JSON.stringify(title)};\n` + STANDALONE_CORE + `\nconst selectedTemplate={name:__TITLE__}; const data=parseData(__ACTIVITY_ID__,__RAW__); renderActivity(document.getElementById("stage"),__ACTIVITY_ID__,data,{title:__TITLE__});`;
}
function downloadWork(){
  if(!finished) finishActivity();
  const files=[
    {name:"index.html", content:standaloneIndex()},
    {name:"style.css", content:document.querySelector("style")?.textContent || EXPORT_CSS},
    {name:"activity.js", content:standaloneJs()},
    {name:"README.txt", content:"Open index.html to use the activity offline, or upload this folder to a static host such as Netlify/Vercel/GitHub Pages."}
  ];
  if(!files[1].content.trim()) files[1].content = EXPORT_CSS;
  const blob=makeZip(files);
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`brian-activity-${selectedTemplate.id}.zip`; a.click(); URL.revokeObjectURL(a.href);
}
const EXPORT_CSS = `@font-face{font-family:BrianGesco;src:local('1FTV HF Gesco'),local('1FTVHFGesco'),local('1FTV HF Gesco Regular'),local('1FTV-HF-Gesco'),url('/fonts/BrianGesco.ttf?v=6.8') format('truetype'),url('/fonts/1FTV-HF-Gesco-id0oy5%202%202%283%29.ttf') format('truetype');font-weight:100 900;font-style:normal;font-display:swap}:root{--md-primary:#4d5edb;--md-on-primary:#fff;--md-primary-container:#e1e5ff;--md-on-primary-container:#111b62;--md-surface:#fbf8ff;--md-surface-low:#f5f1fb;--md-card:#fff;--md-text:#1c1b20;--md-muted:#49454f;--md-outline:#cac4d0;--md-e1:0 1px 2px rgba(38,36,45,.08),0 1px 3px 1px rgba(38,36,45,.05);--md-e2:0 2px 6px rgba(38,36,45,.10),0 8px 22px rgba(77,94,219,.08);--md-e3:0 8px 18px rgba(38,36,45,.12),0 18px 42px rgba(77,94,219,.12)}html,body,body *,button,input,textarea,select,option{font-family:BrianGesco,'1FTV HF Gesco','1FTVHFGesco','1FTV-HF-Gesco',Inter,system-ui,Arial,sans-serif!important;box-sizing:border-box}body{background:radial-gradient(circle at 8% 0%,color-mix(in srgb,var(--md-primary-container) 78%,transparent),transparent 32%),linear-gradient(180deg,var(--md-surface),var(--md-surface-low));margin:0;padding:24px;color:var(--md-text)}.standalone{max-width:1100px;margin:0 auto}.activity-stage{background:var(--md-card);border:1px solid var(--md-outline);border-radius:28px;padding:22px;box-shadow:var(--md-e2)}button{font:inherit}.btn{border:0;border-radius:999px;padding:10px 14px;font-weight:900;cursor:pointer;background:#fff;color:var(--md-text)}.primary,.btn.primary{background:var(--md-primary);color:var(--md-on-primary)}.ghost,.btn.ghost{background:var(--md-primary-container);color:var(--md-on-primary-container)}.q-card,.mini-card,.drop-box,.clue-card,.flip-card,.prompt-card{border:1px solid var(--md-outline);border-radius:22px;padding:16px;background:#fff;box-shadow:var(--md-e1)}.card-stack{display:grid;gap:14px}.option-btn,.chip,.match-btn,.cell-btn,.word-chip,.category-chip,.memory-card,.bingo-cell,.ws-cell,.letter-input{border:1px solid var(--md-outline);background:var(--md-surface-low);border-radius:18px;padding:10px 12px;cursor:pointer;font-weight:800}.correct{background:#d7f8e7!important;border-color:#7fdba9!important;color:#064c38}.wrong{background:#ffdad6!important;border-color:#ffb4ab!important;color:#8c1d18}.act-header{display:flex;justify-content:space-between;gap:12px;margin-bottom:14px}.act-title{margin:0;font-size:30px}.act-sub{color:var(--md-muted);font-weight:700}.score-pill{background:var(--md-primary-container);color:var(--md-on-primary-container);padding:9px 13px;border-radius:999px;font-weight:900}.q-options{display:grid;gap:8px;margin-top:12px}.flip-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px}.flip-card{min-height:150px;display:grid;place-items:center;text-align:center;background:linear-gradient(135deg,var(--md-primary-container),#fff);cursor:pointer;font-size:20px;font-weight:900}.wheel-wrap{display:grid;place-items:center;gap:16px}.wheel{width:min(360px,80vw);aspect-ratio:1;border-radius:50%;border:12px solid #fff;box-shadow:var(--md-e3);transition:transform 3s cubic-bezier(.12,.8,.22,1);position:relative}.prompt-card{font-size:26px;font-weight:900;text-align:center;padding:36px;background:linear-gradient(135deg,var(--md-primary-container),#fff)}.grid-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.match-list{display:grid;gap:8px}.memory-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}.memory-card{min-height:88px;display:grid;place-items:center;text-align:center}.memory-card.revealed,.memory-card.done{background:#fff}.blank-input{border:1px solid var(--md-outline);border-radius:14px;padding:8px;min-width:120px;margin:0 4px}.toolbar{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.feedback{margin-top:10px;font-weight:900}.bingo-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.bingo-cell{aspect-ratio:1;padding:6px;font-size:12px;overflow:hidden}.bingo-cell.on{background:var(--md-primary-container);border-color:var(--md-primary)}.wordsearch{display:grid;gap:6px;width:max-content;max-width:100%;overflow:auto}.ws-row{display:flex;gap:6px}.ws-cell{width:34px;height:34px;display:grid;place-items:center}.ws-cell.sel{background:var(--md-primary-container)}.ws-cell.found{background:#d7f8e7;color:#064c38}.crossword-row{display:grid;grid-template-columns:140px 1fr;gap:10px;align-items:center;margin:8px 0}.letter-input{width:38px;height:38px;text-align:center;margin:2px;text-transform:uppercase}.sentence-board{min-height:62px;border:2px dashed var(--md-outline);border-radius:22px;padding:10px;display:flex;flex-wrap:wrap;gap:8px}.wheel-labels{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.table-wrap{overflow:auto}.act-table{width:100%;border-collapse:collapse;background:#fff;border-radius:18px;overflow:hidden;box-shadow:var(--md-e1)}.act-table th,.act-table td{border:1px solid var(--md-outline);padding:10px;text-align:left}.act-table th{background:var(--md-primary-container);color:var(--md-on-primary-container)}@media(max-width:700px){.grid-two{grid-template-columns:1fr}.crossword-row{grid-template-columns:1fr}.act-header{flex-direction:column}}`;
/* Standalone core is a trimmed copy of the parser/renderer/binder engine. */
const STANDALONE_CORE = `
${escapeHtml.toString()}
${splitLines.toString()}
${parts.toString()}
${shuffle.toString()}
${parseData.toString()}
${renderActivity.toString()}
const ACTIVITY_RENDERERS = ${objectToSource(ACTIVITY_RENDERERS)};
${renderBlanks.toString()}
${makeWordSearch.toString()}
${bindActivity.toString()}
${updateScore.toString()}
${updateScoreTF.toString()}
${bindBlanks.toString()}
${checkBingo.toString()}
${checkWordSelection.toString()}
`;
function objectToSource(obj){
  return "{\n"+Object.entries(obj).map(([k,v])=>`${JSON.stringify(k)}:${v.toString()}`).join(",\n")+"\n}";
}


/* AI support for Brian TextLab Activities - uses Brian English Studio provider settings */
const AI_PROVIDER_KEY = "bes-ai-provider";
const AI_CONFIGS_KEY = "bes-ai-configs";
const AI_FALLBACK_KEY = "bes-ai-fallback-enabled";
const AI_PROVIDERS = [
  {id:"gemini", label:"Google Gemini", kind:"gemini", defaultModel:"gemini-flash-latest", baseUrl:"https://generativelanguage.googleapis.com/v1beta"},
  {id:"openai", label:"OpenAI", kind:"openai", defaultModel:"gpt-4.1-mini", baseUrl:"https://api.openai.com/v1"},
  {id:"openrouter", label:"OpenRouter", kind:"openai", defaultModel:"openai/gpt-4o-mini", baseUrl:"https://openrouter.ai/api/v1"},
  {id:"groq", label:"Groq", kind:"openai", defaultModel:"llama-3.3-70b-versatile", baseUrl:"https://api.groq.com/openai/v1"},
  {id:"mistral", label:"Mistral AI", kind:"openai", defaultModel:"mistral-small-latest", baseUrl:"https://api.mistral.ai/v1"},
  {id:"claude", label:"Anthropic Claude", kind:"claude", defaultModel:"claude-3-5-haiku-latest", baseUrl:"https://api.anthropic.com/v1"},
  {id:"custom", label:"Custom Endpoint", kind:"openai", defaultModel:"gpt-4o-mini", baseUrl:"https://your-endpoint.example/v1"},
];

function aiProviderInfo(id){return AI_PROVIDERS.find(p=>p.id===id)||AI_PROVIDERS[0]}
function aiDefaultConfigs(){return Object.fromEntries(AI_PROVIDERS.map(p=>[p.id,{apiKey:"",model:p.defaultModel,baseUrl:p.baseUrl,enabled:p.id==="gemini"}]))}
function readAIJson(key, fallback){try{return JSON.parse(localStorage.getItem(key)||"")||fallback}catch{return fallback}}
function getAIConfigs(){const base=aiDefaultConfigs(); const stored=readAIJson(AI_CONFIGS_KEY,{}); return Object.fromEntries(AI_PROVIDERS.map(p=>[p.id,{...base[p.id],...(stored[p.id]||{}),model:(stored[p.id]||{}).model||base[p.id].model,baseUrl:(stored[p.id]||{}).baseUrl||base[p.id].baseUrl}]))}
function getAIProvider(){return localStorage.getItem(AI_PROVIDER_KEY)||"gemini"}
function getAIFallback(){return localStorage.getItem(AI_FALLBACK_KEY)!=="false"}
function activeAIConfig(provider=getAIProvider()){const configs=getAIConfigs(); const info=aiProviderInfo(provider); return {provider, info, ...(configs[provider]||{}), model:(configs[provider]||{}).model||info.defaultModel, baseUrl:(configs[provider]||{}).baseUrl||info.baseUrl}}
function setAIStatus(message, type="info"){
  const el=document.getElementById("aiStatus"); if(!el) return;
  el.textContent=message;
  el.dataset.type=type;
}
function updateAIProviderLabel(){
  const label=document.getElementById("aiProviderLabel"); if(!label) return;
  const cfg=activeAIConfig();
  const hasKey=String(cfg.apiKey||"").trim().length>3;
  label.textContent = hasKey ? `${cfg.info.label} · ${cfg.model}` : `Chưa có API key · vào AI Settings`;
}

async function callGeminiTextLab({cfg, prompt, systemInstruction="", temperature=.65}){
  const key=String(cfg.apiKey||"").trim(); if(!key) throw new Error(`Missing ${cfg.info.label} API key.`);
  const base=String(cfg.baseUrl||cfg.info.baseUrl).replace(/\/+$/,"");
  const url=`${base}/models/${encodeURIComponent(cfg.model||cfg.info.defaultModel)}:generateContent`;
  const body={contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{temperature}};
  if(systemInstruction) body.systemInstruction={parts:[{text:systemInstruction}]};
  const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify(body)});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data?.error?.message||`Gemini failed: ${res.status}`);
  const text=data?.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("\n").trim();
  if(!text) throw new Error("AI returned empty content.");
  return text;
}
async function callOpenAITextLab({cfg, prompt, systemInstruction="", temperature=.65}){
  const key=String(cfg.apiKey||"").trim(); if(!key) throw new Error(`Missing ${cfg.info.label} API key.`);
  const base=String(cfg.baseUrl||cfg.info.baseUrl).replace(/\/+$/,"");
  const headers={"Content-Type":"application/json",Authorization:`Bearer ${key}`};
  if(cfg.provider==="openrouter"){headers["HTTP-Referer"]=location.origin; headers["X-Title"]="Brian TextLab Activities";}
  const messages=[]; if(systemInstruction) messages.push({role:"system",content:systemInstruction}); messages.push({role:"user",content:prompt});
  const res=await fetch(`${base}/chat/completions`,{method:"POST",headers,body:JSON.stringify({model:cfg.model||cfg.info.defaultModel,messages,temperature})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data?.error?.message||data?.message||`${cfg.info.label} failed: ${res.status}`);
  const text=data?.choices?.[0]?.message?.content||data?.choices?.[0]?.text||"";
  if(!String(text).trim()) throw new Error("AI returned empty content.");
  return String(text).trim();
}
async function callClaudeTextLab({cfg, prompt, systemInstruction="", temperature=.65}){
  const key=String(cfg.apiKey||"").trim(); if(!key) throw new Error(`Missing ${cfg.info.label} API key.`);
  const base=String(cfg.baseUrl||cfg.info.baseUrl).replace(/\/+$/,"");
  const res=await fetch(`${base}/messages`,{method:"POST",headers:{"Content-Type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:cfg.model||cfg.info.defaultModel,max_tokens:4096,temperature,system:systemInstruction||undefined,messages:[{role:"user",content:prompt}]})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data?.error?.message||`Claude failed: ${res.status}`);
  const text=data?.content?.map(x=>x.text||"").join("\n").trim();
  if(!text) throw new Error("AI returned empty content.");
  return text;
}
async function callAITextLabProvider(provider,prompt,systemInstruction){
  const cfg=activeAIConfig(provider); cfg.provider=provider;
  if(cfg.info.kind==="gemini") return callGeminiTextLab({cfg,prompt,systemInstruction});
  if(cfg.info.kind==="claude") return callClaudeTextLab({cfg,prompt,systemInstruction});
  return callOpenAITextLab({cfg,prompt,systemInstruction});
}
async function callAITextLab(prompt,systemInstruction){
  const main=getAIProvider(); const errors=[];
  try{return await callAITextLabProvider(main,prompt,systemInstruction)}catch(err){errors.push(`${aiProviderInfo(main).label}: ${err.message||err}`); if(!getAIFallback()) throw err;}
  const configs=getAIConfigs();
  for(const p of AI_PROVIDERS.map(x=>x.id).filter(id=>id!==main)){
    if(!String(configs[p]?.apiKey||"").trim()) continue;
    try{return await callAITextLabProvider(p,prompt,systemInstruction)}catch(err){errors.push(`${aiProviderInfo(p).label}: ${err.message||err}`)}
  }
  throw new Error(`All AI providers failed. ${errors.join(" | ")}`);
}

function buildTextLabAIPrompt(){
  const instruction=document.getElementById("aiInstruction")?.value?.trim() || getTemplateAIPrompt(selectedTemplate);
  const source=document.getElementById("aiSource")?.value?.trim() || "";
  const level=document.getElementById("aiLevel")?.value || "B2";
  return `Create directly pasteable content for Brian TextLab Activities.\n\nTemplate: ${selectedTemplate.name}\nTemplate ID: ${selectedTemplate.id}\nRequired input format: ${selectedTemplate.hint}\nLevel: ${level}\nTeacher request: ${instruction}\nSource text / word list / notes:\n${source || "(none)"}\n\nReturn ONLY the activity data lines in the exact required format.\nDo not add explanations, headings, markdown fences, numbering outside the format, or answer key sections unless the format itself requires them.\nMake it classroom-ready for English learners. Avoid duplicate questions/items. If the teacher request includes a quantity, follow it; otherwise choose a sensible amount for the selected template.`;
}
async function generateTextLabAI(){
  const btn=document.getElementById("btnGenerateAI");
  const output=document.getElementById("aiOutput");
  const use=document.getElementById("btnUseAI");
  const append=document.getElementById("btnAppendAI");
  if(!btn||!output) return;
  const cfg=activeAIConfig();
  if(!String(cfg.apiKey||"").trim()){
    setAIStatus("Chưa có API key. Bấm AI Settings để cấu hình provider.","error");
    return;
  }
  btn.disabled=true; output.classList.add("hidden"); use.disabled=true; append.disabled=true;
  setAIStatus(`Đang tạo bằng ${cfg.info.label}...`,"loading");
  try{
    const result=await callAITextLab(buildTextLabAIPrompt(),"You create concise, format-compliant activity data for a classroom activity builder. Return only usable data lines.");
    output.textContent=result.trim();
    output.classList.remove("hidden");
    use.disabled=false; append.disabled=false;
    setAIStatus("Đã tạo nội dung. Bấm Dùng nội dung AI để đưa vào hoạt động.","success");
  }catch(err){
    setAIStatus(err.message||String(err),"error");
  }finally{
    btn.disabled=false;
  }
}
function useTextLabAI(replace=true){
  const output=document.getElementById("aiOutput")?.textContent?.trim();
  if(!output) return;
  input.value = replace ? output : `${input.value.trim()}${input.value.trim()?"\n":""}${output}`;
  renderPreview();
  setAIStatus(replace ? "Đã đưa nội dung AI vào hoạt động." : "Đã thêm nội dung AI vào cuối hoạt động.","success");
}
function bindAIUI(){
  updateAIProviderLabel();
  document.getElementById("btnGenerateAI")?.addEventListener("click", generateTextLabAI);
  document.getElementById("btnUseAI")?.addEventListener("click", ()=>useTextLabAI(true));
  document.getElementById("btnAppendAI")?.addEventListener("click", ()=>useTextLabAI(false));
  document.getElementById("btnGoSettings")?.addEventListener("click", ()=>{
    try{ window.parent.location.hash="#/settings"; }catch{ window.open("/#/settings","_blank"); }
  });
  window.addEventListener("storage", updateAIProviderLabel);
}

document.addEventListener("DOMContentLoaded", init);
