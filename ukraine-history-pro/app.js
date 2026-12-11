// =====================================================================
// Тренажер НМТ · Pro — логіка застосунку. Кілька предметів: SUBJECTS
// (history/math/ukr), кожен зі своїми topics/flashcards/conspects.
// =====================================================================

const STORAGE_KEY = "uahist_pro_v2";
const HISTORY_LIMIT = 40;
const QUIZ_SIZE = 10;
const EXAM_SIZE = 20;
const EXAM_SECONDS = 15 * 60;
const PASS_PCT = 70; // поріг для "досягнення" по темі

const ICONS = {
  trophy: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M7 4h10v4a5 5 0 0 1-5 5 5 5 0 0 1-5-5V4z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 5H4v2a4 4 0 0 0 4 4M17 5h3v2a4 4 0 0 1-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M12 13v3m-3 4h6l-1-3h-4l-1 3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  grad: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 4 2 9l10 5 10-5-10-5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 11.5V17c0 1.5 3 3 6 3s6-1.5 6-3v-5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  layers: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3 3 8l9 5 9-5-9-5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 13l9 5 9-5M3 17.5l9 5 9-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  flame: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2s-5 5.5-5 10a5 5 0 0 0 10 0c0-1.2-.5-2-1-3 .3 1.8-1 2.5-1.5 1.5C14 8 12 6 12 2z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  back: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M15 5 8 12l7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  warn: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3 2 20h20L12 3z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 10v4m0 3h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  arrow: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  clock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3.5 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  share: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="18" cy="5" r="2.4" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="12" r="2.4" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="19" r="2.4" stroke="currentColor" stroke-width="1.6"/><path d="M8.2 10.8 15.8 6.4M8.2 13.2l7.6 4.4" stroke="currentColor" stroke-width="1.6"/></svg>`,
  gear: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6"/><path d="M19.4 13.5a7.4 7.4 0 0 0 0-3l1.9-1.3-1.5-2.6-2.2.8a7.4 7.4 0 0 0-2.6-1.5L14.6 3h-3l-.4 2.4a7.4 7.4 0 0 0-2.6 1.5l-2.2-.9-1.5 2.6L6.6 10a7.4 7.4 0 0 0 0 3l-1.9 1.4 1.5 2.6 2.2-.8a7.4 7.4 0 0 0 2.6 1.5l.4 2.3h3l.4-2.4a7.4 7.4 0 0 0 2.6-1.5l2.2.8 1.5-2.6-1.8-1.4z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
};

const FACTS = [
  "Трипільська культура (IV–III тис. до н.е.) будувала поселення на тисячі жителів — одні з найбільших у тогочасній Європі.",
  "Софія Київська збудована за Ярослава Мудрого в XI ст. і досі зберігає оригінальні мозаїки й фрески.",
  "Запорізька Січ мала виборну систему влади — кошового отамана обирали на раді, і він міг бути переобраний у будь-який момент.",
  "Акт проголошення незалежності України ухвалила Верховна Рада 24 серпня 1991 року.",
  "Переяславська рада 1654 року й подальші домовленості трактуються істориками по-різному — від союзу до протекторату.",
  "Україна мала власну повітряну інженерію ще за часів СРСР — КБ Антонова у Києві проєктувало всесвітньо відомі літаки.",
  "Голодомор 1932–1933 років визнаний геноцидом українського народу понад 30 країнами світу.",
  "Богдан Хмельницький здобув гетьманську булаву 1648 року після перемог під Жовтими Водами й Корсунем.",
  "Конституція Пилипа Орлика 1710 року вважається однією з перших у світі конституцій у сучасному розумінні.",
  "Перший університет на українських землях — Острозька академія, заснована 1576 року.",
];
const TIPS = [
  "Коротші, але частіші сесії дають кращий результат, ніж одне довге зубріння напередодні.",
  "Повторюй флеш-картки, позначені 'ще не знаю' — вони з'являтимуться частіше, поки не вивчиш.",
  "Після кожного тесту переглядай пояснення навіть до правильних відповідей — це закріплює матеріал.",
  "Режим іспиту тренує швидкість: намагайся відповідати, не витрачаючи більш ніж хвилину на питання.",
  "Склади собі маленьку ціль на день — наприклад, одна тема й один раунд флеш-карток.",
  "Слабкі місця — це не провал, а підказка, куди спрямувати наступне повторення.",
];

/* ---------------- стан і сховище ---------------- */
function defaultData() {
  return {
    topics: {}, // topicId -> {bestScore,bestTotal,attempts,correct,wrong,done}
    totalCorrectEver: 0,
    totalAnsweredEver: 0,
    streak: { count: 0, lastDate: null },
    history: [],
    achievements: [],
    flashWeak: {},
    settings: { name: "", examDate: "", goal: "Скласти НМТ на високий бал" },
  };
}
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw);
    const d = Object.assign(defaultData(), parsed);
    d.settings = Object.assign(defaultData().settings, parsed.settings || {});
    return d;
  } catch (e) { return defaultData(); }
}
function saveData() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
}
let data = loadData();

/* ---------------- індекс тем по предметах ---------------- */
const TOPIC_INDEX = {};
SUBJECTS.forEach((s) => s.topics.forEach((t) => { TOPIC_INDEX[t.id] = { subject: s, topic: t }; }));
function subjectById(id) { return SUBJECTS.find((s) => s.id === id); }
function topicById(id) { return TOPIC_INDEX[id] && TOPIC_INDEX[id].topic; }
function subjectOfTopic(id) { return TOPIC_INDEX[id] && TOPIC_INDEX[id].subject; }
function flashcardsFor(topicId) { const s = subjectOfTopic(topicId); return (s && s.flashcards[topicId]) || []; }
function conspectFor(topicId) { const s = subjectOfTopic(topicId); return s && s.conspects[topicId]; }

/* ---------------- утиліти ---------------- */
function todayStr() { return new Date().toISOString().slice(0, 10); }
function dayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sample(arr, n) { return shuffle(arr).slice(0, Math.min(n, arr.length)); }
// Перемішує варіанти відповіді конкретного питання і перераховує індекс правильної
// відповіді. Без цього правильна відповідь завжди стоїть там, де вона записана в базі
// (а в базі питань вона здебільшого записана першою) — і учень просто запам'ятовує,
// що правильний варіант майже завжди "А", замість того щоб знати матеріал.
function shuffleQuestionOptions(q) {
  const order = shuffle(q.options.map((_, i) => i));
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    correct: order.indexOf(q.correct),
  };
}
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}
function escapeAttr(str) { return String(str == null ? "" : str).replace(/'/g, "&#39;").replace(/"/g, "&quot;"); }
function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function topicStat(id) {
  return data.topics[id] || { bestScore: 0, bestTotal: 0, attempts: 0, correct: 0, wrong: 0, done: false };
}
function ensureTopicStat(id) {
  if (!data.topics[id]) data.topics[id] = { bestScore: 0, bestTotal: 0, attempts: 0, correct: 0, wrong: 0, done: false };
  return data.topics[id];
}
function topicPct(id) {
  const s = topicStat(id);
  if (!s.bestTotal) return 0;
  return Math.round((s.bestScore / s.bestTotal) * 100);
}
function ratingPctForSubject(subject) {
  let correct = 0, total = 0;
  subject.topics.forEach((t) => { const s = topicStat(t.id); correct += s.correct || 0; total += (s.correct || 0) + (s.wrong || 0); });
  return total ? Math.round((correct / total) * 100) : 0;
}
function coursePctForSubject(subject) {
  const done = subject.topics.filter((t) => topicStat(t.id).done).length;
  return Math.round((done / subject.topics.length) * 100);
}
function bumpStreak() {
  const today = todayStr();
  const s = data.streak;
  if (s.lastDate === today) return;
  if (!s.lastDate) { s.count = 1; s.lastDate = today; return; }
  const diffDays = Math.round((new Date(today) - new Date(s.lastDate)) / 86400000);
  if (diffDays === 1) s.count += 1;
  else if (diffDays > 1) s.count = 1;
  s.lastDate = today;
}

/* ---------------- маршрутизація ---------------- */
let route = { screen: "cover", params: {} };
let navStack = [];
let currentTab = "conspect";
let session = null; // активна сесія тесту/іспиту

function clearTimers() {
  clearInterval(examTimerHandle);
  clearInterval(coverTimerHandle);
}
// "Утилітарні" екрани (налаштування/історія) відкриваються з будь-якого місця через
// іконку шестірні чи кнопку, і goBack має повернути саме туди, звідки їх відкрили.
// Усі інші екрани мають передбачувану ієрархію — назад завжди веде на "батьківський"
// екран (обчислюється з поточних параметрів), незалежно від того, яким шляхом сюди зайшли.
const PEEK_SCREENS = new Set(["settings", "history"]);
function go(screen, params) {
  clearTimers();
  if (PEEK_SCREENS.has(screen)) navStack.push(route);
  if (screen === "topic") { currentTab = "conspect"; flashIndex = 0; flashFlipped = false; flashOrder = null; }
  route = { screen, params: params || {} };
  render();
  window.scrollTo(0, 0);
}
function backTargetFor(r) {
  switch (r.screen) {
    case "subjects": return { screen: "cover", params: {} };
    case "home": return { screen: "subjects", params: {} };
    case "topics": return { screen: "home", params: { subjectId: r.params.subjectId } };
    case "topic": { const subj = subjectOfTopic(r.params.id); return { screen: "topics", params: { subjectId: subj.id } }; }
    case "quiz": {
      if (session && session.mode === "topic") return { screen: "topic", params: { id: session.topicId } };
      return { screen: "home", params: { subjectId: session ? session.subjectId : undefined } };
    }
    case "result": return { screen: "home", params: { subjectId: r.params.subjectId } };
    case "weak": return { screen: "home", params: { subjectId: r.params.subjectId } };
    case "achievements": return { screen: "home", params: { subjectId: r.params.subjectId } };
    default: return { screen: "cover", params: {} };
  }
}
function goBack() {
  clearTimers();
  if (PEEK_SCREENS.has(route.screen)) {
    route = navStack.length ? navStack.pop() : { screen: "cover", params: {} };
  } else {
    route = backTargetFor(route);
  }
  render();
  window.scrollTo(0, 0);
}
function goReplace(screen, params) {
  clearTimers();
  route = { screen, params: params || {} };
  render();
  window.scrollTo(0, 0);
}

/* ---------------- рендер-хелпери ---------------- */
function topBar(title, opts) {
  opts = opts || {};
  return `<div class="topbar">
    ${opts.noBack ? `<div class="back-spacer"></div>` : `<div class="back" onclick="goBack()">${ICONS.back}</div>`}
    <div class="title">${escapeHtml(title)}</div>
    <div class="gear" onclick="go('settings')" title="Налаштування">${ICONS.gear}</div>
  </div>`;
}
function countUp(el, to, suffix) {
  suffix = suffix || "";
  const dur = 900;
  const start = performance.now();
  function step(now) {
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(to * eased) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ---------------- ТИТУЛЬНА СТОРІНКА (перший екран) ---------------- */
let coverTimerHandle = null;
function renderCover() {
  const hasDate = !!data.settings.examDate;
  const totalAnswered = data.totalAnsweredEver;
  document.getElementById("app").innerHTML = `
  <div class="screen">
    <div class="topbar">
      <div class="back-spacer"></div>
      <div class="title">Шкільний проєкт</div>
      <div class="gear" onclick="go('settings')" title="Налаштування">${ICONS.gear}</div>
    </div>
    <div class="hero">
      <div class="eyebrow">Підготовка до НМТ</div>
      <h1>Тренажер знань</h1>
      <p>Історія України · Математика · Українська мова</p>
    </div>

    <div class="section-title">Ціль</div>
    <div class="card tight goal-card">
      <div class="goal-text">🎯 ${escapeHtml(data.settings.goal || "Скласти НМТ на високий бал")}</div>
    </div>

    <div class="section-title">План підготовки</div>
    <div class="plan-list">
      <div class="plan-item"><div class="plan-num">1</div><div>Обрати предмет і тему</div></div>
      <div class="plan-item"><div class="plan-num">2</div><div>Вивчити конспект</div></div>
      <div class="plan-item"><div class="plan-num">3</div><div>Повторити флеш-картками</div></div>
      <div class="plan-item"><div class="plan-num">4</div><div>Пройти тест і розібрати помилки</div></div>
      <div class="plan-item"><div class="plan-num">5</div><div>Перевірити себе в режимі іспиту</div></div>
    </div>

    <div class="section-title">Відлік до НМТ</div>
    ${hasDate ? `
      <div class="card countdown-card">
        <div class="cd-row" id="coverCountdown">
          <div class="cd-unit"><div class="cd-num" id="cdDays">0</div><div class="cd-lbl">днів</div></div>
          <div class="cd-unit"><div class="cd-num" id="cdHours">00</div><div class="cd-lbl">год</div></div>
          <div class="cd-unit"><div class="cd-num" id="cdMins">00</div><div class="cd-lbl">хв</div></div>
          <div class="cd-unit"><div class="cd-num" id="cdSecs">00</div><div class="cd-lbl">с</div></div>
        </div>
        <div class="cd-date">до ${fmtDate(data.settings.examDate)} · <span class="cd-edit" onclick="go('settings')">змінити</span></div>
      </div>
    ` : `
      <div class="card countdown-card">
        <p style="margin-top:0;color:var(--hint);font-size:13.5px">Встанови дату НМТ, щоб бачити зворотний відлік.</p>
        <input type="date" id="coverDateInput" class="text-input" />
        <button class="btn btn-primary btn-block" style="margin-top:10px" onclick="saveCoverDate()">Зберегти дату</button>
      </div>
    `}

    <button class="btn btn-primary btn-block" style="margin-top:22px" onclick="go('subjects')">Обрати предмет →</button>
  </div>`;

  if (hasDate) startCoverCountdown();
}
function saveCoverDate() {
  const v = document.getElementById("coverDateInput").value;
  if (!v) return;
  data.settings.examDate = v;
  saveData();
  renderCover();
}
function startCoverCountdown() {
  clearInterval(coverTimerHandle);
  function tick() {
    const target = new Date(data.settings.examDate + "T09:00:00");
    const diff = target - new Date();
    const dEl = document.getElementById("cdDays");
    if (!dEl) { clearInterval(coverTimerHandle); return; }
    if (diff <= 0) {
      document.getElementById("coverCountdown").innerHTML = `<div class="cd-today">Сьогодні день НМТ. Успіхів! 🍀</div>`;
      clearInterval(coverTimerHandle);
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    dEl.textContent = d;
    document.getElementById("cdHours").textContent = String(h).padStart(2, "0");
    document.getElementById("cdMins").textContent = String(m).padStart(2, "0");
    document.getElementById("cdSecs").textContent = String(s).padStart(2, "0");
  }
  tick();
  coverTimerHandle = setInterval(tick, 1000);
}

/* ---------------- ВИБІР ПРЕДМЕТА ---------------- */
function renderSubjects() {
  const cards = SUBJECTS.map((s) => {
    const pct = coursePctForSubject(s);
    return `<div class="subject-card subj-${s.accent}" onclick="go('home',{subjectId:'${s.id}'})">
      <div class="subj-icon">${s.icon}</div>
      <div class="subj-body">
        <div class="subj-title">${escapeHtml(s.title)}</div>
        <div class="subj-sub">${s.topics.length} тем · ${pct}% пройдено</div>
        <div class="ti-progress-track"><div class="ti-progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="subj-arrow">${ICONS.arrow}</div>
    </div>`;
  }).join("");
  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar("Обери предмет")}
    ${cards}
  </div>`;
}

