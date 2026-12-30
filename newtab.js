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
function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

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
  const greetText = getGreeting();
  if (greetEl) greetEl.textContent = greetText;

  const [jy, jm, jd] = Jalali.today();
  const dowIndex = (now.getDay() + 1) % 7;
  const dayName = Jalali.DAY_NAMES[dowIndex];
  const dateText = `${dayName}، ${toFarsi(jd)} ${Jalali.MONTH_NAMES[jm-1]} ${toFarsi(jy)}`;

  const dateEl = document.getElementById('date-display');
  if (dateEl) dateEl.textContent = dateText;

  const zenClock = document.getElementById('zen-clock');
  if (zenClock) zenClock.textContent = toFarsi(`${h}:${m}`);
  const zenGreet = document.getElementById('zen-greeting');
  if (zenGreet) zenGreet.textContent = greetText;
  const zenDate = document.getElementById('zen-date');
  if (zenDate) zenDate.textContent = dateText;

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
// ── BOOKMARKS & FOLDERS ───────────────────────────────
// ═══════════════════════════════════════════════════════
let bookmarkFolders = Store.get('bookmark_folders', [
  { id: 'all', name: 'همه', icon: '🔖', isSystem: true },
  { id: 'general', name: 'عمومی', icon: '🌐', isDefault: true },
  { id: 'projects', name: 'پروژه‌ها', icon: '🚀' }
]);

// Ensure system folders exist
if (!bookmarkFolders.some(f => f.id === 'all')) {
  bookmarkFolders.unshift({ id: 'all', name: 'همه', icon: '🔖', isSystem: true });
}
if (!bookmarkFolders.some(f => f.id === 'general')) {
  bookmarkFolders.splice(1, 0, { id: 'general', name: 'عمومی', icon: '🌐', isDefault: true });
}

let activeFolderId = Store.get('active_bookmark_folder', 'all');
if (!bookmarkFolders.some(f => f.id === activeFolderId)) {
  activeFolderId = 'all';
}

let bookmarks = Store.get('bookmarks', [
  { id: 1, name: 'گوگل',    url: 'https://google.com',        folderId: 'general' },
  { id: 2, name: 'یوتیوب',  url: 'https://youtube.com',       folderId: 'general' },
  { id: 3, name: 'گیت‌هاب', url: 'https://github.com',        folderId: 'projects' },
  { id: 4, name: 'ChatGPT', url: 'https://chatgpt.com',       folderId: 'projects' },
  { id: 5, name: 'Gemini',  url: 'https://gemini.google.com', folderId: 'projects' },
  { id: 6, name: 'ردیت',    url: 'https://reddit.com',        folderId: 'general' },
]).map(bm => ({ ...bm, folderId: bm.folderId || 'general' }));

let editingBookmarkId = null;
let draggedIndex = null;

// ── Render Folders Bar ──
function renderFoldersBar() {
  const bar = document.getElementById('bookmark-folders-bar');
  if (!bar) return;
  bar.innerHTML = '';

  bookmarkFolders.forEach(folder => {
    const tab = document.createElement('button');
    tab.className = 'folder-tab' + (folder.id === activeFolderId ? ' active' : '');
    tab.type = 'button';

    const count = folder.id === 'all'
      ? bookmarks.length
      : bookmarks.filter(b => (b.folderId || 'general') === folder.id).length;

    const iconSpan = document.createElement('span');
    iconSpan.textContent = folder.icon || '📁';
    tab.appendChild(iconSpan);

    const nameSpan = document.createElement('span');
    nameSpan.textContent = folder.name;
    tab.appendChild(nameSpan);

    const badge = document.createElement('span');
    badge.className = 'folder-tab-badge';
    badge.textContent = toFarsi(count);
    tab.appendChild(badge);

    // If custom user folder, allow deletion
    if (!folder.isSystem && !folder.isDefault) {
      const delBtn = document.createElement('span');
      delBtn.className = 'folder-tab-del';
      delBtn.title = 'حذف این پوشه';
      delBtn.textContent = '×';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteFolder(folder.id);
      });
      tab.appendChild(delBtn);
    }

    tab.addEventListener('click', () => {
      activeFolderId = folder.id;
      Store.set('active_bookmark_folder', activeFolderId);
      renderFoldersBar();
      renderBookmarks();
    });

    bar.appendChild(tab);
  });

  // Quick "+ پوشه جدید" button
  const addFolderBtn = document.createElement('button');
  addFolderBtn.className = 'folder-tab-add';
  addFolderBtn.type = 'button';
  addFolderBtn.innerHTML = `<span>➕</span><span>پوشه جدید</span>`;
  addFolderBtn.addEventListener('click', () => openFolderModal());
  bar.appendChild(addFolderBtn);
}

