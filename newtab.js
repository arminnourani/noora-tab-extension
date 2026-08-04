/* =====================================================
   NEWTAB.JS — Main Dashboard Logic v2
   Clock · Calendar · Search · Bookmarks · Tasks · Notes · Finance · Quotes
   ===================================================== */
'use strict';

// ── Storage ──────────────────────────────────────────
const Store = {
  get(key, def) {
    try { const v = localStorage.getItem(key); return v !== null ? JSON.parse(v) : def; }
    catch { return def; }
  },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};

// ── Utils ─────────────────────────────────────────────
const toFarsi = n => Jalali.toFarsiNum(n);
const pad = n => String(n).padStart(2, '0');
const numFmt = n => toFarsi(Number(n).toLocaleString('fa-IR', { useGrouping: true }));

// ═══════════════════════════════════════════════════════
// ── QUOTES ───────────────────────────────────────────
// ═══════════════════════════════════════════════════════
const QUOTES = [
  { text: 'هر روز یک فرصت تازه است، از دست ندهش.', author: '' },
  { text: 'موفقیت مجموع تلاش‌های کوچکی است که هر روز تکرار می‌شوند.', author: 'رابرت کولیر' },
  { text: 'آینده از آن کسانی است که به زیبایی رویاهایشان ایمان دارند.', author: 'النور روزولت' },
  { text: 'مهم نیست چقدر کند حرکت کنی، تا زمانی که نایستی.', author: 'کنفوسیوس' },
  { text: 'بزرگ‌ترین افتخار در سقوط نکردن نیست، در هر بار بلند شدن است.', author: 'نلسون ماندلا' },
  { text: 'تنها راه انجام کار عالی، عشق به کاری است که انجام می‌دهی.', author: 'استیو جابز' },
  { text: 'در خودت یاقوتی نهان است، آن را بیرون بیاور.', author: 'مولانا' },
  { text: 'هر روز کمی بهتر از دیروز باش.', author: '' },
  { text: 'تغییر دنیا از تغییر خودت آغاز می‌شود.', author: 'گاندی' },
  { text: 'پیش از آنکه انگیزه‌ات بیاید، شروع کن. انگیزه پس از شروع می‌آید.', author: '' },
  { text: 'بهترین وقت برای شروع، همین لحظه است.', author: '' },
  { text: 'از کوچک‌ترین قدم‌ها بزرگ‌ترین سفرها آغاز می‌شود.', author: 'لائوتزه' },
  { text: 'خودت باش؛ همه نقش‌های دیگر قبلاً بازی شده‌اند.', author: 'اسکار وایلد' },
  { text: 'یک قدم در روز، در یک سال ۳۶۵ قدم جلوتری.', author: '' },
  { text: 'ذهن آرام، بزرگ‌ترین دارایی است.', author: '' },
  { text: 'یادت باشد چرا شروع کردی.', author: '' },
  { text: 'وقتی سخت می‌شود، سخت‌کوش‌ها شروع به کار می‌کنند.', author: '' },
  { text: 'زندگی در لحظه‌ای که به آن ایمان داری، معنا می‌یابد.', author: '' },
  { text: 'امروز بذری بکار که فردا میوه دهد.', author: '' },
  { text: 'هر چیز بزرگی روزی کوچک بود.', author: '' },
  { text: 'موفقیت نتیجه آماده بودن است وقتی فرصت می‌آید.', author: 'بنیامین دیزرائیلی' },
  { text: 'زندگی شود آنقدر که شرم آید از آن که خرج شود!', author: 'مولانا' },
  { text: 'هر چیزی که ذهنت تصور کند، می‌توانی به آن برسی.', author: 'ناپلئون هیل' },
  { text: 'وقتی فکر می‌کنی نمی‌توانی، یعنی داری شروع می‌کنی.', author: '' },
  { text: 'قدرت واقعی، کنترل ذهن و احساسات است.', author: '' },
  { text: 'افراد موفق تصمیم‌های سختی می‌گیرند که دیگران نمی‌گیرند.', author: '' },
  { text: 'امروز را دریاب؛ فردا هنوز نیامده.', author: 'حافظ' },
  { text: 'صبوری کلید موفقیت است.', author: '' },
  { text: 'اگر رویاهایت بزرگند، برنامه‌هایت هم بزرگ باشند.', author: '' },
  { text: 'لحظه حال، تنها زمانی است که در اختیار داری.', author: '' },
  { text: 'بزرگترین جهاد، جهاد با نفس است.', author: 'حضرت علی (ع)' },
  { text: 'چون سختی می‌کشی، بدان که داری رشد می‌کنی.', author: '' },
];

let quoteIndex = (() => {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return dayOfYear % QUOTES.length;
})();

function renderQuote() {
  const q = QUOTES[quoteIndex % QUOTES.length];
  const textEl = document.getElementById('quote-text');
  const authorEl = document.getElementById('quote-author');
  if (textEl) textEl.textContent = q.text;
  if (authorEl) authorEl.textContent = q.author ? `— ${q.author}` : '';
}

document.getElementById('quote-refresh').addEventListener('click', () => {
  quoteIndex = (quoteIndex + 1) % QUOTES.length;
  renderQuote();
});