/* ---------------- НАЛАШТУВАННЯ ---------------- */
function renderSettings() {
  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar("Налаштування", { noGearSelf: true })}
    <div class="card">
      <label class="field-label">Ім'я</label>
      <input type="text" id="nameInput" class="text-input" placeholder="Як до тебе звертатися" value="${escapeAttr(data.settings.name)}" />

      <label class="field-label" style="margin-top:14px">Ціль</label>
      <input type="text" id="goalInput" class="text-input" placeholder="Напр. Скласти НМТ на 180+ балів" value="${escapeAttr(data.settings.goal)}" />

      <label class="field-label" style="margin-top:14px">Дата НМТ</label>
      <input type="date" id="examDateInput" class="text-input" value="${escapeAttr(data.settings.examDate)}" />

      <button class="btn btn-primary btn-block" style="margin-top:18px" onclick="saveSettings()">Зберегти</button>
    </div>

    <div class="section-title">Дані</div>
    <button class="btn btn-outline btn-block" onclick="resetProgress()">Скинути весь прогрес</button>
  </div>`;
}
function saveSettings() {
  data.settings.name = document.getElementById("nameInput").value.trim();
  data.settings.goal = document.getElementById("goalInput").value.trim() || "Скласти НМТ на високий бал";
  data.settings.examDate = document.getElementById("examDateInput").value;
  saveData();
  goBack();
}
function resetProgress() {
  if (!confirm("Точно скинути весь прогрес (теми, історію, досягнення)? Налаштування залишаться.")) return;
  const settings = data.settings;
  data = defaultData();
  data.settings = settings;
  saveData();
  goBack();
}

/* ---------------- ДІМ ПРЕДМЕТА (головна) ---------------- */
function renderHome(subjectId) {
  const subject = subjectById(subjectId);
  const weak = computeWeakSpots(subject);
  const isHistory = subject.id === "history";
  const tip = isHistory ? FACTS[dayOfYear() % FACTS.length] : TIPS[dayOfYear() % TIPS.length];
  const app = document.getElementById("app");
  app.innerHTML = `
  <div class="screen">
    ${topBar(subject.title)}
    <div class="hero subj-hero-${subject.accent}">
      <div class="eyebrow">${subject.icon} ${escapeHtml(subject.short)}</div>
      <h1>${escapeHtml(subject.title)}</h1>
      <p>${subject.topics.length} тем · підготовка до НМТ</p>
      <div class="hero-actions">
        <button class="btn btn-primary btn-block" onclick="go('topics',{subjectId:'${subject.id}'})">${ICONS.grad} Обрати тему</button>
        <button class="btn btn-ghost" onclick="startExam('${subject.id}')">${ICONS.clock} Іспит</button>
      </div>
    </div>

    <div class="section-title">Мій прогрес</div>
    <div class="stats-grid">
      <div class="stat-card stat-blue"><div class="stat-icon">${ICONS.trophy}</div><div class="stat-value" id="statRating">0%</div><div class="stat-label">Рейтинг</div></div>
      <div class="stat-card stat-violet"><div class="stat-icon">${ICONS.grad}</div><div class="stat-value" id="statCourse">0%</div><div class="stat-label">Курс пройдено</div></div>
      <div class="stat-card stat-teal"><div class="stat-icon">${ICONS.layers}</div><div class="stat-value" id="statTopics">0</div><div class="stat-label">Тем у курсі</div></div>
      <div class="stat-card stat-amber"><div class="stat-icon">${ICONS.flame}</div><div class="stat-value" id="statStreak">0</div><div class="stat-label">Серія днів</div></div>
    </div>

    <div class="fact-card">
      <div class="fact-label">${isHistory ? "Факт дня" : "Порада дня"}</div>
      <p>${escapeHtml(tip)}</p>
    </div>

    ${weak.length ? `<div class="weak-teaser" onclick="go('weak',{subjectId:'${subject.id}'})">
      <div class="wt-icon">${ICONS.warn}</div>
      <div class="wt-text"><b>Слабкі місця</b><span>Найбільше помилок — «${escapeHtml(weak[0].title)}»</span></div>
      <div class="wt-arrow">${ICONS.arrow}</div>
    </div>` : ""}

    <div class="section-title">${escapeHtml(subject.title)}</div>
    <button class="btn btn-outline btn-block" onclick="go('history')">Історія проходжень</button>
    <div style="height:10px"></div>
    <button class="btn btn-outline btn-block" onclick="go('achievements',{subjectId:'${subject.id}'})">🏅 Досягнення</button>
    <div style="height:10px"></div>
    <button class="btn btn-outline btn-block" onclick="go('subjects')">${ICONS.back} Усі предмети</button>
  </div>`;

  countUp(document.getElementById("statRating"), ratingPctForSubject(subject), "%");
  countUp(document.getElementById("statCourse"), coursePctForSubject(subject), "%");
  countUp(document.getElementById("statTopics"), subject.topics.length, "");
  countUp(document.getElementById("statStreak"), data.streak.count, "");
}

/* ---------------- СПИСОК ТЕМ ---------------- */
function renderTopics(subjectId) {
  const subject = subjectById(subjectId);
  const weakIds = new Set(computeWeakSpots(subject).map((w) => w.id));
  const items = subject.topics.map((t) => {
    const pct = topicPct(t.id);
    return `<div class="topic-item" onclick="go('topic',{id:'${t.id}'})">
      <div class="ti-icon">${t.icon || "📖"}</div>
      <div class="ti-body">
        <div class="ti-title">${escapeHtml(t.title)}</div>
        <div class="ti-period">${escapeHtml(t.period)}</div>
        <div class="ti-progress-track"><div class="ti-progress-fill" style="width:${pct}%"></div></div>
      </div>
      ${weakIds.has(t.id) ? '<div class="ti-weak-dot"></div>' : ""}
      <div class="ti-pct">${pct}%</div>
    </div>`;
  }).join("");
  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar(subject.title + " · теми")}
    ${items}
  </div>`;
}