function deleteFolder(folderId) {
  const folder = bookmarkFolders.find(f => f.id === folderId);
  if (!folder) return;
  if (!confirm(`آیا از حذف پوشه «${folder.name}» اطمینان دارید؟ بوکمارک‌های این پوشه به پوشه عمومی منتقل می‌شوند.`)) return;

  bookmarks.forEach(bm => {
    if (bm.folderId === folderId) {
      bm.folderId = 'general';
    }
  });
  Store.set('bookmarks', bookmarks);

  bookmarkFolders = bookmarkFolders.filter(f => f.id !== folderId);
  Store.set('bookmark_folders', bookmarkFolders);

  if (activeFolderId === folderId) {
    activeFolderId = 'general';
    Store.set('active_bookmark_folder', activeFolderId);
  }

  renderFoldersBar();
  renderBookmarks();
}

// ── Render Bookmarks ──
function renderBookmarks() {
  const grid = document.getElementById('bookmarks-grid');
  grid.innerHTML = '';

  const filteredBookmarks = activeFolderId === 'all'
    ? bookmarks
    : bookmarks.filter(b => (b.folderId || 'general') === activeFolderId);

  if (filteredBookmarks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'bookmark-folder-empty';
    empty.innerHTML = `
      <div class="bookmark-folder-empty-icon">📂</div>
      <div class="bookmark-folder-empty-text">هنوز بوکمارکی در این پوشه ثبت نشده است</div>
    `;
    grid.appendChild(empty);
  } else {
    filteredBookmarks.forEach((bm) => {
      const globalIdx = bookmarks.findIndex(b => b.id === bm.id);
      const item = document.createElement('a');
      item.className = 'bookmark-item';
      item.href = isSafeHttpUrl(bm.url) ? bm.url : '#';
      item.title = bm.name;

      // Drag & Drop event listeners
      item.draggable = true;
      item.addEventListener('dragstart', (e) => {
        draggedIndex = globalIdx;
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
        if (draggedIndex !== null && draggedIndex !== globalIdx) {
          item.classList.add('drag-over');
        }
      });

      item.addEventListener('dragleave', () => {
        item.classList.remove('drag-over');
      });

      item.addEventListener('drop', (e) => {
        e.preventDefault();
        item.classList.remove('drag-over');
        if (draggedIndex !== null && draggedIndex !== globalIdx) {
          const draggedItem = bookmarks[draggedIndex];
          bookmarks.splice(draggedIndex, 1);
          bookmarks.splice(globalIdx, 0, draggedItem);
          Store.set('bookmarks', bookmarks);
          renderFoldersBar();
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

      // Edit Button
      const editBtn = document.createElement('button');
      editBtn.className = 'bookmark-edit';
      editBtn.title = 'ویرایش';
      editBtn.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
      editBtn.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        openBookmarkModal(bm);
      });

      // Delete Button
      const delBtn = document.createElement('button');
      delBtn.className = 'bookmark-delete';
      delBtn.title = 'حذف';
      delBtn.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
      delBtn.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        bookmarks = bookmarks.filter(b => b.id !== bm.id);
        Store.set('bookmarks', bookmarks);
        renderFoldersBar();
        renderBookmarks();
      });

      item.appendChild(icon);
      item.appendChild(name);
      item.appendChild(editBtn);
      item.appendChild(delBtn);
      grid.appendChild(item);
    });
  }

  // Add Bookmark card button
  const addBtn = document.createElement('button');
  addBtn.className = 'bookmark-add-btn';
  addBtn.innerHTML = `<div class="bookmark-add-icon">➕</div><span class="bookmark-add-name">افزودن</span>`;
  addBtn.addEventListener('click', () => openBookmarkModal());
  grid.appendChild(addBtn);
}

// ── Populate Folder Select in Bookmark Modal ──
function populateFolderSelect(selectedFolderId = null) {
  const select = document.getElementById('bm-folder');
  if (!select) return;
  select.innerHTML = '';

  const selectableFolders = bookmarkFolders.filter(f => f.id !== 'all');
  selectableFolders.forEach(f => {
    const opt = document.createElement('option');
    opt.value = f.id;
    opt.textContent = `${f.icon || '📁'} ${f.name}`;
    if (selectedFolderId && f.id === selectedFolderId) {
      opt.selected = true;
    } else if (!selectedFolderId && activeFolderId !== 'all' && f.id === activeFolderId) {
      opt.selected = true;
    } else if (!selectedFolderId && activeFolderId === 'all' && f.id === 'general') {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
}

// ── Bookmark Modal ──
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
    populateFolderSelect(bm.folderId || 'general');
  } else {
    editingBookmarkId = null;
    if (bmModalTitle) bmModalTitle.textContent = 'افزودن بوکمارک';
    document.getElementById('bm-name').value = '';
    document.getElementById('bm-url').value = '';
    document.getElementById('bm-emoji').value = '';
    populateFolderSelect(activeFolderId !== 'all' ? activeFolderId : 'general');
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
  const folderId = document.getElementById('bm-folder') ? document.getElementById('bm-folder').value : 'general';
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  if (editingBookmarkId !== null) {
    const bm = bookmarks.find(b => b.id === editingBookmarkId);
    if (bm) {
      bm.name = name;
      bm.url = url;
      bm.emoji = emoji || null;
      bm.folderId = folderId;
    }
    editingBookmarkId = null;
  } else {
    bookmarks.push({ id: Date.now(), name, url, emoji: emoji || null, folderId });
  }

  Store.set('bookmarks', bookmarks);
  renderFoldersBar();
  renderBookmarks();
  closeBookmarkModal();
});
document.getElementById('bm-url').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('bm-modal-save').click();
});

