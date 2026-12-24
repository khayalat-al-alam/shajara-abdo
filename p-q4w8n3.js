import { API_URL } from './config.js';
import { isDemo, getSettings, demoSettings, demoSaveSettings, demoRows, demoWrite } from './api-visitor.js';

const TOKEN_KEY = 'tree_owner_code';
let token = '';
try { token = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) { token = ''; }

function saveToken(v) {
  token = v || '';
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
}

async function post(payload) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error('http-' + res.status);
  const data = await res.json();
  if (!data || data.ok !== true) throw new Error((data && data.error) || 'request-failed');
  return data;
}

export { getSettings };

export async function saveSettings({ treeName, note }) {
  const data = { treeName: String(treeName || '').slice(0, 60), note: String(note || '').slice(0, 200) };
  if (isDemo) {
    demoSaveSettings(data);
    return data;
  }
  const r = await post({ action: 'saveConfig', token, ...data });
  return { treeName: r.treeName, note: r.note };
}

export async function listMessages() {
  if (isDemo) {
    return demoRows()
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map((r) => ({ ...r, createdAt: new Date(r.createdAt) }));
  }
  const r = await post({ action: 'list', token });
  return (r.messages || []).map((m) => ({ ...m, createdAt: new Date(m.createdAt) }));
}

export async function deleteMessage(id) {
  if (isDemo) {
    demoWrite(demoRows().filter((r) => r.id !== id));
    return;
  }
  await post({ action: 'delete', token, id });
}

export async function signIn(code) {
  const value = String(code || '').trim();
  if (isDemo) {
    const saved = localStorage.getItem('tree_demo_code_v1') || 'demo-code';
    if (value !== saved) throw new Error('bad-code');
    saveToken(value);
    return;
  }
  await post({ action: 'verify', token: value });
  saveToken(value);
}

export async function signOutUser() {
  saveToken('');
}

export async function changeCode(newCode) {
  const value = String(newCode || '').trim();
  if (isDemo) {
    try { localStorage.setItem('tree_demo_code_v1', value); } catch (e) {}
    saveToken(value);
    return;
  }
  await post({ action: 'changeCode', token, newCode: value });
  saveToken(value);
}

export function onAuthState(cb) {
  cb(token ? { code: true } : null);
  return () => {};
}