/* ---------------- ЕКРАН ТЕМИ (конспект/картки/тест) ---------------- */
function renderTopic(topicId) {
  currentTab = currentTab || "conspect";
  const t = topicById(topicId);
  const conspect = conspectFor(topicId);
  const cards = flashcardsFor(topicId);
  const pct = topicPct(topicId);
  const stat = topicStat(topicId);

  let body = "";
  if (currentTab === "conspect") {
    body = conspect
      ? `<div class="conspect">${conspect.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}</div>`
      : `<div class="empty-state"><div class="es-icon">📝</div>Конспект готується.</div>`;
  } else if (currentTab === "flash") {
    body = renderFlashSection(topicId, cards);
  } else {
    body = `<div class="card" style="text-align:center">
      <div style="font-size:15px;font-weight:700;margin-bottom:6px">Готовий перевірити себе?</div>
      <div style="color:var(--hint);font-size:13px;margin-bottom:16px">${QUIZ_SIZE} випадкових питань з цієї теми · найкращий результат: ${stat.bestTotal ? stat.bestScore + "/" + stat.bestTotal : "—"}</div>
      <button class="btn btn-primary btn-block" onclick="startQuiz('${topicId}')">Почати тест →</button>
    </div>`;
  }

  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar(t.title)}
    <div class="row-between">
      <span class="chip chip-blue">${escapeHtml(t.period)}</span>
      <span class="chip chip-amber">${pct}% засвоєно</span>
    </div>
    <div class="tabbar">
      <button class="${currentTab === "conspect" ? "active tab-conspect" : ""}" onclick="switchTab('conspect','${topicId}')">Конспект</button>
      <button class="${currentTab === "flash" ? "active tab-flash" : ""}" onclick="switchTab('flash','${topicId}')">Флеш-картки</button>
      <button class="${currentTab === "test" ? "active tab-test" : ""}" onclick="switchTab('test','${topicId}')">Тест</button>
    </div>
    ${body}
  </div>`;
}
function switchTab(tab, topicId) { currentTab = tab; flashIndex = 0; flashFlipped = false; renderTopic(topicId); }

/* ---------------- ФЛЕШ-КАРТКИ (3D flip + просте інтервальне повторення) ---------------- */
let flashIndex = 0;
let flashFlipped = false;
let flashOrder = null;
function weakWeight(topicId, idx) { return (data.flashWeak[topicId] || {})[idx] || 0; }
function buildFlashOrder(topicId, count) {
  const idxs = Array.from({ length: count }, (_, i) => i);
  return idxs
    .map((i) => ({ i, w: weakWeight(topicId, i), r: Math.random() }))
    .sort((a, b) => b.w - a.w || a.r - b.r)
    .map((x) => x.i);
}
function renderFlashSection(topicId, cards) {
  if (!cards.length) return `<div class="empty-state"><div class="es-icon">🗂️</div>Флеш-картки готуються.</div>`;
  if (!flashOrder || flashOrder._topic !== topicId) { flashOrder = buildFlashOrder(topicId, cards.length); flashOrder._topic = topicId; flashIndex = 0; }
  if (flashIndex >= flashOrder.length) flashIndex = 0;
  const cardIdx = flashOrder[flashIndex];
  const c = cards[cardIdx];
  return `<div class="flash-wrap">
    <div class="flash-counter">Картка ${flashIndex + 1} із ${cards.length}</div>
    <div class="flash-card-scene">
      <div class="flash-card ${flashFlipped ? "flipped" : ""}" id="flashCardEl" onclick="flipFlash()">
        <div class="flash-face flash-front">${escapeHtml(c.front)}</div>
        <div class="flash-face flash-back">${escapeHtml(c.back)}</div>
      </div>
    </div>
    <div class="flash-hint">Натисни картку, щоб перевернути</div>
    <div class="flash-actions">
      <button class="btn btn-outline" onclick="flashMark('${topicId}',${cardIdx},false)">Ще не знаю</button>
      <button class="btn btn-primary" onclick="flashMark('${topicId}',${cardIdx},true)">Знаю ✓</button>
    </div>
  </div>`;
}
function flipFlash() {
  flashFlipped = !flashFlipped;
  const el = document.getElementById("flashCardEl");
  if (el) el.classList.toggle("flipped", flashFlipped);
}
function flashMark(topicId, cardIdx, known) {
  if (!data.flashWeak[topicId]) data.flashWeak[topicId] = {};
  const cur = data.flashWeak[topicId][cardIdx] || 0;
  data.flashWeak[topicId][cardIdx] = known ? Math.max(0, cur - 1) : cur + 2;
  saveData();
  flashIndex += 1;
  flashFlipped = false;
  const cards = flashcardsFor(topicId);
  if (flashIndex >= flashOrder.length) { flashOrder = buildFlashOrder(topicId, cards.length); flashOrder._topic = topicId; flashIndex = 0; }
  renderTopic(topicId);
}

/* ---------------- ТЕСТ (по темі) ---------------- */
function startQuiz(topicId) {
  const t = topicById(topicId);
  const subject = subjectOfTopic(topicId);
  const qs = sample(t.questions, QUIZ_SIZE).map((q) => shuffleQuestionOptions({ ...q, topicId, topicTitle: t.title }));
  session = { mode: "topic", subjectId: subject.id, topicId, topicTitle: t.title, questions: qs, index: 0, score: 0, answered: false, mistakes: [] };
  go("quiz");
}
function renderQuiz() {
  const s = session;
  const q = s.questions[s.index];
  const letters = ["А", "Б", "В", "Г"];
  const pct = Math.round((s.index / s.questions.length) * 100);
  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar(s.mode === "exam" ? "Режим іспиту" : s.topicTitle)}
    ${s.mode === "exam" ? `<div class="exam-timer" id="examTimer">${ICONS.clock} <span id="examTimerText">15:00</span></div>` : ""}
    <div class="quiz-meta"><span>Питання ${s.index + 1} з ${s.questions.length}</span><span>Бал: ${s.score}</span></div>
    <div class="quiz-progress-track"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>
    <div class="q-text">${escapeHtml(q.q)}</div>
    <div id="optionsWrap">
      ${q.options.map((opt, i) => `<div class="option" data-i="${i}" onclick="answerOption(${i})">
        <div class="opt-letter">${letters[i]}</div><div>${escapeHtml(opt)}</div>
      </div>`).join("")}
    </div>
    <div id="explainWrap"></div>
    <div id="nextWrap"></div>
  </div>`;
  if (s.mode === "exam") startExamTimerTick();
}
function answerOption(i) {
  const s = session;
  if (s.answered) return;
  s.answered = true;
  const q = s.questions[s.index];
  const correct = i === q.correct;
  data.totalAnsweredEver += 1;
  if (correct) { s.score += 1; data.totalCorrectEver += 1; }
  else s.mistakes.push({ q: q.q, your: q.options[i], right: q.options[q.correct], topicTitle: q.topicTitle });
  ensureTopicStatMistakeTrack(q.topicId, correct);
  saveData();

  document.querySelectorAll(".option").forEach((el, idx) => {
    el.classList.add("disabled");
    if (idx === q.correct) el.classList.add("correct");
    else if (idx === i && !correct) el.classList.add("wrong");
  });
  document.getElementById("explainWrap").innerHTML = `<div class="explanation">${escapeHtml(q.explanation)}</div>`;
  const isLast = s.index >= s.questions.length - 1;
  document.getElementById("nextWrap").innerHTML = `<div style="height:14px"></div><button class="btn btn-primary btn-block" onclick="nextQuestion()">${isLast ? "Завершити" : "Далі →"}</button>`;
}
function ensureTopicStatMistakeTrack(topicId, correct) {
  const st = ensureTopicStat(topicId);
  if (correct) st.correct = (st.correct || 0) + 1; else st.wrong = (st.wrong || 0) + 1;
}
function nextQuestion() {
  const s = session;
  if (s.index >= s.questions.length - 1) { finishQuiz(); return; }
  s.index += 1; s.answered = false;
  renderQuiz();
}
function finishQuiz() {
  const s = session;
  bumpStreak();
  const subject = subjectById(s.subjectId);
  if (s.mode === "topic") {
    const st = ensureTopicStat(s.topicId);
    st.attempts += 1;
    st.done = true;
    if (s.score > st.bestScore || !st.bestTotal) { st.bestScore = s.score; st.bestTotal = s.questions.length; }
    const pct = Math.round((s.score / s.questions.length) * 100);
    if (pct >= PASS_PCT && !data.achievements.includes(s.topicId)) data.achievements.push(s.topicId);
    pushHistory({ topicId: s.topicId, topicTitle: s.topicTitle, score: s.score, total: s.questions.length, mode: "topic", subjectId: subject.id, subjectIcon: subject.icon });
  } else {
    pushHistory({ topicId: null, topicTitle: subject.title + " · іспит", score: s.score, total: s.questions.length, mode: "exam", subjectId: subject.id, subjectIcon: subject.icon });
  }
  saveData();
  goReplace("result", {
    mistakes: s.mistakes, score: s.score, total: s.questions.length,
    title: s.mode === "exam" ? subject.title + " · іспит" : s.topicTitle,
    mode: s.mode, subjectId: subject.id,
    byTopic: s.mode === "exam" ? examBreakdown(s) : null,
  });
}
function pushHistory(entry) {
  const pct = Math.round((entry.score / entry.total) * 100);
  data.history.unshift({ ...entry, pct, date: new Date().toISOString() });
  data.history = data.history.slice(0, HISTORY_LIMIT);
}
function examBreakdown(s) {
  const by = {};
  s.questions.forEach((q) => { by[q.topicTitle] = by[q.topicTitle] || { total: 0, correct: 0 }; by[q.topicTitle].total += 1; });
  const wrongByTopic = {};
  s.mistakes.forEach((m) => { wrongByTopic[m.topicTitle] = (wrongByTopic[m.topicTitle] || 0) + 1; });
  Object.keys(by).forEach((k) => { by[k].correct = by[k].total - (wrongByTopic[k] || 0); });
  return by;
}