// ── Folder Modal ──
const folderModal = document.getElementById('folder-modal');
function openFolderModal() {
  if (!folderModal) return;
  document.getElementById('folder-name-input').value = '';
  document.getElementById('folder-icon-input').value = '📁';
  folderModal.style.display = 'flex';
  setTimeout(() => document.getElementById('folder-name-input').focus(), 50);
}
function closeFolderModal() {
  if (folderModal) folderModal.style.display = 'none';
}

const addFolderBtnHeader = document.getElementById('add-folder-btn');
if (addFolderBtnHeader) addFolderBtnHeader.addEventListener('click', openFolderModal);
const folderModalClose = document.getElementById('folder-modal-close');
if (folderModalClose) folderModalClose.addEventListener('click', closeFolderModal);
const folderModalCancel = document.getElementById('folder-modal-cancel');
if (folderModalCancel) folderModalCancel.addEventListener('click', closeFolderModal);
if (folderModal) folderModal.addEventListener('click', e => { if (e.target === folderModal) closeFolderModal(); });

const folderModalSave = document.getElementById('folder-modal-save');
if (folderModalSave) {
  folderModalSave.addEventListener('click', () => {
    const name = document.getElementById('folder-name-input').value.trim();
    const icon = document.getElementById('folder-icon-input').value.trim() || '📁';
    if (!name) {
      document.getElementById('folder-name-input').focus();
      return;
    }
    const id = 'folder_' + Date.now();
    bookmarkFolders.push({ id, name, icon });
    Store.set('bookmark_folders', bookmarkFolders);
    activeFolderId = id;
    Store.set('active_bookmark_folder', activeFolderId);
    renderFoldersBar();
    renderBookmarks();
    closeFolderModal();
  });
}
const folderNameInput = document.getElementById('folder-name-input');
if (folderNameInput) {
  folderNameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') folderModalSave.click();
  });
}

