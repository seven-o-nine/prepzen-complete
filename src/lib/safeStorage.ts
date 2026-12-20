import { doc, getDoc, setDoc, runTransaction } from 'firebase/firestore';
import { auth, db } from './firebase';
import { withDeadline } from './deadline';
export function safeLocalGet<T>(key: string, fallback: T): T { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } }
export function safeLocalSet(key: string, value: unknown): boolean { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
export function scopeKey(uid: string | null, path: string) { return `prepzen_v3_${uid || 'guest'}_${path}`; }
export function withDefaults<T extends Record<string, any>>(value: unknown, defaults: T): T {
 if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...defaults };
 const v = value as Record<string, any>, result = { ...defaults };
 for (const k of Object.keys(defaults)) {
  const base = defaults[k], item = v[k];
  if (Array.isArray(base)) { if (Array.isArray(item)) (result as any)[k] = item.filter(x => typeof x === 'string'); }
  else if (base === null) { if (item === null || typeof item === 'string') (result as any)[k] = item; }
  else if (typeof item === typeof base && (typeof item !== 'number' || Number.isFinite(item))) (result as any)[k] = item;
 }
 if ('status' in result && !['todo','in_progress','done'].includes(result.status)) (result as any).status = defaults.status;
 if ('theme' in result && !['sage-light','sage-dark'].includes(result.theme)) (result as any).theme = defaults.theme;
 for (const key of ['time_spent_min','streak_days','math_best','memory_best','sys_numbers_best','sessions_played']) if (key in result && result[key] < 0) (result as any)[key] = defaults[key];
 if ('days_per_week' in result) (result as any).days_per_week = Math.min(7,Math.max(1,Math.round(result.days_per_week)));
 if ('hours_per_day' in result && (result.hours_per_day <= 0 || result.hours_per_day > 24)) (result as any).hours_per_day = defaults.hours_per_day;
 return result;
}
export type Envelope = { data: Record<string, any>; pending: Record<string, any> };
export function localEnvelope(uid: string | null, path: string): Envelope { const v = safeLocalGet<any>(scopeKey(uid,path), {}); return { data: v?.data && typeof v.data === 'object' ? v.data : {}, pending: v?.pending && typeof v.pending === 'object' ? v.pending : {} }; }
export function cachePatch(uid: string | null, path: string, patch: Record<string, any>) { const e = localEnvelope(uid,path); return safeLocalSet(scopeKey(uid,path), { data: { ...e.data, ...patch }, pending: uid ? { ...e.pending, ...patch } : {} }); }
export async function loadUserDoc<T extends Record<string, any>>(uid: string | null, path: string, defaults: T): Promise<T> {
 const local = localEnvelope(uid,path);
 if (!uid) return withDefaults(local.data,defaults);
 try {
  const snap = await withDeadline(getDoc(doc(db,'users',uid,...path.split('/'))));
  const current = localEnvelope(uid,path); const data = withDefaults({ ...(snap.exists() ? snap.data() : local.data), ...current.pending },defaults);
  if (auth.currentUser?.uid === uid) safeLocalSet(scopeKey(uid,path), { data, pending: current.pending });
  return data;
 } catch { return withDefaults(localEnvelope(uid,path).data,defaults); }
}
export async function flushUserDoc(uid: string, path: string) {
 if (auth.currentUser?.uid !== uid) return false;
 const sent = localEnvelope(uid,path).pending; if (!Object.keys(sent).length) return true;
 try {
  await withDeadline(setDoc(doc(db,'users',uid,...path.split('/')),sent,{merge:true}));
  const current = localEnvelope(uid,path), pending = { ...current.pending };
  for (const key of Object.keys(sent)) if (JSON.stringify(pending[key]) === JSON.stringify(sent[key])) delete pending[key];
  safeLocalSet(scopeKey(uid,path), { data: current.data, pending }); return !Object.keys(pending).length;
 } catch { return false; }
}

export async function initializeUserDoc(uid: string, path: string, defaults: Record<string, any>) {
 if (auth.currentUser?.uid !== uid) return;
 try { await withDeadline(runTransaction(db, async tx => { const ref = doc(db,'users',uid,...path.split('/')); if (!(await tx.get(ref)).exists()) tx.set(ref, defaults); })); } catch {}
}
