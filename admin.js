import * as api from './p-q4w8n3.js';

const $ = (s) => document.querySelector(s);

const fmt = new Intl.DateTimeFormat('ar-EG', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Africa/Cairo',
});

const numFmt = new Intl.NumberFormat('ar-EG');

let messages = [];

function renderList() {
  const list = $('#list');
  list.innerHTML = '';
  $('#count').textContent = numFmt.format(messages.length);
  $('#empty').hidden = messages.length > 0;

  for (const m of messages) {
    const li = document.createElement('li');
    li.className = 'msg';

    const head = document.createElement('div');
    head.className = 'msg-head';

    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = m.name && m.name.trim() ? m.name : 'مجهول';

    const when = document.createElement('time');
    when.className = 'when';
    when.dateTime = m.createdAt instanceof Date ? m.createdAt.toISOString() : '';
    when.textContent = m.createdAt instanceof Date && !isNaN(m.createdAt) ? fmt.format(m.createdAt) : '';

    head.append(who, when);

    const body = document.createElement('p');
    body.className = 'msg-body';
    body.textContent = m.text;

    const actions = document.createElement('div');
    actions.className = 'msg-actions';
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'link-btn';
    del.textContent = 'حذف';
    del.addEventListener('click', async () => {
      if (!confirm('تحذف الرسالة دي؟')) return;
      del.disabled = true;
      try {
        await api.deleteMessage(m.id);
        messages = messages.filter((x) => x.id !== m.id);
        renderList();
      } catch (e) {
        console.error(e);
        del.disabled = false;
        $('#listHint').textContent = 'الحذف مامشيش، جرّب تاني.';
      }
    });
    actions.append(del);

    li.append(head, body, actions);
    list.append(li);
  }
}

async function loadMessages() {
  const hint = $('#listHint');
  hint.textContent = '';
  try {
    messages = await api.listMessages();
    renderList();
  } catch (e) {
    console.error(e);
    hint.textContent = 'مش عارف أجيب الرسايل. اتأكد من النت وجرّب تحديث.';
  }
}

async function loadSettings() {
  try {
    const s = await api.getSettings();
    $('#treeName').value = s.treeName || '';
    $('#treeNote').value = s.note || '';
    if (s.treeName) {
      $('#title').textContent = s.treeName;
      document.title = 'لوحة ' + s.treeName;
    }
  } catch (e) {
    console.warn(e);
  }
}

function showPanel() {
  $('#login').hidden = true;
  $('#panel').hidden = false;
  const base = location.href.split('?')[0].split('#')[0].replace(/[^/]*$/, '');
  $('#shareLink').value = base;
  loadMessages();
  loadSettings();
}

function showLogin() {
  $('#panel').hidden = true;
  $('#login').hidden = false;
}

$('#loginForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const hint = $('#loginHint');
  const btn = ev.submitter || $('#loginForm button');
  hint.textContent = '';
  btn.disabled = true;
  try {
    await api.signIn($('#code').value.trim());
    $('#code').value = '';
    showPanel();
  } catch (e) {
    console.error(e);
    hint.textContent = 'الكود غلط. جرّب تاني.';
  } finally {
    btn.disabled = false;
  }
});

$('#refresh').addEventListener('click', () => {
  $('#listHint').textContent = 'بيحدّث…';
  loadMessages().then(() => { $('#listHint').textContent = ''; });
});

$('#logout').addEventListener('click', async () => {
  await api.signOutUser();
  showLogin();
});

$('#settingsForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const hint = $('#setHint');
  hint.textContent = '';
  hint.classList.remove('ok');
  try {
    const saved = await api.saveSettings({ treeName: $('#treeName').value.trim(), note: $('#treeNote').value.trim() });
    $('#title').textContent = saved.treeName || 'شجرة الرسائل';
    hint.textContent = 'اتحفظ ✓';
    hint.classList.add('ok');
  } catch (e) {
    console.error(e);
    hint.textContent = 'الحفظ مامشيش، جرّب تاني.';
  }
});

$('#codeForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const hint = $('#codeHint');
  hint.textContent = '';
  hint.classList.remove('ok');
  const a = $('#newCode').value.trim();
  const b = $('#newCode2').value.trim();
  if (a.length < 6) {
    hint.textContent = 'الكود لازم ٦ حروف أو أرقام على الأقل.';
    return;
  }
  if (a !== b) {
    hint.textContent = 'الكودين مش زي بعض.';
    return;
  }
  try {
    await api.changeCode(a);
    $('#newCode').value = '';
    $('#newCode2').value = '';
    hint.textContent = 'اتغير ✓ احفظه في مكان آمن.';
    hint.classList.add('ok');
  } catch (e) {
    console.error(e);
    hint.textContent = 'التغيير مامشيش، جرّب تاني.';
  }
});

$('#copy').addEventListener('click', async () => {
  const input = $('#shareLink');
  const hint = $('#copyHint');
  try {
    await navigator.clipboard.writeText(input.value);
    hint.textContent = 'اتنسخ ✓';
  } catch (e) {
    input.select();
    hint.textContent = 'اختار اللينك وانسخه.';
  }
});

api.onAuthState((user) => {
  if (user) showPanel();
  else showLogin();
});

if (api.isDemo) document.body.classList.add('demo');