renderFoldersBar();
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

    const dot = document.createElement('div');
    dot.className = `finance-type-dot ${typeInfo.cls}`;
    dot.title = typeInfo.label;
    dot.textContent = typeInfo.icon;

    const info = document.createElement('div');
    info.className = 'finance-info';
    const nameEl = document.createElement('div');
    nameEl.className = 'finance-name';
    nameEl.textContent = fin.name || '';
    const metaEl = document.createElement('div');
    metaEl.className = 'finance-meta';
    const dueEl = document.createElement('span');
    dueEl.className = `finance-due ${dueClass}`;
    dueEl.textContent = dueTxt;
    metaEl.appendChild(dueEl);
    if (fin.notes) {
      const notesEl = document.createElement('span');
      notesEl.textContent = `· ${fin.notes}`;
      metaEl.appendChild(notesEl);
    }
    if (countTxt) {
      const countEl = document.createElement('span');
      countEl.textContent = countTxt;
      metaEl.appendChild(countEl);
    }
    info.appendChild(nameEl);
    info.appendChild(metaEl);

    const amountEl = document.createElement('div');
    amountEl.className = 'finance-amount';
    amountEl.appendChild(document.createTextNode(fin.amount ? numFmt(fin.amount) : '—'));
    amountEl.appendChild(document.createElement('br'));
    const unitEl = document.createElement('small');
    unitEl.style.fontSize = '0.6rem';
    unitEl.style.color = 'var(--text-muted)';
    unitEl.textContent = 'تومان';
    amountEl.appendChild(unitEl);

    const paidCheck = document.createElement('div');
    paidCheck.className = 'finance-paid-check';
    paidCheck.dataset.id = fin.id;
    paidCheck.title = 'علامت پرداخت';
    if (isPaid) {
      paidCheck.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    }

    const delBtn = document.createElement('button');
    delBtn.className = 'finance-del';
    delBtn.dataset.id = fin.id;
    delBtn.title = 'حذف';
    delBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>`;

    item.appendChild(dot);
    item.appendChild(info);
    item.appendChild(amountEl);
    item.appendChild(paidCheck);
    item.appendChild(delBtn);

    // Paid toggle
    paidCheck.addEventListener('click', () => {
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
    delBtn.addEventListener('click', () => {
      finances = finances.filter(x => x.id !== fin.id);
      Store.set('finances', finances); renderFinance();
    });

    list.appendChild(item);
  });

  updateFinanceStats();
}

function updateFinanceStats() {
  const [y, m] = Jalali.today();
  const key = `${y}/${m}`;

  const monthly = finances
    .filter(f => f.type !== 'reminder')
    .reduce((s, f) => s + (Number(f.amount) || 0), 0);
  document.getElementById('fstat-monthly').textContent = monthly > 0 ? numFmt(monthly) : '۰';

  const today = getCurrentJDay();
  const dueSoon = finances.filter(f => {
    if (!f.dueDay) return false;
    const paid = f.paidMonths && f.paidMonths.includes(key);
    const diff = f.dueDay - today;
    return !paid && diff <= 3;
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
// ── INTERNATIONAL RSS NEWS SYSTEM ─────────────────────
// ═══════════════════════════════════════════════════════
const NEWS_FEEDS = {
  ai: [
    { name: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/feed/', domain: 'techcrunch.com' },
    { name: 'VentureBeat AI', url: 'https://venturebeat.com/category/ai/feed/', domain: 'venturebeat.com' },
    { name: 'The Verge AI', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', domain: 'theverge.com' }
  ],
  tech: [
    { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', domain: 'theverge.com' },
    { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index', domain: 'arstechnica.com' },
    { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', domain: 'techcrunch.com' }
  ],
  marketing: [
    { name: 'Search Engine Journal', url: 'https://www.searchenginejournal.com/feed/', domain: 'searchenginejournal.com' },
    { name: 'Search Engine Land', url: 'https://searchengineland.com/feed', domain: 'searchengineland.com' },
    { name: 'Social Media Today', url: 'https://www.socialmediatoday.com/rss.xml', domain: 'socialmediatoday.com' }
  ]
};

// Curated seed data for offline / initial instant display (in Persian)
const SEED_NEWS = {
  ai: [
    {
      title: 'اوپن‌ای‌آی از مدل‌های استدلال پیشرفته و چارچوب جدید ایمنی رونمایی کرد',
      link: 'https://techcrunch.com/category/artificial-intelligence/',
      source: 'TechCrunch AI',
      domain: 'techcrunch.com',
      pubDate: new Date(Date.now() - 3600000 * 2).toISOString(),
      snippet: 'پیشرفت‌های چشمگیر در قابلیت‌های استدلال چندمرحله‌ای و جریان‌های کاری عامل‌محور، تحولی بزرگ در پلتفرم‌های هوش مصنوعی زاینده ایجاد کرده است.'
    },
    {
      title: 'گوگل دیپ‌مایند آخرین قابلیت‌های چندوجهی را در اکوسیستم جمینای معرفی کرد',
      link: 'https://theverge.com/rss/ai-artificial-intelligence/index.xml',
      source: 'The Verge AI',
      domain: 'theverge.com',
      pubDate: new Date(Date.now() - 3600000 * 5).toISOString(),
      snippet: 'پنجره‌های پردازش متنی نسل جدید امکان تحلیل عمیق اسناد و تحلیل بلادرنگ ورودی‌های صوتی، تصویری و متنی را فراهم می‌کنند.'
    },
    {
      title: 'شتاب بی‌سابقه سازمان‌ها در به‌کارگیری ایجنت‌های مستقل هوش مصنوعی در ابزارهای کاری',
      link: 'https://venturebeat.com/category/ai/',
      source: 'VentureBeat AI',
      domain: 'venturebeat.com',
      pubDate: new Date(Date.now() - 3600000 * 8).toISOString(),
      snippet: 'شرکت‌های پیشرو با ادغام دستیارهای خودکار هوشمند در جریان‌های کاری روزانه، بهره‌وری اداری را چند برابر کرده‌اند.'
    }
  ],
  tech: [
    {
      title: 'استانداردهای مدرن وب اجرای وب‌اپلیکیشن‌ها را با سرعت بومی امکان‌پذیر کردند',
      link: 'https://theverge.com',
      source: 'The Verge',
      domain: 'theverge.com',
      pubDate: new Date(Date.now() - 3600000 * 3).toISOString(),
      snippet: 'فناوری‌های جدید مرورگر قدرت پردازش گرافیکی سخت‌افزاری و اجرای سریع پردازش‌های سنگین را به تب مرورگر آورده‌اند.'
    },
    {
      title: 'معماری‌های سیلیکونی نسل جدید: جهش چشمگیر در بهره‌وری انرژی و اجرای محلی مدل‌ها',
      link: 'https://arstechnica.com',
      source: 'Ars Technica',
      domain: 'arstechnica.com',
      pubDate: new Date(Date.now() - 3600000 * 6).toISOString(),
      snippet: 'واحد‌های پردازش عصبی (NPU) کم‌مصرف جدید استانداردهای تازه‌ای را در پردازش محلی هوش مصنوعی روی لپ‌تاپ‌ها پایه‌گذاری کرده‌اند.'
    },
    {
      title: 'توسعه جامعه متن‌باز و ابزارهای ابری نوین در تحول اکوسیستم‌های نرم‌افزاری',
      link: 'https://techcrunch.com',
      source: 'TechCrunch',
      domain: 'techcrunch.com',
      pubDate: new Date(Date.now() - 3600000 * 10).toISOString(),
      snippet: 'زنجیره ابزارهای کدنویسی مشارکتی با اتوماسیون مدرن به توسعه‌دهندگان سراسر جهان کمک می‌کند سریع‌تر از همیشه محصول بسازند.'
    }
  ],
  marketing: [
    {
      title: 'تحولات الگوریتم گوگل و پاسخ‌های هوش مصنوعی: آنچه کارشناسان سئو و مارکتینگ باید بدانند',
      link: 'https://searchenginejournal.com',
      source: 'Search Engine Journal',
      domain: 'searchenginejournal.com',
      pubDate: new Date(Date.now() - 3600000 * 4).toISOString(),
      snippet: 'راهنمای جامع بهینه‌سازی دیده‌شدن سایت‌ها، ارتقای سیگنال‌های اعتبار محتوا و هماهنگی با نتایج جستجوی زاینده موتورهای جستجو.'
    },
    {
      title: 'فرمت‌های ویدیویی کوتاه بیشترین نرخ تبدیل مخاطب به مشتری را ثبت کردند',
      link: 'https://socialmediatoday.com',
      source: 'Social Media Today',
      domain: 'socialmediatoday.com',
      pubDate: new Date(Date.now() - 3600000 * 7).toISOString(),
      snippet: 'روایت‌گری سریع و اصیل در شبکه‌های اجتماعی باعث جذب حداکثری مخاطبان و کاهش هزینه‌های بازاریابی و فروش شده است.'
    },
    {
      title: 'داده‌های مستقیم کاربران (First-Party Data) به پایه اصلی موفقیت تبلیغات دیجیتال بدل شدند',
      link: 'https://searchengineland.com',
      source: 'Search Engine Land',
      domain: 'searchengineland.com',
      pubDate: new Date(Date.now() - 3600000 * 12).toISOString(),
      snippet: 'برندها به سوی ساخت روابط پایدار و مستقیم با کاربران حرکت می‌کنند تا بازدهی تبلیغات و حفظ مشتری را در بلندمدت تضمین کنند.'
    }
  ]
};

// ── Translation Engine (Persian) ──
let transMemoryCache = Store.get('news_trans_cache', {});

async function translateToPersian(text) {
  if (!text || typeof text !== 'string') return text || '';
  const trimmed = text.trim();
  if (!trimmed) return '';

  // Already Persian check
  if (/[\u0600-\u06FF]/.test(trimmed)) {
    return trimmed;
  }

  // Cache check
  if (transMemoryCache[trimmed]) {
    return transMemoryCache[trimmed];
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=fa&dt=t&q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data[0])) {
        const translated = data[0].map(part => (part && part[0]) ? part[0] : '').filter(Boolean).join('');
        if (translated) {
          transMemoryCache[trimmed] = translated;
          // Cap cache size
          const keys = Object.keys(transMemoryCache);
          if (keys.length > 300) {
            delete transMemoryCache[keys[0]];
          }
          Store.set('news_trans_cache', transMemoryCache);
          return translated;
        }
      }
    }
  } catch (err) {
    // If translation fails or times out, safely return original text
  }
  return trimmed;
}

function cleanHtmlTags(str) {
  if (!str) return '';
  return str.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
}

function formatNewsTime(dateStr) {
  if (!dateStr) return 'به تازگی';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'به تازگی';
  const diffMinutes = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMinutes < 60) {
    return `${toFarsi(Math.max(1, diffMinutes))} دقیقه پیش`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${toFarsi(diffHours)} ساعت پیش`;
  }
  const diffDays = Math.floor(diffHours / 24);
  return `${toFarsi(diffDays)} روز پیش`;
}