renderQuote();

// ═══════════════════════════════════════════════════════
// ── SETTINGS & THEME ─────────────────────────────────
function getSettings() {
  return Store.get('settings', { name: '', email: '', phone: '', theme: 'system' });
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.setAttribute('data-theme', 'dark');
  } else if (theme === 'light') {
    root.setAttribute('data-theme', 'light');
  } else {
    root.removeAttribute('data-theme');
  }
}

// Apply theme on script start
applyTheme(getSettings().theme);

// ═══════════════════════════════════════════════════════
// ── CLOCK ────────────────────────────────────────────
// ═══════════════════════════════════════════════════════
function getGreeting() {
  const h = new Date().getHours();
  let timeStr = 'سلام 👋';
  if (h >= 5  && h < 12) timeStr = 'صبح بخیر ☀️';
  else if (h >= 12 && h < 17) timeStr = 'ظهر بخیر 🌤';
  else if (h >= 17 && h < 21) timeStr = 'عصر بخیر 🌆';
  else timeStr = 'شب بخیر 🌙';

  const settings = getSettings();
  const name = settings.name ? settings.name.trim() : '';
  if (name) {
    return `سلام ${name} 👋`;
  }
  return timeStr;
}

function updateClock() {
  const now = new Date();
  const h = pad(now.getHours()), m = pad(now.getMinutes());

  const clockEl = document.getElementById('clock');
  if (clockEl) clockEl.textContent = toFarsi(`${h}:${m}`);

  const greetEl = document.getElementById('clock-greeting');
  if (greetEl) greetEl.textContent = getGreeting();

  const [jy, jm, jd] = Jalali.today();
  const dowIndex = (now.getDay() + 1) % 7;
  const dayName = Jalali.DAY_NAMES[dowIndex];

  const dateEl = document.getElementById('date-display');
  if (dateEl) dateEl.textContent = `${dayName}، ${toFarsi(jd)} ${Jalali.MONTH_NAMES[jm-1]} ${toFarsi(jy)}`;

  const dateAlt = document.getElementById('date-alt');
  if (dateAlt) {
    const gd = now.getDate(), gm = now.getMonth()+1, gy = now.getFullYear();
    const gMonths = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    dateAlt.textContent = `${gd} ${gMonths[gm-1]} ${gy}`;
  }
}
setInterval(updateClock, 1000);
updateClock();

// ═══════════════════════════════════════════════════════
// ── CALENDAR ─────────────────────────────────────────
// ═══════════════════════════════════════════════════════
const activeFetches = new Set();

async function fetchMonthOccasions(jy, jm) {
  const cacheKey = `cal_${jy}_${jm}`;
  if (activeFetches.has(cacheKey)) return null;
  activeFetches.add(cacheKey);

  try {
    const res = await fetch(`https://pnldev.com/api/calender?year=${jy}&month=${jm}`);
    const data = await res.json();
    if (data && data.status && data.result) {
      Store.set(cacheKey, data.result);
      activeFetches.delete(cacheKey);
      return data.result;
    }
  } catch (err) {
    console.error('Error fetching calendar occasions:', err);
  }
  setTimeout(() => activeFetches.delete(cacheKey), 30000);
  return null;
}

function getOccasionForDate(jy, jm, jd) {
  const cacheKey = `cal_${jy}_${jm}`;
  const monthData = Store.get(cacheKey, null);
  if (monthData && monthData[jd]) {
    const dayData = monthData[jd];
    if (dayData.event && dayData.event.length > 0) {
      return {
        name: dayData.event.join(' - '),
        holiday: dayData.holiday
      };
    } else {
      return null;
    }
  }
  return Jalali.getOccasion(jm, jd);
}

function getMonthOccasionsForDate(jy, jm) {
  const cacheKey = `cal_${jy}_${jm}`;
  const monthData = Store.get(cacheKey, null);
  if (monthData) {
    const result = [];
    const days = Jalali.daysInMonth(jy, jm);
    for (let d = 1; d <= days; d++) {
      const dayData = monthData[d];
      if (dayData && dayData.event && dayData.event.length > 0) {
        result.push({
          day: d,
          name: dayData.event.join(' - '),
          holiday: dayData.holiday
        });
      }
    }
    return result;
  }
  return Jalali.getMonthOccasions(jy, jm);
}

let calView = { year: 0, month: 0 };

function initCalendar() {
  const [jy, jm] = Jalali.today();
  calView = { year: jy, month: jm };
  renderCalendar();

  document.getElementById('cal-prev').addEventListener('click', () => {
    if (calView.month === 1) { calView.year--; calView.month = 12; }
    else calView.month--;
    renderCalendar();
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    if (calView.month === 12) { calView.year++; calView.month = 1; }
    else calView.month++;
    renderCalendar();
  });
  document.getElementById('cal-today').addEventListener('click', () => {
    const [ty, tm] = Jalali.today();
    calView = { year: ty, month: tm };
    renderCalendar();
  });
}

