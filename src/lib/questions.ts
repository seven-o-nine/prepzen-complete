import type { PrepQuestion } from '../data/starterQuestions';
import { safeUrl, titleFromLink } from './study';
export const TRACKS = ['DSA', 'LLD', 'HLD', 'SD_TRICKS', 'BEHAVIORAL', 'FUN_GAMING', 'DATA_ENG', 'DE_HLD'] as const;
export const cueCard = (title: string, track: string) => ({ open: `Before solving ${title}, I’ll clarify requirements, scale, constraints and success criteria.`, tradeoff: track === 'DSA' ? 'I’ll compare brute force with a better pattern, balancing runtime and extra memory.' : 'I’ll compare the simplest reliable approach with a faster or more scalable alternative, then justify the trade-off.', bottleneck: track === 'DSA' ? 'I’ll check worst-case inputs, overflow, empty values and the dominant operation.' : 'At 10× scale I’ll look for hot partitions, memory pressure, queue lag and external dependencies.', close: 'I’ll summarize the choice, validate edge cases and explain how I would test and monitor it.' });
export function prompts(title: string, track: string, topic: string) {
 const context = ['DATA_ENG', 'DE_HLD'].includes(track) ? 'Senior Data Engineer with 6 years of experience in Java, Spark, Kafka, Airflow, SQL and NoSQL' : 'Senior Java & Backend Engineer';
 return { conversation: `Act as a Staff Engineer interviewing a ${context} on “${title}” (${track}; ${topic}). Give the prompt and constraints only. Ask one question at a time. Wait for my clarifying questions and approach before hints or solutions. Probe production trade-offs and follow-ups.`, walkthrough_and_solution: `For “${title}” (${track}; ${topic}), show how a strong senior interview conversation should go: clarification, baseline, trade-offs, optimal approach, edge cases and follow-ups. Then give the complete solution or architecture; use Java for coding, SQL where appropriate, and explain complexity, failure modes and monitoring.`, interviewer_questions: `For “${title}”, give 4 focused upfront clarifying questions and 2 thoughtful end-of-round questions about the team’s engineering practices and production trade-offs.` };
}
export function normalizeQuestion(value: unknown): PrepQuestion | null {
 if (!value || typeof value !== 'object') return null; const v = value as Record<string, any>;
 const title = typeof v.title === 'string' ? v.title.trim() : ''; const track = String(v.track || 'DSA').toUpperCase();
 if (!title || title.length > 300 || !TRACKS.includes(track as any)) return null;
 const id = typeof v.id === 'string' && /^[a-zA-Z0-9_-]{1,160}$/.test(v.id) ? v.id : `${track.toLowerCase()}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 100)}`;
 const basePrompts = prompts(title, track, String(v.topic || 'General')), baseCue = cueCard(title, track);
 for (const key of Object.keys(basePrompts) as (keyof typeof basePrompts)[]) if (typeof v.prompts?.[key] === 'string' && v.prompts[key]) basePrompts[key] = v.prompts[key];
 for (const key of Object.keys(baseCue) as (keyof typeof baseCue)[]) if (typeof v.cue_card?.[key] === 'string' && v.cue_card[key]) baseCue[key] = v.cue_card[key];
 return { id, title, track: track as PrepQuestion['track'], difficulty: ['Easy', 'Medium', 'Hard'].includes(v.difficulty) ? v.difficulty : 'Medium', topic: String(v.topic || 'General').slice(0, 200), source_sheet: String(v.source_sheet || 'Custom').slice(0, 100), est_minutes: Math.min(480, Math.max(5, Number(v.est_minutes) || 30)), external_url: typeof v.external_url === 'string' ? safeUrl(v.external_url) : '', prompts: basePrompts, cue_card: baseCue };
}
export function questionFromForm(title: string, link: string, track: string, difficulty: string, topic: string, minutes: number) {
 if (link && !safeUrl(link)) throw new Error('Use a valid http or https link.');
 const resolved = title.trim() || titleFromLink(link); if (!resolved) throw new Error('Add a title or a valid link.');
 const q = normalizeQuestion({ id: `custom-${crypto.randomUUID()}`, title: resolved, external_url: link, track, difficulty, topic, est_minutes: minutes });
 if (!q) throw new Error('Please check the question details.'); return q;
}