function parseRSSXml(xmlText, feedObj) {
  try {
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, 'text/xml');
    let items = Array.from(xml.querySelectorAll('item'));
    if (items.length === 0) {
      items = Array.from(xml.querySelectorAll('entry'));
    }
    return items.slice(0, 8).map(el => {
      const title = el.querySelector('title')?.textContent || '';
      let link = '';
      const linkEl = el.querySelector('link');
      if (linkEl) {
        link = linkEl.getAttribute('href') || linkEl.textContent || '';
      }
      const pubDate = el.querySelector('pubDate, published, updated')?.textContent || '';
      const descEl = el.querySelector('description, summary, content');
      const snippet = descEl ? cleanHtmlTags(descEl.textContent).slice(0, 150) : '';

      return {
        title: cleanHtmlTags(title),
        link: link.trim(),
        pubDate: pubDate.trim(),
        snippet: snippet ? snippet + '...' : '',
        source: feedObj.name,
        domain: feedObj.domain
      };
    }).filter(i => i.title && i.link);
  } catch (e) {
    return [];
  }
}

async function fetchSingleFeed(feedObj) {
  // 1. Direct fetch via host permissions
  try {
    const res = await fetch(feedObj.url, { signal: AbortSignal.timeout(4500) });
    if (res.ok) {
      const text = await res.text();
      const items = parseRSSXml(text, feedObj);
      if (items.length > 0) return items;
    }
  } catch (err) {
    // Continue to proxy fallback
  }

  // 2. Fallback via rss2json API
  try {
    const proxy = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedObj.url)}`;
    const res = await fetch(proxy, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.items && data.items.length > 0) {
        return data.items.slice(0, 8).map(it => ({
          title: cleanHtmlTags(it.title),
          link: it.link,
          pubDate: it.pubDate,
          snippet: cleanHtmlTags(it.description || '').slice(0, 150) + '...',
          source: feedObj.name,
          domain: feedObj.domain
        }));
      }
    }
  } catch (err) {
    // Fallback fails
  }

  return [];
}

async function loadCategoryNews(categoryKey, forceRefresh = false) {
  const cacheKey = `news_cache_${categoryKey}`;
  const cached = Store.get(cacheKey, null);
  const now = Date.now();

  // If cached and fresh (less than 30 minutes old) and not forced, use cache
  if (!forceRefresh && cached && cached.articles && (now - cached.timestamp < 30 * 60 * 1000)) {
    return cached.articles;
  }

  const feeds = NEWS_FEEDS[categoryKey] || [];
  const feedPromises = feeds.map(f => fetchSingleFeed(f));
  const results = await Promise.allSettled(feedPromises);

  let combined = [];
  results.forEach(res => {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      combined = combined.concat(res.value);
    }
  });

  // Sort by pubDate descending if available
  combined.sort((a, b) => {
    const da = new Date(a.pubDate).getTime() || 0;
    const db = new Date(b.pubDate).getTime() || 0;
    return db - da;
  });

  // Fallback to seed articles if empty
  if (combined.length === 0) {
    combined = cached?.articles?.length ? cached.articles : (SEED_NEWS[categoryKey] || []);
  }

  // Translate headlines and snippets to Persian
  const itemsToTranslate = combined.slice(0, 10);
  const translatedArticles = await Promise.all(
    itemsToTranslate.map(async art => {
      try {
        const [titleFa, snippetFa] = await Promise.all([
          translateToPersian(art.title),
          art.snippet ? translateToPersian(art.snippet) : Promise.resolve('')
        ]);
        return {
          ...art,
          title: titleFa || art.title,
          snippet: snippetFa || art.snippet
        };
      } catch (e) {
        return art;
      }
    })
  );

  Store.set(cacheKey, { timestamp: now, articles: translatedArticles });
  return translatedArticles;
}

function renderNewsFeedColumn(categoryKey, articles) {
  const feedEl = document.getElementById(`feed-${categoryKey}`);
  const badgeEl = document.getElementById(`badge-${categoryKey}`);
  if (!feedEl) return;

  if (badgeEl) {
    badgeEl.textContent = `${toFarsi(articles.length)} خبر تازه`;
  }

  feedEl.innerHTML = '';

  if (articles.length === 0) {
    feedEl.innerHTML = `<div class="news-skeleton-card news-skeleton"></div>`;
    return;
  }

  articles.forEach(art => {
    const card = document.createElement('a');
    card.className = 'news-card';
    card.href = isSafeHttpUrl(art.link) ? art.link : '#';
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    const meta = document.createElement('div');
    meta.className = 'news-card-meta';

    const sourceSpan = document.createElement('span');
    sourceSpan.className = 'news-card-source';
    const favImg = document.createElement('img');
    favImg.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(art.domain || '')}&sz=32`;
    favImg.alt = art.source || '';
    favImg.addEventListener('error', () => { favImg.style.display = 'none'; });
    sourceSpan.appendChild(favImg);
    sourceSpan.appendChild(document.createTextNode(art.source || ''));

    const timeSpan = document.createElement('span');
    timeSpan.className = 'news-card-time';
    timeSpan.textContent = formatNewsTime(art.pubDate);

    meta.appendChild(sourceSpan);
    meta.appendChild(timeSpan);

    const titleEl = document.createElement('h3');
    titleEl.className = 'news-card-title';
    titleEl.textContent = art.title || '';

    card.appendChild(meta);
    card.appendChild(titleEl);

    if (art.snippet) {
      const snippetEl = document.createElement('p');
      snippetEl.className = 'news-card-snippet';
      snippetEl.textContent = art.snippet;
      card.appendChild(snippetEl);
    }

    const footer = document.createElement('div');
    footer.className = 'news-card-footer';
    const footerLabel = document.createElement('span');
    footerLabel.textContent = 'مشاهده در منبع اصلی';
    footer.appendChild(footerLabel);
    footer.insertAdjacentHTML('beforeend', `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`);
    card.appendChild(footer);

    feedEl.appendChild(card);
  });
}

