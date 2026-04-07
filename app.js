/* ═══════════════════════════════════════════════
   NTASK — App Logic
   Nothing Phone 2a Pro PWA
═══════════════════════════════════════════════ */

'use strict';

// ── STATE ──────────────────────────────────────
let tasks = [];
let filter = 'all';
let editingId = null;
let recognition = null;

// ── STORAGE ────────────────────────────────────
const STORAGE_KEY = 'ntask_v1';
const STREAK_KEY = 'ntask_streak';
const THEME_KEY = 'ntask_theme';

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  updateStreak();
  render();
}

function loadTasks() {
  try {
    tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch { tasks = []; }
}

// ── THEME ──────────────────────────────────────
function getTheme() {
  return localStorage.getItem(THEME_KEY) ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem(THEME_KEY, t);
  document.getElementById('themeIcon').textContent = t === 'dark' ? '◑' : '◐';
  document.getElementById('theme-color-meta').content = t === 'dark' ? '#0a0a0a' : '#f0f0f0';
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme');
  setTheme(cur === 'dark' ? 'light' : 'dark');
}

// ── TASK CREATION ──────────────────────────────
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function addTask() {
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  if (!text) { shakeInput(input); return; }

  const task = {
    id: generateId(),
    text,
    done: false,
    focus: false,
    priority: document.getElementById('prioritySelect').value,
    category: document.getElementById('categorySelect').value,
    due: document.getElementById('dueDateInput').value,
    created: new Date().toISOString(),
  };

  tasks.unshift(task);
  saveTasks();

  // Reset inputs
  input.value = '';
  document.getElementById('prioritySelect').value = 'none';
  document.getElementById('categorySelect').value = 'none';
  document.getElementById('dueDateInput').value = '';
  input.focus();

  showToast('TASK ADDED');
}

function shakeInput(el) {
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'shake 0.3s ease';
  setTimeout(() => el.style.animation = '', 300);
}

// Inject shake keyframes
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `@keyframes shake {
  0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}
}`;
document.head.appendChild(shakeStyle);

// ── TASK ACTIONS ───────────────────────────────
function toggleDone(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  t.done = !t.done;
  t.doneAt = t.done ? new Date().toISOString() : null;
  saveTasks();
}

function toggleFocus(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  const focusCount = tasks.filter(t => t.focus && !t.done).length;
  if (!t.focus && focusCount >= 3) {
    showToast('MAX 3 FOCUS TASKS');
    return;
  }
  t.focus = !t.focus;
  saveTasks();
  showToast(t.focus ? '⬡ ADDED TO FOCUS' : 'REMOVED FROM FOCUS');
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  showToast('TASK DELETED');
}

function clearDone() {
  const count = tasks.filter(t => t.done).length;
  if (!count) { showToast('NO DONE TASKS'); return; }
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  showToast(`${count} TASK${count > 1 ? 'S' : ''} CLEARED`);
}

// ── EDIT MODAL ─────────────────────────────────
function openEdit(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editingId = id;
  document.getElementById('editInput').value = t.text;
  document.getElementById('editPriority').value = t.priority || 'none';
  document.getElementById('editCategory').value = t.category || 'none';
  document.getElementById('editDate').value = t.due || '';
  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('editInput').focus();
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  editingId = null;
}

function saveEdit() {
  if (!editingId) return;
  const t = tasks.find(t => t.id === editingId);
  if (!t) return;
  const text = document.getElementById('editInput').value.trim();
  if (!text) return;
  t.text = text;
  t.priority = document.getElementById('editPriority').value;
  t.category = document.getElementById('editCategory').value;
  t.due = document.getElementById('editDate').value;
  saveTasks();
  closeModal();
  showToast('TASK UPDATED');
}

// ── FILTER ─────────────────────────────────────
function setFilter(f) {
  filter = f;
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.filter === f);
  });
  render();
}

function getFilteredTasks() {
  switch (filter) {
    case 'active': return tasks.filter(t => !t.done);
    case 'done': return tasks.filter(t => t.done);
    case 'focus': return tasks.filter(t => t.focus && !t.done);
    default: return tasks;
  }
}

// ── OVERDUE CHECK ──────────────────────────────
function isOverdue(task) {
  if (!task.due || task.done) return false;
  const today = new Date().toISOString().split('T')[0];
  return task.due < today;
}