/* ---------------- РЕЖИМ ІСПИТУ ---------------- */
let examTimerHandle = null;
let examSecondsLeft = EXAM_SECONDS;
function startExam(subjectId) {
  const subject = subjectById(subjectId);
  const all = [];
  subject.topics.forEach((t) => t.questions.forEach((q) => all.push({ ...q, topicId: t.id, topicTitle: t.title })));
  const qs = sample(all, EXAM_SIZE).map((q) => shuffleQuestionOptions(q));
  session = { mode: "exam", subjectId: subject.id, questions: qs, index: 0, score: 0, answered: false, mistakes: [] };
  examSecondsLeft = EXAM_SECONDS;
  go("quiz");
}
function startExamTimerTick() {
  clearInterval(examTimerHandle);
  updateExamTimerUI();
  examTimerHandle = setInterval(() => {
    examSecondsLeft -= 1;
    updateExamTimerUI();
    if (examSecondsLeft <= 0) { clearInterval(examTimerHandle); forceFinishExam(); }
  }, 1000);
}
function updateExamTimerUI() {
  const el = document.getElementById("examTimerText");
  const wrap = document.getElementById("examTimer");
  if (!el) return;
  const m = Math.floor(Math.max(0, examSecondsLeft) / 60);
  const sec = Math.max(0, examSecondsLeft) % 60;
  el.textContent = `${m}:${sec < 10 ? "0" : ""}${sec}`;
  if (wrap && examSecondsLeft <= 60) wrap.classList.add("low");
}
function forceFinishExam() {
  if (!session || session.answered === undefined) return;
  finishQuiz();
}