function renderNewsSkeletons() {
  ['ai', 'tech', 'marketing'].forEach(cat => {
    const feedEl = document.getElementById(`feed-${cat}`);
    if (feedEl) {
      feedEl.innerHTML = `
        <div class="news-skeleton-card news-skeleton"></div>
        <div class="news-skeleton-card news-skeleton"></div>
        <div class="news-skeleton-card news-skeleton"></div>
        <div class="news-skeleton-card news-skeleton"></div>
      `;
    }
  });
}

async function loadAllNews(forceRefresh = false) {
  const syncTimeEl = document.getElementById('news-sync-time');
  const refreshBtn = document.getElementById('news-refresh-btn');
  if (refreshBtn) refreshBtn.classList.add('spinning');
  if (syncTimeEl) syncTimeEl.textContent = 'در حال دریافت و ترجمه اخبار...';

  if (forceRefresh) {
    renderNewsSkeletons();
  }

  const categories = ['ai', 'tech', 'marketing'];
  const promises = categories.map(cat => loadCategoryNews(cat, forceRefresh));
  const [aiNews, techNews, marketingNews] = await Promise.all(promises);

  renderNewsFeedColumn('ai', aiNews);
  renderNewsFeedColumn('tech', techNews);
  renderNewsFeedColumn('marketing', marketingNews);

  if (refreshBtn) refreshBtn.classList.remove('spinning');
  if (syncTimeEl) {
    const now = new Date();
    syncTimeEl.textContent = `آخرین بروزرسانی: ${toFarsi(pad(now.getHours()))}:${toFarsi(pad(now.getMinutes()))}`;
  }
}