function renderCalendar() {
  const { year: jy, month: jm } = calView;
  const [ty, tm, td] = Jalali.today();

  document.getElementById('cal-month-name').textContent = Jalali.MONTH_NAMES[jm-1];
  document.getElementById('cal-year').textContent = toFarsi(jy);

  const [, gm1] = Jalali.jalaliToGregorian(jy, jm, 1);
  const [, gm2] = Jalali.jalaliToGregorian(jy, jm, Jalali.daysInMonth(jy, jm));
  const gM = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  document.getElementById('cal-sub').textContent =
    gm1 === gm2 ? gM[gm1-1] : `${gM[gm1-1]} – ${gM[gm2-1]}`;

  const totalDays = Jalali.daysInMonth(jy, jm);
  const firstDow = Jalali.dayOfWeek(jy, jm, 1);

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  for (let i = 0; i < firstDow; i++) {
    const e = document.createElement('div');
    e.className = 'cal-day empty'; grid.appendChild(e);
  }

  for (let d = 1; d <= totalDays; d++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    cell.textContent = toFarsi(d);

    const dow = (firstDow + d - 1) % 7;
    const occ = getOccasionForDate(jy, jm, d);

    if (dow === 6) cell.classList.add('holiday');
    if (occ && occ.holiday) cell.classList.add('holiday');
    if (occ) cell.classList.add('has-occasion');
    if (jy === ty && jm === tm && d === td) cell.classList.add('today');
    if (occ) cell.title = occ.name;

    grid.appendChild(cell);
  }

  // Today's occasion banner
  const todayOcc = (jy === ty && jm === tm) ? getOccasionForDate(jy, jm, td) : null;
  const banner = document.getElementById('cal-occasion-banner');
  const occText = document.getElementById('cal-occ-text');
  if (todayOcc) {
    banner.style.display = 'flex';
    occText.textContent = todayOcc.name;
  } else {
    banner.style.display = 'none';
  }

  // Month occasions header and list
  const occHeaderTitle = document.getElementById('cal-occ-header-title');
  if (occHeaderTitle) {
    occHeaderTitle.textContent = `مناسبت‌های ${Jalali.MONTH_NAMES[jm-1]}`;
  }
  const occList = document.getElementById('cal-occasions-list');
  if (occList) {
    occList.innerHTML = '';
    const monthOccs = getMonthOccasionsForDate(jy, jm);
    if (monthOccs.length === 0) {
      occList.innerHTML = `<div class="cal-occ-empty">هیچ مناسبتی برای این ماه ثبت نشده است</div>`;
    } else {
      monthOccs.forEach(occ => {
        const item = document.createElement('div');
        item.className = 'cal-occ-item';
        const daySpan = document.createElement('span');
        daySpan.className = 'cal-occ-day' + (occ.holiday ? ' cal-occ-holiday' : '');
        daySpan.textContent = toFarsi(occ.day);
        const nameSpan = document.createElement('span');
        nameSpan.textContent = occ.name;
        item.appendChild(daySpan);
        item.appendChild(nameSpan);
        occList.appendChild(item);
      });
    }
  }

  // Background fetch full calendar occasions from API if not cached
  const cacheKey = `cal_${jy}_${jm}`;
  if (!Store.get(cacheKey, null)) {
    fetchMonthOccasions(jy, jm).then(data => {
      if (data) {
        if (calView.year === jy && calView.month === jm) {
          renderCalendar();
        }
      }
    });
  }
}

initCalendar();

// ═══════════════════════════════════════════════════════
// ── SEARCH ───────────────────────────────────────────
// ═══════════════════════════════════════════════════════
const ENGINES = {
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
};
let activeEngine = Store.get('search-engine', 'google');

function initSearch() {
  const input = document.getElementById('search-input');
  document.querySelectorAll('.eng-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.engine === activeEngine);
    b.addEventListener('click', () => {
      document.querySelectorAll('.eng-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      activeEngine = b.dataset.engine;
      Store.set('search-engine', activeEngine);
    });
  });

  const doSearch = () => {
    const q = input.value.trim();
    if (q) window.location.href = ENGINES[activeEngine] + encodeURIComponent(q);
  };
  document.getElementById('search-btn').addEventListener('click', doSearch);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  setTimeout(() => input.focus(), 100);
}
initSearch();

// ═══════════════════════════════════════════════════════
// ── BOOKMARKS ────────────────────────────────────────
// ═══════════════════════════════════════════════════════
let bookmarks = Store.get('bookmarks', [
  { id: 1, name: 'گوگل',    url: 'https://google.com' },
  { id: 2, name: 'یوتیوب',  url: 'https://youtube.com' },
  { id: 3, name: 'گیت‌هاب', url: 'https://github.com' },
  { id: 4, name: 'ChatGPT', url: 'https://chatgpt.com' },
  { id: 5, name: 'Gemini',  url: 'https://gemini.google.com' },
  { id: 6, name: 'ردیت',    url: 'https://reddit.com' },
]);

let editingBookmarkId = null;
let draggedIndex = null;

// ── Bookmarks state and logic ──