/* ---------------- РЕЗУЛЬТАТ ---------------- */
function renderResult() {
  clearInterval(examTimerHandle);
  const p = route.params;
  const pct = Math.round((p.score / p.total) * 100);
  const circumference = 2 * Math.PI * 62;
  const offset = circumference * (1 - pct / 100);
  const msg = pct >= 90 ? "Блискуче! Майже без помилок." : pct >= 70 ? "Добре! Ще трохи — і ідеально." : pct >= 50 ? "Непогано, але варто повторити." : "Варто ще попрацювати з конспектом.";

  const breakdownHtml = p.byTopic ? `<div class="section-title">Розбір по темах</div>` + Object.entries(p.byTopic).map(([title, v]) =>
    `<div class="history-item"><div class="hi-pct" style="color:${v.correct === v.total ? "var(--green)" : "var(--amber-bright)"}">${v.correct}/${v.total}</div><div class="hi-body"><div class="hi-title">${escapeHtml(title)}</div></div></div>`
  ).join("") : "";

  const mistakesHtml = p.mistakes && p.mistakes.length
    ? `<div class="section-title">Помилки (${p.mistakes.length})</div><div class="mistakes-list">` +
      p.mistakes.slice(0, 8).map((m) => `<div class="mi-item"><div class="mi-q">${escapeHtml(m.q)}</div><div class="mi-your">Твоя відповідь: ${escapeHtml(m.your)}</div><div class="mi-right">Правильно: ${escapeHtml(m.right)}</div></div>`).join("") +
      `</div>`
    : `<div class="empty-state"><div class="es-icon">🎉</div>Жодної помилки!</div>`;

  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar("Результат")}
    <div class="result-hero card">
      <div class="result-ring">
        <svg width="150" height="150" viewBox="0 0 150 150">
          <defs><linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#8b5cf6"/>
          </linearGradient></defs>
          <circle class="ring-bg" cx="75" cy="75" r="62" stroke-width="12" fill="none"/>
          <circle class="ring-fill" id="ringFill" cx="75" cy="75" r="62" stroke-width="12" fill="none"
            stroke-dasharray="${circumference}" stroke-dashoffset="${circumference}"/>
        </svg>
        <div class="ring-num"><b>${p.score}/${p.total}</b><span>${pct}%</span></div>
      </div>
      <div style="font-weight:700;font-size:15px">${escapeHtml(p.title)}</div>
      <div class="result-msg">${msg}</div>
      <div class="result-actions">
        <button class="btn btn-outline" onclick="go('home',{subjectId:'${p.subjectId}'})">До теми</button>
        <button class="btn btn-primary" onclick="openShare(${pct},'${escapeAttr(p.title)}',${p.score},${p.total})">${ICONS.share} Поділитися</button>
      </div>
    </div>
    ${breakdownHtml}
    ${mistakesHtml}
  </div>`;

  requestAnimationFrame(() => {
    const ring = document.getElementById("ringFill");
    if (ring) ring.style.strokeDashoffset = String(offset);
  });
  if (pct >= 80) launchConfetti();
}
function launchConfetti() {
  const colors = ["#60a5fa", "#8b5cf6", "#2dd4bf", "#fbbf24", "#4ade80"];
  for (let i = 0; i < 44; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = 2.2 + Math.random() * 1.6 + "s";
    piece.style.opacity = String(0.7 + Math.random() * 0.3);
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4200);
  }
}
function openShare(pct, title, score, total) {
  const modal = document.createElement("div");
  modal.className = "modal-backdrop";
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `<div class="share-card">
    <div class="sc-app">Тренажер НМТ · Pro</div>
    <div class="sc-score">${score}/${total}</div>
    <div class="sc-topic">${escapeHtml(title)}</div>
    <div class="sc-date">${fmtDate(new Date().toISOString())} · ${pct}% правильних</div>
    <button class="btn btn-outline btn-block modal-close" onclick="this.closest('.modal-backdrop').remove()">Закрити</button>
  </div>`;
  document.body.appendChild(modal);
}

/* ---------------- СЛАБКІ МІСЦЯ ---------------- */
function computeWeakSpots(subject) {
  return subject.topics
    .map((t) => {
      const st = topicStat(t.id);
      const total = (st.correct || 0) + (st.wrong || 0);
      return { id: t.id, title: t.title, wrong: st.wrong || 0, total, rate: total ? (st.wrong || 0) / total : 0 };
    })
    .filter((w) => w.total >= 3 && w.wrong > 0)
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 5);
}
function renderWeak(subjectId) {
  const subject = subjectById(subjectId);
  const list = computeWeakSpots(subject);
  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar(subject.title + " · слабкі місця")}
    ${list.length ? list.map((w, i) => `<div class="weak-item">
        <div class="wi-rank">${i + 1}</div>
        <div class="wi-body"><div class="wi-title">${escapeHtml(w.title)}</div><div class="wi-sub">${Math.round(w.rate * 100)}% помилок · ${w.wrong} з ${w.total}</div></div>
        <button class="btn btn-sm btn-primary" onclick="startQuiz('${w.id}')">Повторити</button>
      </div>`).join("") : `<div class="empty-state"><div class="es-icon">✅</div>Поки що немає даних про слабкі місця — пройди кілька тестів.</div>`}
  </div>`;
}