// ── Vertical Smooth Slide Page Transition ──
let isNewsOpen = false;

function openNewsPage() {
  const sliderTrack = document.getElementById('slider-track');
  const floatingBtn = document.getElementById('open-news-btn');

  if (sliderTrack) {
    sliderTrack.classList.add('viewing-news');
  }
  if (floatingBtn) {
    floatingBtn.classList.add('active-news');
  }
  isNewsOpen = true;
  loadAllNews(false);
}

function closeNewsPage() {
  const sliderTrack = document.getElementById('slider-track');
  const floatingBtn = document.getElementById('open-news-btn');

  if (sliderTrack) {
    sliderTrack.classList.remove('viewing-news');
  }
  if (floatingBtn) {
    floatingBtn.classList.remove('active-news');
  }
  isNewsOpen = false;
}

function toggleNewsPage() {
  if (isNewsOpen) {
    closeNewsPage();
  } else {
    openNewsPage();
  }
}

function initNewsSystem() {
  const openBtn = document.getElementById('open-news-btn');
  const backBtn = document.getElementById('news-back-btn');
  const closeBtn = document.getElementById('news-close-btn');
  const refreshBtn = document.getElementById('news-refresh-btn');

  if (openBtn) openBtn.addEventListener('click', toggleNewsPage);
  if (backBtn) backBtn.addEventListener('click', closeNewsPage);
  if (closeBtn) closeBtn.addEventListener('click', closeNewsPage);
  if (refreshBtn) refreshBtn.addEventListener('click', () => loadAllNews(true));

  window.closeNewsPage = closeNewsPage;
  window.openNewsPage = openNewsPage;
  window.toggleNewsPage = toggleNewsPage;

  // Initial load
  loadAllNews(false);
}
initNewsSystem();

// ═══════════════════════════════════════════════════════
// ── SIDE DOCK: POMODORO · ZEN MODE · THEME TOGGLE ────
// ═══════════════════════════════════════════════════════
const POMO_DURATIONS = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};
const POMO_CIRCUMFERENCE = 2 * Math.PI * 20; // r = 20

let pomoState = Store.get('pomo_state', {
  mode: 'focus',
  remaining: POMO_DURATIONS.focus,
  running: false,
  endTime: null,
});
let pomoInterval = null;
let isZenMode = false;

function playPomoChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.68);
  } catch {}
}

function savePomoState() {
  Store.set('pomo_state', pomoState);
}

function getPomoRemaining() {
  if (pomoState.running && pomoState.endTime) {
    return Math.max(0, Math.round((pomoState.endTime - Date.now()) / 1000));
  }
  return pomoState.remaining;
}

function renderPomoUI() {
  const remaining = getPomoRemaining();
  const total = POMO_DURATIONS[pomoState.mode] || POMO_DURATIONS.focus;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  const timeEl = document.getElementById('pomo-time');
  if (timeEl) timeEl.textContent = toFarsi(`${pad(mins)}:${pad(secs)}`);

  const statusEl = document.getElementById('pomo-status');
  if (statusEl) {
    if (remaining === 0) statusEl.textContent = 'زمان تمام شد! 🎉';
    else if (pomoState.running) statusEl.textContent = pomoState.mode === 'focus' ? 'در حال تمرکز...' : 'زمان استراحت';
    else statusEl.textContent = 'آماده برای شروع';
  }

  const toggleBtn = document.getElementById('pomo-toggle-btn');
  if (toggleBtn) toggleBtn.textContent = pomoState.running ? 'توقف' : (remaining === total ? 'شروع' : 'ادامه');

  const dockBtn = document.getElementById('dock-pomo-btn');
  if (dockBtn) {
    dockBtn.classList.toggle('pomo-running', pomoState.running);
    dockBtn.classList.toggle('pomo-break', pomoState.mode !== 'focus');
  }

  const ring = document.getElementById('pomo-ring-progress');
  if (ring) {
    const progress = total > 0 ? (total - remaining) / total : 0;
    const offset = pomoState.running || remaining < total
      ? POMO_CIRCUMFERENCE * (1 - progress)
      : POMO_CIRCUMFERENCE;
    ring.style.strokeDashoffset = String(offset);
  }

  document.querySelectorAll('.pomo-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === pomoState.mode);
  });
}

function stopPomoTick() {
  if (pomoInterval) {
    clearInterval(pomoInterval);
    pomoInterval = null;
  }
}

function startPomoTick() {
  stopPomoTick();
  pomoInterval = setInterval(() => {
    const rem = getPomoRemaining();
    if (rem <= 0) {
      pomoState.running = false;
      pomoState.endTime = null;
      pomoState.remaining = 0;
      stopPomoTick();
      savePomoState();
      playPomoChime();
    }
    renderPomoUI();
  }, 500);
}