// ── RENDER ─────────────────────────────────────
function render() {
  const list = document.getElementById('taskList');
  const empty = document.getElementById('emptyState');
  const filtered = getFilteredTasks();

  // Stats
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const focusCount = tasks.filter(t => t.focus && !t.done).length;
  const overdue = tasks.filter(isOverdue).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statDone').textContent = done;
  document.getElementById('statFocus').textContent = focusCount;
  document.getElementById('statOverdue').textContent = overdue;
  document.getElementById('progressBar').style.width = pct + '%';
  document.getElementById('progressLabel').textContent = pct + '% COMPLETE';
  document.getElementById('taskCountLabel').textContent = total + ' TASK' + (total !== 1 ? 'S' : '');

  // Clear old items (keep empty state in DOM)
  Array.from(list.querySelectorAll('.task-item')).forEach(el => el.remove());

  if (filtered.length === 0) {
    empty.style.display = 'flex';
    return;
  }
  empty.style.display = 'none';

  // Sort: focus first, then undone, then done; within groups sort by priority
  const priorityOrder = { high: 0, mid: 1, low: 2, none: 3 };
  const sorted = [...filtered].sort((a, b) => {
    if (a.focus !== b.focus) return b.focus - a.focus;
    if (a.done !== b.done) return a.done - b.done;
    return (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3);
  });

  sorted.forEach(task => {
    const el = buildTaskEl(task);
    list.appendChild(el);
  });
}

function buildTaskEl(task) {
  const div = document.createElement('div');
  div.className = 'task-item' +
    (task.done ? ' done' : '') +
    (task.focus && !task.done ? ' focus-mode' : '') +
    (isOverdue(task) ? ' overdue' : '');
  div.dataset.id = task.id;
  if (task.priority && task.priority !== 'none') div.dataset.priority = task.priority;

  // Left: checkbox
  const check = document.createElement('div');
  check.className = 'task-check';
  check.addEventListener('click', e => { e.stopPropagation(); toggleDone(task.id); });

  // Middle: content
  const content = document.createElement('div');
  content.className = 'task-content';

  const text = document.createElement('div');
  text.className = 'task-text';
  text.textContent = task.text;

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  if (task.category && task.category !== 'none') {
    const tag = document.createElement('span');
    tag.className = 'task-tag';
    tag.dataset.cat = task.category;
    tag.textContent = task.category;
    meta.appendChild(tag);
  }

  if (task.due) {
    const due = document.createElement('span');
    due.className = 'task-due';
    due.textContent = formatDate(task.due);
    meta.appendChild(due);
  }

  if (task.priority && task.priority !== 'none') {
    const ptag = document.createElement('span');
    ptag.className = 'task-tag';
    ptag.textContent = { high: '🔴', mid: '🟡', low: '🟢' }[task.priority];
    meta.appendChild(ptag);
  }

  content.appendChild(text);
  if (meta.children.length) content.appendChild(meta);
  content.addEventListener('click', () => openEdit(task.id));

  // Right: actions
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const focusBtn = document.createElement('button');
  focusBtn.className = 'task-action-btn task-focus-btn' + (task.focus ? ' on' : '');
  focusBtn.textContent = '⬡';
  focusBtn.title = task.focus ? 'Remove from focus' : 'Add to focus';
  focusBtn.addEventListener('click', e => { e.stopPropagation(); toggleFocus(task.id); });

  actions.appendChild(focusBtn);

  div.appendChild(check);
  div.appendChild(content);
  div.appendChild(actions);

  // Swipe gesture
  addSwipeGesture(div, task.id);

  return div;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  return `${d} ${months[parseInt(m)-1]}`;
}

// ── SWIPE GESTURES ──────────────────────────────
function addSwipeGesture(el, id) {
  let startX = 0, startY = 0, moving = false;

  el.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    moving = false;
  }, { passive: true });

  el.addEventListener('touchmove', e => {
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
      moving = true;
      el.style.transform = `translateX(${dx * 0.4}px)`;
      el.style.opacity = 1 - Math.abs(dx) / 300;
    }
  }, { passive: true });

  el.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    el.style.transform = '';
    el.style.opacity = '';
    if (!moving) return;
    if (dx > 80) { toggleDone(id); }
    else if (dx < -80) { deleteTask(id); }
  });
}