function renderBookmarks() {
  const grid = document.getElementById('bookmarks-grid');
  grid.innerHTML = '';

  bookmarks.forEach((bm, idx) => {
    const item = document.createElement('a');
    item.className = 'bookmark-item';
    item.href = bm.url;
    item.title = bm.name;

    // Drag & Drop event listeners
    item.draggable = true;
    item.addEventListener('dragstart', (e) => {
      draggedIndex = idx;
      item.classList.add('dragging');
      grid.classList.add('drag-active');
      e.dataTransfer.effectAllowed = 'move';
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('dragging');
      grid.classList.remove('drag-active');
      draggedIndex = null;
      document.querySelectorAll('.bookmark-item').forEach(el => el.classList.remove('drag-over'));
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    });

    item.addEventListener('dragenter', (e) => {
      e.preventDefault();
      if (draggedIndex !== null && draggedIndex !== idx) {
        item.classList.add('drag-over');
      }
    });

    item.addEventListener('dragleave', () => {
      item.classList.remove('drag-over');
    });

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('drag-over');
      if (draggedIndex !== null && draggedIndex !== idx) {
        const draggedItem = bookmarks[draggedIndex];
        bookmarks.splice(draggedIndex, 1);
        bookmarks.splice(idx, 0, draggedItem);
        Store.set('bookmarks', bookmarks);
        renderBookmarks();
      }
    });

    const icon = document.createElement('div');
    icon.className = 'bookmark-icon';

    // Auto load website favicon with multi-level fallback
    try {
      const urlStr = bm.url.startsWith('http') ? bm.url : 'https://' + bm.url;
      const domain = new URL(urlStr).hostname;
      const img = document.createElement('img');
      const googleFavicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
      const ddgFavicon = `https://icons.duckduckgo.com/ip3/${domain}.ico`;

      img.src = googleFavicon;
      img.alt = bm.name;

      img.onerror = () => {
        if (img.src !== ddgFavicon) {
          img.src = ddgFavicon;
          img.onerror = () => {
            icon.innerHTML = '';
            icon.textContent = bm.emoji || bm.name.charAt(0).toUpperCase();
          };
        } else {
          icon.innerHTML = '';
          icon.textContent = bm.emoji || bm.name.charAt(0).toUpperCase();
        }
      };
      icon.appendChild(img);
    } catch {
      icon.textContent = bm.emoji || bm.name.charAt(0).toUpperCase();
    }

    const name = document.createElement('span');
    name.className = 'bookmark-name';
    name.textContent = bm.name;

    const editBtn = document.createElement('button');
    editBtn.className = 'bookmark-edit';
    editBtn.title = 'ویرایش';
    editBtn.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
    editBtn.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      openBookmarkModal(bm);
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'bookmark-delete';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      bookmarks = bookmarks.filter(b => b.id !== bm.id);
      Store.set('bookmarks', bookmarks); renderBookmarks();
    });

    item.appendChild(icon);
    item.appendChild(name);
    item.appendChild(editBtn);
    item.appendChild(delBtn);
    grid.appendChild(item);
  });

  // Add button
  const addBtn = document.createElement('button');
  addBtn.className = 'bookmark-add-btn';
  addBtn.innerHTML = `<div class="bookmark-add-icon">➕</div><span class="bookmark-add-name">افزودن</span>`;
  addBtn.addEventListener('click', () => openBookmarkModal());
  grid.appendChild(addBtn);
}

// Bookmark Modal
const bmModal = document.getElementById('bookmark-modal');
const bmModalTitle = document.getElementById('bm-modal-title');
function openBookmarkModal(bm = null) {
  bmModal.style.display = 'flex';
  if (bm && typeof bm === 'object' && 'id' in bm) {
    editingBookmarkId = bm.id;
    if (bmModalTitle) bmModalTitle.textContent = 'ویرایش بوکمارک';
    document.getElementById('bm-name').value = bm.name;
    document.getElementById('bm-url').value = bm.url;
    document.getElementById('bm-emoji').value = bm.emoji || '';
  } else {
    editingBookmarkId = null;
    if (bmModalTitle) bmModalTitle.textContent = 'افزودن بوکمارک';
    document.getElementById('bm-name').value = '';
    document.getElementById('bm-url').value = '';
    document.getElementById('bm-emoji').value = '';
  }
  setTimeout(() => document.getElementById('bm-name').focus(), 50);
}
function closeBookmarkModal() { bmModal.style.display = 'none'; }

document.getElementById('add-bookmark-btn').addEventListener('click', () => openBookmarkModal());
document.getElementById('bm-modal-close').addEventListener('click', closeBookmarkModal);
document.getElementById('bm-modal-cancel').addEventListener('click', closeBookmarkModal);
bmModal.addEventListener('click', e => { if (e.target === bmModal) closeBookmarkModal(); });
document.getElementById('bm-modal-save').addEventListener('click', () => {
  const name = document.getElementById('bm-name').value.trim();
  let url = document.getElementById('bm-url').value.trim();
  const emoji = document.getElementById('bm-emoji').value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  if (editingBookmarkId !== null) {
    const bm = bookmarks.find(b => b.id === editingBookmarkId);
    if (bm) {
      bm.name = name;
      bm.url = url;
      bm.emoji = emoji || null;
    }
    editingBookmarkId = null;
  } else {
    bookmarks.push({ id: Date.now(), name, url, emoji: emoji || null });
  }

  Store.set('bookmarks', bookmarks); renderBookmarks(); closeBookmarkModal();
});
document.getElementById('bm-url').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('bm-modal-save').click();
});