function closePomoPopover() {
  const pop = document.getElementById('pomo-popover');
  const btn = document.getElementById('dock-pomo-btn');
  if (pop) pop.style.display = 'none';
  if (btn) btn.classList.remove('active-tool');
}

function togglePomoPopover() {
  const pop = document.getElementById('pomo-popover');
  const btn = document.getElementById('dock-pomo-btn');
  if (!pop) return;
  const open = pop.style.display === 'none';
  pop.style.display = open ? 'block' : 'none';
  if (btn) btn.classList.toggle('active-tool', open);
  if (open) renderPomoUI();
}

function setZenMode(enabled) {
  isZenMode = Boolean(enabled);
  document.body.classList.toggle('zen-mode', isZenMode);
  const zenBtn = document.getElementById('dock-zen-btn');
  if (zenBtn) zenBtn.classList.toggle('active-tool', isZenMode);
  if (isZenMode) {
    closePomoPopover();
    if (isNewsOpen) closeNewsPage();
    updateClock();
  }
}

function toggleQuickTheme() {
  const s = getSettings();
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isCurrentlyDark = s.theme === 'dark' || (s.theme === 'system' && prefersDark);
  const nextTheme = isCurrentlyDark ? 'light' : 'dark';
  const nextSettings = { ...s, theme: nextTheme };
  Store.set('settings', nextSettings);
  applyTheme(nextTheme);
}

function initSideDock() {
  const pomoBtn = document.getElementById('dock-pomo-btn');
  const pomoClose = document.getElementById('pomo-close-btn');
  const pomoToggle = document.getElementById('pomo-toggle-btn');
  const pomoReset = document.getElementById('pomo-reset-btn');
  const pomoPopover = document.getElementById('pomo-popover');
  const zenBtn = document.getElementById('dock-zen-btn');
  const themeBtn = document.getElementById('dock-theme-btn');

  if (pomoBtn) pomoBtn.addEventListener('click', togglePomoPopover);
  if (pomoClose) pomoClose.addEventListener('click', closePomoPopover);

  document.querySelectorAll('.pomo-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      if (!POMO_DURATIONS[mode]) return;
      pomoState = {
        mode,
        remaining: POMO_DURATIONS[mode],
        running: false,
        endTime: null,
      };
      stopPomoTick();
      savePomoState();
      renderPomoUI();
    });
  });

  if (pomoToggle) {
    pomoToggle.addEventListener('click', () => {
      if (pomoState.running) {
        pomoState.remaining = getPomoRemaining();
        pomoState.running = false;
        pomoState.endTime = null;
        stopPomoTick();
      } else {
        const rem = pomoState.remaining > 0 ? pomoState.remaining : POMO_DURATIONS[pomoState.mode];
        pomoState.remaining = rem;
        pomoState.running = true;
        pomoState.endTime = Date.now() + rem * 1000;
        startPomoTick();
      }
      savePomoState();
      renderPomoUI();
    });
  }

  if (pomoReset) {
    pomoReset.addEventListener('click', () => {
      pomoState.running = false;
      pomoState.endTime = null;
      pomoState.remaining = POMO_DURATIONS[pomoState.mode] || POMO_DURATIONS.focus;
      stopPomoTick();
      savePomoState();
      renderPomoUI();
    });
  }

  document.addEventListener('click', e => {
    if (!pomoPopover || pomoPopover.style.display === 'none') return;
    if (!pomoPopover.contains(e.target) && pomoBtn && !pomoBtn.contains(e.target)) {
      closePomoPopover();
    }
  });

  if (pomoState.running && getPomoRemaining() > 0) {
    startPomoTick();
  } else if (pomoState.running) {
    pomoState.running = false;
    pomoState.endTime = null;
    pomoState.remaining = POMO_DURATIONS[pomoState.mode] || POMO_DURATIONS.focus;
    savePomoState();
  }
  renderPomoUI();

  if (zenBtn) zenBtn.addEventListener('click', () => setZenMode(!isZenMode));
  if (themeBtn) themeBtn.addEventListener('click', toggleQuickTheme);
}
initSideDock();

// ═══════════════════════════════════════════════════════
// ── KEYBOARD SHORTCUTS ───────────────────────────────
// ═══════════════════════════════════════════════════════
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (isZenMode) {
      setZenMode(false);
      return;
    }
    const pomoPopover = document.getElementById('pomo-popover');
    if (pomoPopover && pomoPopover.style.display !== 'none') {
      closePomoPopover();
      return;
    }
    if (isNewsOpen) {
      closeNewsPage();
      return;
    }
    closeBookmarkModal();
    closeFolderModal();
    closeFinanceModal();
    if (window.closeSettingsModal) window.closeSettingsModal();
  }
  if (e.ctrlKey && e.key === 'b') { e.preventDefault(); openBookmarkModal(); }
  if (e.ctrlKey && e.key === 'n') { e.preventDefault(); createNote(); }
  if (e.ctrlKey && e.key === 'm') { e.preventDefault(); openFinanceModal(); }
  if (e.ctrlKey && e.key === 'j') { e.preventDefault(); toggleNewsPage(); }
  if (e.ctrlKey && e.key === ',') { e.preventDefault(); if (window.openSettingsModal) window.openSettingsModal(); }
});