// ── STREAK SYSTEM ───────────────────────────────
function updateStreak() {
  const today = new Date().toISOString().split('T')[0];
  let streak = JSON.parse(localStorage.getItem(STREAK_KEY) || '{"count":0,"lastDate":"","history":[]}');

  const hasDoneToday = tasks.some(t => t.doneAt && t.doneAt.startsWith(today));
  if (hasDoneToday && streak.lastDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    streak.count = streak.lastDate === yesterday ? streak.count + 1 : 1;
    streak.lastDate = today;
    if (!streak.history.includes(today)) streak.history.push(today);
    if (streak.history.length > 7) streak.history = streak.history.slice(-7);
    localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
  }

  renderStreak(streak);
}

function renderStreak(streak) {
  if (!streak) {
    streak = JSON.parse(localStorage.getItem(STREAK_KEY) || '{"count":0,"lastDate":"","history":[]}');
  }
  document.getElementById('streakCount').textContent = streak.count;

  const dotsEl = document.getElementById('streakDots');
  dotsEl.innerHTML = '';
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000).toISOString().split('T')[0];
    const dot = document.createElement('div');
    dot.className = 'streak-dot' + (streak.history?.includes(d) ? ' active' : '');
    dot.title = d;
    dotsEl.appendChild(dot);
  }
}

// ── EXPORT ─────────────────────────────────────
function exportTasks() {
  if (!tasks.length) { showToast('NO TASKS TO EXPORT'); return; }
  const headers = ['Text', 'Done', 'Priority', 'Category', 'Due Date', 'Focus', 'Created'];
  const rows = tasks.map(t => [
    `"${t.text.replace(/"/g, '""')}"`,
    t.done ? 'YES' : 'NO',
    t.priority || '-',
    t.category || '-',
    t.due || '-',
    t.focus ? 'YES' : 'NO',
    t.created ? t.created.split('T')[0] : '-'
  ].join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ntask_export_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('EXPORTED ✓');
}

// ── VOICE INPUT ────────────────────────────────
function initVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    document.getElementById('voiceBtn').style.display = 'none';
    return;
  }
  recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;

  recognition.onresult = e => {
    const transcript = e.results[0][0].transcript;
    document.getElementById('taskInput').value = transcript;
    document.getElementById('voiceBtn').classList.remove('recording');
    showToast('VOICE: ' + transcript.toUpperCase());
  };

  recognition.onend = () => {
    document.getElementById('voiceBtn').classList.remove('recording');
  };
  recognition.onerror = () => {
    document.getElementById('voiceBtn').classList.remove('recording');
    showToast('VOICE ERROR');
  };
}

function toggleVoice() {
  if (!recognition) { showToast('VOICE NOT SUPPORTED'); return; }
  const btn = document.getElementById('voiceBtn');
  if (btn.classList.contains('recording')) {
    recognition.stop();
    btn.classList.remove('recording');
  } else {
    recognition.start();
    btn.classList.add('recording');
    showToast('LISTENING...');
  }
}

// ── TOAST ──────────────────────────────────────
let toastTimer;
function showToast(msg) {
  let toast = document.getElementById('ntask-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.id = 'ntask-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  clearTimeout(toastTimer);
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

// ── STATS TOGGLE ───────────────────────────────
function toggleStats() {
  document.getElementById('statsPanel').classList.toggle('open');
}

// ── KEYBOARD SHORTCUTS ─────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.activeElement === document.getElementById('taskInput')) {
    addTask();
  }
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Enter' && document.activeElement === document.getElementById('editInput')) {
    saveEdit();
  }
});

// ── EVENT LISTENERS ────────────────────────────
document.getElementById('addBtn').addEventListener('click', addTask);
document.getElementById('themeToggle').addEventListener('click', toggleTheme);
document.getElementById('statsBtn').addEventListener('click', toggleStats);
document.getElementById('clearDoneBtn').addEventListener('click', clearDone);
document.getElementById('exportBtn').addEventListener('click', exportTasks);
document.getElementById('voiceBtn').addEventListener('click', toggleVoice);
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalSave').addEventListener('click', saveEdit);
document.getElementById('modalDelete').addEventListener('click', () => {
  if (editingId) { deleteTask(editingId); closeModal(); }
});
document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

// ── SERVICE WORKER ─────────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(() => console.log('NTASK SW registered'))
      .catch(err => console.log('SW failed:', err));
  });
}

// ── INIT ───────────────────────────────────────
(function init() {
  loadTasks();
  setTheme(getTheme());
  initVoice();
  renderStreak(null);
  render();

  // Focus input on load (desktop)
  if (window.innerWidth > 480) {
    document.getElementById('taskInput').focus();
  }
})();
