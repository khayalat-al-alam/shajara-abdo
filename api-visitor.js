import { API_URL, DEFAULTS } from './config.js';

export const isDemo = !API_URL || !/^https:\/\//.test(API_URL);

async function getJson(params) {
  const url = API_URL + (API_URL.indexOf('?') === -1 ? '?' : '&') + params + '&t=' + Date.now();
  const res = await fetch(url, { redirect: 'follow' });
  const data = await res.json();
  if (!data || data.ok !== true) throw new Error('request-failed');
  return data;
}

async function postJson(payload) {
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

/* ---------- demo store (localStorage) ---------- */

const LS_MSGS = 'tree_demo_messages_v1';
const LS_SETTINGS = 'tree_demo_settings_v1';

function seed() {
  const now = Date.now();
  const rows = [
    { id: 'd1', text: 'كل سنة وانت طيب، وعقبال ما نشوف شجرتك مليانة رسايل كل سنة.', name: 'سارة', createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString() },
    { id: 'd2', text: 'انت أحسن واحد في الدنيا، وشكراً إنك دايماً موجود.', name: '', createdAt: new Date(now - 1000 * 60 * 60 * 27).toISOString() },
    { id: 'd3', text: 'يا رب السنة الجاية تكون أحلى من اللي فاتت، وتنجح في كل حاجة بتحبها.', name: 'محمد', createdAt: new Date(now - 1000 * 60 * 60 * 52).toISOString() },
  ];
  try { localStorage.setItem(LS_MSGS, JSON.stringify(rows)); } catch (e) {}
  return rows;
}

export function demoRows() {
  try {
    const raw = localStorage.getItem(LS_MSGS);
    if (!raw) return seed();
    const rows = JSON.parse(raw);
    return Array.isArray(rows) ? rows : seed();
  } catch (e) {
    return seed();
  }
}

export function demoWrite(rows) {
  try { localStorage.setItem(LS_MSGS, JSON.stringify(rows)); } catch (e) {}
}

export function demoSettings() {
  try {
    const raw = localStorage.getItem(LS_SETTINGS);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

export function demoSaveSettings(data) {
  try { localStorage.setItem(LS_SETTINGS, JSON.stringify(data)); } catch (e) {}
}

/* ---------- public API ---------- */

export async function getSettings() {
  if (isDemo) return demoSettings();
  const data = await getJson('action=config');
  return { treeName: data.treeName || DEFAULTS.treeName, note: data.note || DEFAULTS.note };
}

export async function getStats() {
  if (isDemo) return { count: demoRows().length };
  const data = await getJson('action=stats');
  return { count: Number(data.count) || 0 };
}

export async function addMessage({ text, name }) {
  const payload = { action: 'add', text: String(text).slice(0, 800) };
  const cleanName = String(name || '').trim().slice(0, 60);
  if (cleanName) payload.name = cleanName;

  if (isDemo) {
    const rows = demoRows();
    rows.push({ id: 'd' + Date.now(), text: payload.text, name: cleanName, createdAt: new Date().toISOString() });
    demoWrite(rows);
    return;
  }
  await postJson(payload);
}
