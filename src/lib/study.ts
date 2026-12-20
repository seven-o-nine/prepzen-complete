import type { PrepQuestion } from '../data/starterQuestions';
export type Progress = { status: 'todo' | 'in_progress' | 'done'; time_spent_min: number; notes: string; needs_revision: boolean; review_due_date: string | null; completed_at: string | null };
export const EMPTY_PROGRESS: Progress = { status: 'todo', time_spent_min: 0, notes: '', needs_revision: false, review_due_date: null, completed_at: null };
export type Settings = { days_per_week: number; hours_per_day: number; theme: string; streak_days: number; last_active_date: string | null; remote_feed_url: string; completed_resources: string[]; preferred_track: string };
export const DEFAULT_SETTINGS: Settings = { days_per_week: 5, hours_per_day: 1.5, theme: 'sage-light', streak_days: 0, last_active_date: null, remote_feed_url: '', completed_resources: [], preferred_track: 'ALL' };
export const DEFAULT_BRAIN = { math_best: 0, memory_best: 0, sys_numbers_best: 0, mastered_cards: [] as string[], sessions_played: 0 };
export function dateKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
export function plusDays(date: Date, days: number) { const next = new Date(date); next.setDate(next.getDate() + days); return dateKey(next); }
export function updateProgress(previous: Progress, patch: Partial<Progress>, now = new Date()): Progress {
 const p = { ...previous, ...patch };
 p.time_spent_min = Math.max(0, Number(p.time_spent_min) || 0);
 if (patch.needs_revision !== undefined) p.review_due_date = patch.needs_revision ? plusDays(now, 7) : null;
 if (patch.status === 'done' && !p.completed_at) p.completed_at = dateKey(now);
 if (patch.status && patch.status !== 'done') p.completed_at = null;
 return p;
}
export function schedule(questions: PrepQuestion[], progress: Record<string, Progress>, settings: Settings, now = new Date()) {
 const today = dateKey(now), unfinished = questions.filter(q => progress[q.id]?.status !== 'done');
 const due = questions.filter(q => progress[q.id]?.needs_revision && progress[q.id]?.review_due_date && progress[q.id].review_due_date! <= today);
 const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
 const focus = due[0] || unfinished.find(q => progress[q.id]?.status === 'in_progress') || unfinished[((day % unfinished.length) + unfinished.length) % unfinished.length];
 const minutes = unfinished.reduce((n, q) => n + q.est_minutes, 0);
 const days = Math.min(7, Math.max(1, Math.round(Number(settings.days_per_week) || 5))), hours = Number(settings.hours_per_day) > 0 ? Number(settings.hours_per_day) : 1.5;
 const studyDays = Math.ceil(minutes / (hours * 60)), calendarDays = Math.ceil(studyDays * 7 / days);
 return { focus, reason: due.length ? '7-day revision due' : focus && progress[focus.id]?.status === 'in_progress' ? 'Continue where you left off' : 'Your daily focus', due: due.length, done: questions.length - unfinished.length, total: questions.length, hours: minutes / 60, eta: plusDays(now, calendarDays) };
}
export function streak(settings: Settings, now = new Date()) { const today = dateKey(now); return settings.last_active_date === today ? {} : { streak_days: settings.last_active_date === plusDays(now, -1) ? settings.streak_days + 1 : 1, last_active_date: today }; }
export function titleFromLink(link: string) { try { const url = new URL(link); if (!['http:', 'https:'].includes(url.protocol)) return ''; return decodeURIComponent(url.pathname.split('/').filter(Boolean).pop() || url.hostname).replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); } catch { return ''; } }
export function safeUrl(url: string) { try { return ['https:', 'http:'].includes(new URL(url).protocol) ? url : ''; } catch { return ''; } }
export function mergeQuestions(existing: PrepQuestion[], incoming: PrepQuestion[]) {
 const ids = new Set(existing.map(q => q.id)), keys = new Set(existing.map(q => `${q.track}:${q.title.trim().toLowerCase()}`)), added: PrepQuestion[] = [];
 for (const q of incoming) { const key = `${q.track}:${q.title.trim().toLowerCase()}`; if (ids.has(q.id) || keys.has(key)) continue; ids.add(q.id); keys.add(key); added.push(q); }
 return { questions: [...existing, ...added], added, skipped: incoming.length - added.length };
}
export function recordScore(stats: typeof DEFAULT_BRAIN, game: 'math' | 'memory' | 'sys_numbers', score: number) { const key = `${game}_best` as 'math_best' | 'memory_best' | 'sys_numbers_best'; return { ...stats, [key]: Math.max(stats[key], Math.max(0, Math.floor(score))), sessions_played: stats.sessions_played + 1 }; }
export function masterCard(cards: string[], id: string, mastered: boolean) { return mastered ? [...new Set([...cards, id])] : cards.filter(c => c !== id); }