/* ---------------- ІСТОРІЯ ПРОХОДЖЕНЬ (усі предмети) ---------------- */
function renderHistory() {
  const h = data.history;
  const spark = h.length > 1 ? buildSparkline(h.slice(0, 14).reverse().map((x) => x.pct)) : "";
  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar("Історія проходжень")}
    ${h.length > 1 ? `<div class="card tight"><div class="section-title" style="margin-top:0">Динаміка результатів</div>${spark}</div>` : ""}
    <div style="height:14px"></div>
    ${h.length ? h.map((item) => `<div class="history-item">
        <div class="hi-pct" style="color:${item.pct >= 70 ? "var(--green)" : item.pct >= 40 ? "var(--amber-bright)" : "var(--red)"}">${item.pct}%</div>
        <div class="hi-body"><div class="hi-title">${item.subjectIcon || ""} ${escapeHtml(item.topicTitle)}</div><div class="hi-date">${fmtDate(item.date)} · ${item.score}/${item.total}</div></div>
      </div>`).join("") : `<div class="empty-state"><div class="es-icon">📜</div>Ще не було жодної спроби.</div>`}
  </div>`;
}
function buildSparkline(values) {
  const w = 300, h = 60, pad = 6;
  const max = 100, min = 0;
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - 2 * pad)) / Math.max(1, values.length - 1);
    const y = h - pad - ((v - min) / (max - min)) * (h - 2 * pad);
    return [x, y];
  });
  const path = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const last = pts[pts.length - 1];
  return `<svg class="sparkline" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <path d="${path}" fill="none" stroke="url(#sparkGrad)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <defs><linearGradient id="sparkGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#8b5cf6"/></linearGradient></defs>
    <circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="#8b5cf6"/>
  </svg>`;
}

/* ---------------- ДОСЯГНЕННЯ ---------------- */
function renderAchievements(subjectId) {
  const subject = subjectById(subjectId);
  const badges = subject.topics.map((t) => {
    const unlocked = data.achievements.includes(t.id);
    return `<div class="ach-badge ${unlocked ? "unlocked" : "locked"}" title="${escapeAttr(t.title)}">
      <div class="ab-icon">${unlocked ? (t.icon || "🏅") : "🔒"}</div>
      <div class="ab-label">${escapeHtml(t.title.split(" ").slice(0, 2).join(" "))}</div>
    </div>`;
  }).join("");
  const unlockedCount = subject.topics.filter((t) => data.achievements.includes(t.id)).length;
  document.getElementById("app").innerHTML = `
  <div class="screen">
    ${topBar(subject.title + " · досягнення")}
    <p style="color:var(--hint);font-size:13.5px;margin-top:0">Проходь тему з результатом від ${PASS_PCT}% — відкриваєш бейдж. Зібрано: ${unlockedCount} із ${subject.topics.length}.</p>
    <div class="ach-grid">${badges}</div>
  </div>`;
}

/* ---------------- ДИСПЕТЧЕР ---------------- */
function render() {
  switch (route.screen) {
    case "cover": return renderCover();
    case "subjects": return renderSubjects();
    case "settings": return renderSettings();
    case "home": return renderHome(route.params.subjectId);
    case "topics": return renderTopics(route.params.subjectId);
    case "topic": return renderTopic(route.params.id);
    case "quiz": return renderQuiz();
    case "result": return renderResult();
    case "weak": return renderWeak(route.params.subjectId);
    case "history": return renderHistory();
    case "achievements": return renderAchievements(route.params.subjectId);
    default: return renderCover();
  }
}

render();