renderBookmarks();

// ═══════════════════════════════════════════════════════
// ── TASKS ────────────────────────────────────────────
// ═══════════════════════════════════════════════════════
let tasks = Store.get('tasks', []);

function todayKey() {
  const [jy, jm, jd] = Jalali.today();
  return `${jy}/${jm}/${jd}`;
}

function getTasksForToday() {
  const key = todayKey();
  return tasks.filter(t => t.date === key);
}

function updateProgress() {
  const todayTasks = getTasksForToday();
  const total = todayTasks.length, done = todayTasks.filter(t => t.done).length;
  const pct = total > 0 ? (done / total) * 100 : 0;
  document.getElementById('tasks-progress-bar').style.width = pct + '%';
  document.getElementById('tasks-progress-label').textContent = `${toFarsi(done)}/${toFarsi(total)}`;
  document.getElementById('tasks-progress-wrap').style.opacity = total > 0 ? '1' : '0.4';
}

function renderTasks() {
  const [jy, jm, jd] = Jalali.today();
  const now = new Date();
  const dowIndex = (now.getDay() + 1) % 7;
  document.getElementById('tasks-date').textContent =
    `${Jalali.DAY_NAMES[dowIndex]}، ${toFarsi(jd)} ${Jalali.MONTH_NAMES[jm-1]}`;

  const list = document.getElementById('tasks-list');
  list.innerHTML = '';
  const todayTasks = getTasksForToday();

  if (todayTasks.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">✅</div><div class="empty-state-text">هنوز تسکی ثبت نشده</div></div>`;
    updateProgress(); return;
  }

  todayTasks.forEach(task => {
    const item = document.createElement('div');
    item.className = 'task-item' + (task.done ? ' done' : '');

    const check = document.createElement('div');
    check.className = 'task-check';
    check.innerHTML = `<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    check.addEventListener('click', () => {
      const t = tasks.find(x => x.id === task.id);
      if (t) { t.done = !t.done; Store.set('tasks', tasks); renderTasks(); }
    });

    const text = document.createElement('div');
    text.className = 'task-text';
    text.textContent = task.text;

    if (!task.done) {
      text.contentEditable = true;
      text.addEventListener('blur', () => {
        const val = text.textContent.trim();
        if (val && val !== task.text) {
          task.text = val;
          Store.set('tasks', tasks);
          updateProgress();
        } else {
          text.textContent = task.text;
        }
      });
      text.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          text.blur();
        }
      });
    }

    const del = document.createElement('button');
    del.className = 'task-del';
    del.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;
    del.addEventListener('click', () => {
      tasks = tasks.filter(x => x.id !== task.id);
      Store.set('tasks', tasks); renderTasks();
    });

    item.appendChild(check); item.appendChild(text); item.appendChild(del);
    list.appendChild(item);
  });
  updateProgress();
}

function addTask(text) {
  tasks.push({ id: Date.now(), text, done: false, date: todayKey(), createdAt: Date.now() });
  Store.set('tasks', tasks); renderTasks();
}

(function initTasks() {
  renderTasks();
  const input = document.getElementById('task-input');
  const submit = () => {
    const text = input.value.trim();
    if (!text) return;
    addTask(text); input.value = ''; input.focus();
  };
  document.getElementById('add-task-btn').addEventListener('click', submit);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
})();

// ═══════════════════════════════════════════════════════
// ── NOTES ────────────────────────────────────────────
// ═══════════════════════════════════════════════════════
let notes = Store.get('notes', []);
let activeNoteId = null;
let noteSaveTimer = null;

function renderNotesSidebar() {
  const sidebar = document.getElementById('notes-sidebar');
  sidebar.innerHTML = '';
  if (notes.length === 0) {
    sidebar.innerHTML = `<div style="font-size:0.68rem;color:var(--text-muted);text-align:center;padding:8px 4px;">بدون یادداشت</div>`;
    return;
  }
  notes.forEach(note => {
    const thumb = document.createElement('div');
    thumb.className = 'note-thumb' + (note.id === activeNoteId ? ' active' : '');
    thumb.textContent = note.title || 'بدون عنوان';
    thumb.title = note.title || 'بدون عنوان';
    thumb.addEventListener('click', () => openNote(note.id));
    sidebar.appendChild(thumb);
  });
}

function openNote(id) {
  activeNoteId = id;
  const note = notes.find(n => n.id === id);
  if (!note) return;
  document.getElementById('note-title-input').value = note.title || '';
  document.getElementById('note-content').value = note.content || '';
  const delBtn = document.getElementById('note-delete-btn');
  if (delBtn) delBtn.style.display = 'flex';
  renderNotesSidebar();
}

function saveActiveNote() {
  if (!activeNoteId) return;
  const note = notes.find(n => n.id === activeNoteId);
  if (!note) return;
  note.title = document.getElementById('note-title-input').value;
  note.content = document.getElementById('note-content').value;
  note.updatedAt = Date.now();
  Store.set('notes', notes); renderNotesSidebar();
}

function createNote() {
  const note = { id: Date.now(), title: '', content: '', createdAt: Date.now(), updatedAt: Date.now() };
  notes.unshift(note); Store.set('notes', notes);
  openNote(note.id); renderNotesSidebar();
  setTimeout(() => document.getElementById('note-title-input').focus(), 50);
}

(function initNotes() {
  renderNotesSidebar();
  if (notes.length > 0) openNote(notes[0].id);
  document.getElementById('new-note-btn').addEventListener('click', createNote);

  const scheduleSave = () => { clearTimeout(noteSaveTimer); noteSaveTimer = setTimeout(saveActiveNote, 700); };
  document.getElementById('note-title-input').addEventListener('input', scheduleSave);
  document.getElementById('note-content').addEventListener('input', scheduleSave);

  const delBtn = document.getElementById('note-delete-btn');
  if (delBtn) delBtn.addEventListener('click', () => {
    if (!activeNoteId) return;
    if (!confirm('این یادداشت حذف شود؟')) return;
    notes = notes.filter(n => n.id !== activeNoteId);
    Store.set('notes', notes);
    activeNoteId = null;
    document.getElementById('note-title-input').value = '';
    document.getElementById('note-content').value = '';
    delBtn.style.display = 'none';
    renderNotesSidebar();
    if (notes.length > 0) openNote(notes[0].id);
  });
})();

// ═══════════════════════════════════════════════════════
// ── FINANCE ──────────────────────────────────────────
// ═══════════════════════════════════════════════════════
let finances = Store.get('finances', []);

const FIN_TYPES = {
  subscription: { icon: '💳', label: 'اشتراک',  cls: 'ftype-subscription' },
  installment:  { icon: '📅', label: 'قسط',      cls: 'ftype-installment' },
  check:        { icon: '🏦', label: 'چک',        cls: 'ftype-check' },
  expense:      { icon: '💸', label: 'هزینه',    cls: 'ftype-expense' },
  reminder:     { icon: '⏰', label: 'یادآوری',  cls: 'ftype-reminder' },
};

const QUICK_TEMPLATES = [
  { name: 'ChatGPT Plus', type: 'subscription', emoji: '🤖' },
  { name: 'Claude AI',    type: 'subscription', emoji: '🟣' },
  { name: 'Gemini',       type: 'subscription', emoji: '✨' },
  { name: 'قسط',          type: 'installment',  emoji: '📅' },
  { name: 'چک',           type: 'check',        emoji: '🏦' },
];

function getCurrentJDay() {
  return Jalali.today()[2]; // current day of Shamsi month
}

function getDueDiff(dueDay) {
  // How many days until due this month
  const today = getCurrentJDay();
  return dueDay - today;
}

function renderFinance() {
  const list = document.getElementById('finance-list');
  list.innerHTML = '';

  if (finances.length === 0) {
    list.innerHTML = `
      <div class="finance-empty">
        <div class="finance-empty-icon">💳</div>
        <div class="finance-empty-text">هنوز موردی ثبت نشده</div>
        <div class="finance-empty-hints">
          ${QUICK_TEMPLATES.map(t =>
            `<button class="finance-hint-tag" data-template="${encodeURIComponent(JSON.stringify(t))}">${t.emoji} ${t.name}</button>`
          ).join('')}
        </div>
      </div>`;
    document.querySelectorAll('.finance-hint-tag').forEach(btn => {
      btn.addEventListener('click', () => {
        const tpl = JSON.parse(decodeURIComponent(btn.dataset.template));
        document.getElementById('fn-name').value = tpl.name;
        document.getElementById('fn-type').value = tpl.type;
        openFinanceModal();
      });
    });
    updateFinanceStats();
    return;
  }

  // Sort: overdue first, then by due day
  const sorted = [...finances].sort((a, b) => {
    const dA = getDueDiff(a.dueDay || 15), dB = getDueDiff(b.dueDay || 15);
    return dA - dB;
  });

  sorted.forEach(fin => {
    const item = document.createElement('div');
    const diff = fin.dueDay ? getDueDiff(fin.dueDay) : null;
    const monthKey = (() => { const [y,m] = Jalali.today(); return `${y}/${m}`; })();
    const isPaid = fin.paidMonths && fin.paidMonths.includes(monthKey);

    let extraClass = '';
    if (!isPaid && diff !== null) {
      if (diff < 0) extraClass = ' fi-overdue';
      else if (diff <= 3) extraClass = ' fi-due-soon';
    }
    if (isPaid) extraClass = ' fi-paid';

    item.className = 'finance-item' + extraClass;
    const typeInfo = FIN_TYPES[fin.type] || FIN_TYPES.expense;

    let dueTxt = '';
    let dueClass = '';
    if (fin.dueDay) {
      if (isPaid) { dueTxt = 'پرداخت شد ✓'; dueClass = ''; }
      else if (diff < 0) { dueTxt = `${toFarsi(Math.abs(diff))} روز گذشته`; dueClass = 'overdue'; }
      else if (diff === 0) { dueTxt = 'امروز سررسید!'; dueClass = 'soon'; }
      else if (diff <= 3) { dueTxt = `${toFarsi(diff)} روز دیگر`; dueClass = 'soon'; }
      else { dueTxt = `روز ${toFarsi(fin.dueDay)} ماه`; }
    }

    const countTxt = fin.remainCount > 0 ? ` · ${toFarsi(fin.remainCount)} قسط باقی` : '';

    item.innerHTML = `
      <div class="finance-type-dot ${typeInfo.cls}" title="${typeInfo.label}">${typeInfo.icon}</div>
      <div class="finance-info">
        <div class="finance-name">${fin.name}</div>
        <div class="finance-meta">
          <span class="finance-due ${dueClass}">${dueTxt}</span>
          ${fin.notes ? `<span>· ${fin.notes}</span>` : ''}
          ${countTxt ? `<span>${countTxt}</span>` : ''}
        </div>
      </div>
      <div class="finance-amount">${fin.amount ? numFmt(fin.amount) : '—'}<br><small style="font-size:0.6rem;color:var(--text-muted)">تومان</small></div>
      <div class="finance-paid-check" data-id="${fin.id}" title="علامت پرداخت">
        ${isPaid ? `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
      </div>
      <button class="finance-del" data-id="${fin.id}" title="حذف">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
      </button>
    `;

    // Paid toggle
    item.querySelector('.finance-paid-check').addEventListener('click', () => {
      const f = finances.find(x => x.id === fin.id);
      if (!f) return;
      const [y, m] = Jalali.today();
      const key = `${y}/${m}`;
      if (!f.paidMonths) f.paidMonths = [];
      if (f.paidMonths.includes(key)) {
        f.paidMonths = f.paidMonths.filter(k => k !== key);
      } else {
        f.paidMonths.push(key);
      }
      Store.set('finances', finances); renderFinance();
    });

    // Delete
    item.querySelector('.finance-del').addEventListener('click', () => {
      finances = finances.filter(x => x.id !== fin.id);
      Store.set('finances', finances); renderFinance();
    });

    list.appendChild(item);
  });

  updateFinanceStats();
}

function updateFinanceStats() {
  const monthly = finances.reduce((s, f) => s + (Number(f.amount) || 0), 0);
  document.getElementById('fstat-monthly').textContent = monthly > 0 ? numFmt(monthly) : '۰';

  const today = getCurrentJDay();
  const dueSoon = finances.filter(f => {
    if (!f.dueDay) return false;
    const [y, m] = Jalali.today();
    const key = `${y}/${m}`;
    const paid = f.paidMonths && f.paidMonths.includes(key);
    const diff = f.dueDay - today;
    return !paid && diff >= 0 && diff <= 5;
  }).length;
  document.getElementById('fstat-due-count').textContent = toFarsi(dueSoon);
  const dueBox = document.getElementById('fstat-due-box');
  if (dueBox) dueBox.style.opacity = dueSoon > 0 ? '1' : '0.5';
}

// Finance Modal
const fnModal = document.getElementById('finance-modal');
function openFinanceModal() { fnModal.style.display = 'flex'; setTimeout(() => document.getElementById('fn-name').focus(), 50); }
function closeFinanceModal() { fnModal.style.display = 'none'; clearFinanceForm(); }
function clearFinanceForm() {
  ['fn-name','fn-amount','fn-dueday','fn-count','fn-notes'].forEach(id => {
    const el = document.getElementById(id); if (el) el.value = '';
  });
  document.getElementById('fn-type').value = 'subscription';
}

document.getElementById('add-finance-btn').addEventListener('click', openFinanceModal);
document.getElementById('fn-modal-close').addEventListener('click', closeFinanceModal);
document.getElementById('fn-modal-cancel').addEventListener('click', closeFinanceModal);
fnModal.addEventListener('click', e => { if (e.target === fnModal) closeFinanceModal(); });

document.getElementById('fn-modal-save').addEventListener('click', () => {
  const name = document.getElementById('fn-name').value.trim();
  if (!name) { document.getElementById('fn-name').focus(); return; }
  const amount = document.getElementById('fn-amount').value.replace(/[^0-9]/g, '');
  const type = document.getElementById('fn-type').value;
  const dueDay = parseInt(document.getElementById('fn-dueday').value) || null;
  const remainCount = parseInt(document.getElementById('fn-count').value) || 0;
  const notes = document.getElementById('fn-notes').value.trim();

  finances.push({
    id: Date.now(), name, amount: Number(amount), type,
    dueDay, remainCount, notes, paidMonths: [], createdAt: Date.now()
  });
  Store.set('finances', finances); renderFinance(); closeFinanceModal();
});

renderFinance();

// ═══════════════════════════════════════════════════════
// ── TABS ─────────────────────────────────────────────
// ═══════════════════════════════════════════════════════
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ═══════════════════════════════════════════════════════
// ── WEATHER (IP-based, no geolocation permission) ────
// ═══════════════════════════════════════════════════════
async function getGeoLocation() {
  const cacheKey = 'weather_geo_cache';
  const cached = Store.get(cacheKey, null);
  if (cached && (Date.now() - cached.timestamp < 3 * 3600 * 1000)) {
    return cached;
  }

  const providers = [
    { url: 'https://ipapi.co/json/', latKey: 'latitude', lonKey: 'longitude', cityKey: 'city' },
    { url: 'https://freeipapi.com/api/json', latKey: 'latitude', lonKey: 'longitude', cityKey: 'cityName' }
  ];

  for (const provider of providers) {
    try {
      const res = await fetch(provider.url, { signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        const data = await res.json();
        const lat = data[provider.latKey];
        const lon = data[provider.lonKey];
        const city = data[provider.cityKey];
        if (lat && lon) {
          const result = { lat, lon, city, timestamp: Date.now() };
          Store.set(cacheKey, result);
          return result;
        }
      }
    } catch (e) {
      console.warn(`Weather provider ${provider.url} failed:`, e);
    }
  }

  return { lat: 35.6892, lon: 51.3890, city: 'تهران', timestamp: Date.now() };
}

async function fetchWeather() {
  const WEATHER_CODES = {
    0:'☀️',1:'🌤',2:'⛅',3:'☁️',45:'🌫',48:'🌫',
    51:'🌦',53:'🌦',55:'🌧',61:'🌧',63:'🌧',65:'🌧',
    71:'❄️',73:'❄️',75:'❄️',80:'🌦',81:'🌧',82:'⛈',
    95:'⛈',96:'⛈',99:'⛈',
  };
  const WEATHER_DESC = {
    0:'آفتابی',1:'عمدتاً آفتابی',2:'نیمه ابری',3:'ابری',
    45:'مه‌آلود',48:'مه‌آلود',51:'نم‌نم باران',53:'بارانی',55:'باران',
    61:'باران',63:'باران',65:'باران شدید',71:'برف',73:'برف',75:'برف سنگین',
    80:'رگبار',81:'رگبار',82:'طوفان',95:'رعد و برق',96:'طوفان',99:'طوفان شدید',
  };

  try {
    const geo = await getGeoLocation();
    
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${geo.lat}&longitude=${geo.lon}&current_weather=true`,
      { signal: AbortSignal.timeout(5000) }
    );
    const weather = await weatherRes.json();
    const temp = Math.round(weather.current_weather.temperature);
    const code = weather.current_weather.weathercode;
    const citySuffix = geo.city ? ` (${geo.city})` : '';

    document.getElementById('weather-icon').textContent = WEATHER_CODES[code] ?? '🌡';
    document.getElementById('weather-temp').textContent = toFarsi(temp) + '°';
    document.getElementById('weather-desc').textContent = (WEATHER_DESC[code] ?? 'نامشخص') + citySuffix;
  } catch {
    document.getElementById('weather-icon').textContent = '🌡';
    document.getElementById('weather-temp').textContent = '—°';
    document.getElementById('weather-desc').textContent = 'آب‌وهوا';
  }
}
fetchWeather();

// ═══════════════════════════════════════════════════════
// ── SETTINGS MODAL ───────────────────────────────────
// ═══════════════════════════════════════════════════════
function initSettingsModal() {
  const modal = document.getElementById('settings-modal');
  const openBtn = document.getElementById('open-settings-btn');
  const closeBtn = document.getElementById('st-modal-close');
  const cancelBtn = document.getElementById('st-modal-cancel');
  const saveBtn = document.getElementById('st-modal-save');

  const openModal = () => {
    const s = getSettings();
    document.getElementById('st-name').value = s.name || '';
    document.getElementById('st-email').value = s.email || '';
    document.getElementById('st-phone').value = s.phone || '';

    const theme = s.theme || 'system';
    const radio = document.querySelector(`input[name="st-theme"][value="${theme}"]`);
    if (radio) radio.checked = true;

    modal.style.display = 'flex';
    setTimeout(() => document.getElementById('st-name').focus(), 50);
  };

  const closeModal = () => { if (modal) modal.style.display = 'none'; };

  if (openBtn) openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const name = document.getElementById('st-name').value.trim();
      const email = document.getElementById('st-email').value.trim();
      const phone = document.getElementById('st-phone').value.trim();
      const themeRadio = document.querySelector('input[name="st-theme"]:checked');
      const theme = themeRadio ? themeRadio.value : 'system';

      const s = { name, email, phone, theme };
      Store.set('settings', s);
      applyTheme(theme);
      updateClock();
      closeModal();
    });
  }

  window.closeSettingsModal = closeModal;
  window.openSettingsModal = openModal;
}
initSettingsModal();

// ═══════════════════════════════════════════════════════
// ── KEYBOARD SHORTCUTS ───────────────────────────────
// ═══════════════════════════════════════════════════════
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeBookmarkModal();
    closeFinanceModal();
    if (window.closeSettingsModal) window.closeSettingsModal();
  }
  if (e.ctrlKey && e.key === 'b') { e.preventDefault(); openBookmarkModal(); }
  if (e.ctrlKey && e.key === 'n') { e.preventDefault(); createNote(); }
  if (e.ctrlKey && e.key === 'm') { e.preventDefault(); openFinanceModal(); }
  if (e.ctrlKey && e.key === ',') { e.preventDefault(); if (window.openSettingsModal) window.openSettingsModal(); }
});
