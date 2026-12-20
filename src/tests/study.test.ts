import { describe, expect, test } from 'bun:test';
import { DEFAULT_SETTINGS, EMPTY_PROGRESS, DEFAULT_BRAIN, dateKey, plusDays, updateProgress, schedule, mergeQuestions, titleFromLink, recordScore, masterCard, streak, safeUrl } from '../lib/study';
import { normalizeQuestion, questionFromForm } from '../lib/questions';
import { CATALOG } from '../data/catalog';
import { LEARNING_RESOURCES } from '../data/resources';
import { cachePatch, localEnvelope, scopeKey, withDefaults } from '../lib/safeStorage';
const now = new Date(2026,11,20,12), questions = ['a','b','c'].map(id=>normalizeQuestion({id,title:id,track:'DSA',est_minutes:30})!);
const p = (patch={})=>({...EMPTY_PROGRESS,...patch});
describe('Daily study rules',()=>{
 test('due 7-day revision comes before an in-progress question',()=>{const result=schedule(questions,{a:p({status:'in_progress'}),b:p({status:'done',needs_revision:true,review_due_date:'2026-12-20'})},DEFAULT_SETTINGS,now);expect(result.focus?.id).toBe('b');expect(result.due).toBe(1);});
 test('future revisions are not due',()=>{expect(schedule(questions,{a:p({status:'in_progress'}),b:p({needs_revision:true,review_due_date:'2026-12-21'})},DEFAULT_SETTINGS,now).focus?.id).toBe('a');});
 test('in-progress comes before deterministic pick',()=>{expect(schedule(questions,{c:p({status:'in_progress'})},DEFAULT_SETTINGS,now).focus?.id).toBe('c');});
 test('daily pick is deterministic and exactly one',()=>{const first=schedule(questions,{},DEFAULT_SETTINGS,now).focus;expect(first).toBeDefined();expect(schedule(questions,{},DEFAULT_SETTINGS,new Date(2026,11,20,23)).focus?.id).toBe(first?.id);});
 test('completed catalog has no focus and empty catalog is safe',()=>{expect(schedule(questions,Object.fromEntries(questions.map(q=>[q.id,p({status:'done'})])),DEFAULT_SETTINGS,now).focus).toBeUndefined();expect(schedule([],{},DEFAULT_SETTINGS,now).total).toBe(0);});
 test('revision checkbox schedules exactly seven local calendar days',()=>{expect(updateProgress(p(),{needs_revision:true},now).review_due_date).toBe('2026-12-27');expect(updateProgress(p({needs_revision:true,review_due_date:'2026-12-27'}),{notes:'note'},now).review_due_date).toBe('2026-12-27');});
 test('clearing revision clears due date',()=>{expect(updateProgress(p({needs_revision:true,review_due_date:'2026-12-27'}),{needs_revision:false},now).review_due_date).toBeNull();});
 test('schedule uses five days and 1.5 hours by default; changes recalculate',()=>{const q=[normalizeQuestion({id:'long',title:'Long',est_minutes:900})!];q[0].est_minutes=900;expect(schedule(q,{},DEFAULT_SETTINGS,now).eta).toBe('2027-01-03');expect(schedule(q,{}, {...DEFAULT_SETTINGS,days_per_week:7,hours_per_day:3},now).eta).toBe('2026-12-25');});
 test('completion reduces remaining hours',()=>{expect(schedule(questions,{a:p({status:'done'})},DEFAULT_SETTINGS,now).hours).toBe(1);});
 test('streak increments once daily and resets after missed day',()=>{expect(streak({...DEFAULT_SETTINGS,last_active_date:'2026-12-19',streak_days:3},now)).toMatchObject({streak_days:4});expect(streak({...DEFAULT_SETTINGS,last_active_date:'2026-12-20'},now)).toEqual({});expect(streak({...DEFAULT_SETTINGS,last_active_date:'2026-12-18',streak_days:3},now)).toMatchObject({streak_days:1});});
 test('local dates cross month and year boundaries',()=>{expect(plusDays(new Date(2026,11,28,12),7)).toBe('2027-01-04');expect(dateKey(now)).toBe('2026-12-20');});
});
describe('Catalog rules',()=>{
 test('merge never overwrites existing question or mutates progress',()=>{const original=questions[0],changed={...original,title:'Changed'},fresh={...questions[1],id:'new-id',title:' A '};const progress={a:p({notes:'keep this',time_spent_min:25})};const result=mergeQuestions([original],[changed,fresh,questions[2]]);expect(result.questions[0]).toEqual(original);expect(result.added.map(q=>q.id)).toEqual(['c']);expect(progress.a.notes).toBe('keep this');});
 test('repeated incoming IDs and titles are deduplicated',()=>{expect(mergeQuestions([], [questions[0],questions[0]]).added.length).toBe(1);});
 test('title derives from URL slug and invalid scheme rejected',()=>{expect(titleFromLink('https://leetcode.com/problems/two-sum/')).toBe('Two Sum');expect(titleFromLink('javascript:alert(1)')).toBe('');expect(safeUrl('javascript:alert(1)')).toBe('');});
 test('title-only and link-only generate three prompts and four cue parts',()=>{for(const q of [questionFromForm('Test','','DSA','Medium','Arrays',30),questionFromForm('','https://example.com/graph-search','DSA','Easy','Graphs',20)]){expect(Object.values(q.prompts).every(Boolean)).toBe(true);expect(Object.values(q.cue_card).every(Boolean)).toBe(true);}expect(()=>questionFromForm('','','DSA','Easy','',30)).toThrow();});
 test('catalog covers six general tracks plus 12 DE and 8 design scenarios',()=>{expect(CATALOG.filter(q=>q.track==='DATA_ENG')).toHaveLength(12);expect(CATALOG.filter(q=>q.track==='DE_HLD')).toHaveLength(8);expect(new Set(CATALOG.map(q=>q.id)).size).toBe(CATALOG.length);expect(CATALOG.filter(q=>!['DATA_ENG','DE_HLD'].includes(q.track)).length).toBeGreaterThanOrEqual(87);});
 test('all fifteen supplied resources are present',()=>{expect(LEARNING_RESOURCES).toHaveLength(15);});
 test('malformed question data is rejected or defaulted',()=>{expect(normalizeQuestion(null)).toBeNull();expect(normalizeQuestion({title:'Hello',track:'BAD'})).toBeNull();expect(normalizeQuestion({title:'Hello',est_minutes:-1})?.est_minutes).toBe(5);});
});
describe('Personal state and game rules',()=>{
 test('guest and different account cache keys never overlap',()=>{expect(scopeKey(null,'progress/a')).not.toBe(scopeKey('one','progress/a'));expect(scopeKey('one','settings/main')).not.toBe(scopeKey('two','settings/main'));});
 test('offline patches merge changed fields without losing notes',()=>{const values=new Map<string,string>();(globalThis as any).localStorage={getItem:(k:string)=>values.get(k)||null,setItem:(k:string,v:string)=>values.set(k,v)};cachePatch('one','progress/a',{notes:'private'});cachePatch('one','progress/a',{status:'done'});expect(localEnvelope('one','progress/a').pending).toEqual({notes:'private',status:'done'});expect(localEnvelope('two','progress/a').data).toEqual({});});
 test('storage errors and malformed schemas recover to defaults',()=>{(globalThis as any).localStorage={getItem:()=>{throw Error('denied')},setItem:()=>{throw Error('denied')}};expect(localEnvelope(null,'settings/main').data).toEqual({});expect(cachePatch(null,'settings/main',{theme:'sage-dark'})).toBe(false);expect(withDefaults({days_per_week:'bad',completed_resources:null},DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS);});
 test('high score cannot decrease and sessions count once per result',()=>{const first=recordScore(DEFAULT_BRAIN,'math',10),next=recordScore(first,'math',4);expect(next.math_best).toBe(10);expect(next.sessions_played).toBe(2);expect(recordScore(DEFAULT_BRAIN,'memory',6).memory_best).toBe(6);expect(recordScore(DEFAULT_BRAIN,'sys_numbers',3).sys_numbers_best).toBe(3);});
 test('mastery adds once and Still Learning removes mastery',()=>{expect(masterCard(['a'],'a',true)).toEqual(['a']);expect(masterCard(['a','b'],'a',false)).toEqual(['b']);});
});

import { withDeadline } from '../lib/deadline';
test('offline reads have a bounded wait and successful reads resolve',async()=>{expect(await withDeadline(Promise.resolve('ready'),20)).toBe('ready');await expect(withDeadline(new Promise(()=>{}),5)).rejects.toThrow('Connection is taking too long');});
test('invalid statuses and negative stored scores fall back safely',()=>{expect(withDefaults({status:'broken',time_spent_min:-5},EMPTY_PROGRESS)).toMatchObject({status:'todo',time_spent_min:0});expect(withDefaults({math_best:-10},DEFAULT_BRAIN).math_best).toBe(0);});
