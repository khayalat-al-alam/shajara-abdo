import * as api from './api-visitor.js';
import { BASE_COUNT } from './config.js?v=68';

const $ = (s) => document.querySelector(s);

const numFmt = new Intl.NumberFormat('ar-EG');
let shownCount = 0;

function renderCount() {
  const el = document.querySelector('#treeCount');
  if (!el) return;
  el.innerHTML = '<svg class="ico-star" viewBox="0 0 24 24" width="14" height="14" fill="#f6c96b" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>'
    + '<span>' + numFmt.format(shownCount) + ' رسالة على الشجرة</span>';
  el.hidden = false;
}

async function loadCount() {
  try {
    const { count } = await api.getStats();
    shownCount = BASE_COUNT + count;
    renderCount();
  } catch (e) {
    console.warn('count failed', e);
  }
}

async function boot() {
  try {
    const s = await api.getSettings();
    if (s.treeName) {
      document.title = s.treeName;
      $('#treeName').textContent = s.treeName;
    }
    if (s.note) $('#treeNote').textContent = s.note;
  } catch (e) {
    console.warn('settings load failed', e);
  }
  loadCount();
  if (api.isDemo) document.body.classList.add('demo');
}

$('#form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const textEl = $('#text');
  const nameEl = $('#name');
  const hint = $('#hint');
  const btn = $('#send');
  const text = textEl.value.trim();

  if (text.length < 2) {
    hint.textContent = 'اكتب رسالة الأول 🙂';
    textEl.focus();
    return;
  }

  btn.disabled = true;
  btn.textContent = 'بتبعت…';
  hint.textContent = '';

  try {
    await api.addMessage({ text, name: nameEl.value.trim() });
    textEl.value = '';
    nameEl.value = '';
    shownCount += 1;
    renderCount();
    $('#composer').hidden = true;
    $('#done').hidden = false;
    $('#done').scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (e) {
    console.error(e);
    hint.textContent = 'مش عارف أبعت دلوقتي. جرّب تاني بعد لحظة.';
    btn.disabled = false;
    btn.textContent = 'علّق الرسالة على الشجرة';
  }
});

$('#again').addEventListener('click', () => {
  $('#done').hidden = true;
  $('#composer').hidden = false;
  const btn = $('#send');
  btn.disabled = false;
  btn.textContent = 'علّق الرسالة على الشجرة';
  $('#text').focus();
});

boot();
