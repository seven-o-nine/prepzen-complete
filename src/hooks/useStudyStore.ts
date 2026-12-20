import { useCallback, useEffect, useRef, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { withDeadline } from '../lib/deadline';
import { cachePatch, initializeUserDoc, flushUserDoc, loadUserDoc, localEnvelope, withDefaults } from '../lib/safeStorage';
import { DEFAULT_BRAIN, DEFAULT_SETTINGS, EMPTY_PROGRESS, updateProgress, streak, type Progress, type Settings } from '../lib/study';
export function useStudyStore(uid: string | null, displayName: string) {
 const [settings,setSettings] = useState(DEFAULT_SETTINGS), [brain,setBrain] = useState(DEFAULT_BRAIN), [profile,setProfile] = useState({name:displayName || '', preferred_track:'ALL'}), [progress,setProgress] = useState<Record<string,Progress>>({}), [ready,setReady] = useState(false), [saveState,setSaveState] = useState('Loading your space…');
 const timer = useRef<ReturnType<typeof setTimeout>>(), paths = useRef(new Set<string>()), alive = useRef(true);
 useEffect(() => { alive.current = true; let cancelled = false;
  const load = async () => {
   const [s,b,p] = await Promise.all([loadUserDoc(uid,'settings/main',DEFAULT_SETTINGS),loadUserDoc(uid,'brain_stats/main',DEFAULT_BRAIN),loadUserDoc(uid,'profile/main',{name:displayName || '',preferred_track:'ALL'})]);
   const all: Record<string,Progress> = {};
   if (uid) { try { const docs = await withDeadline(getDocs(collection(db,'users',uid,'progress'))); docs.forEach(d => { all[d.id] = withDefaults({...d.data(),...localEnvelope(uid,`progress/${d.id}`).pending},EMPTY_PROGRESS); }); } catch {} }
   try { const prefix = `prepzen_v3_${uid || 'guest'}_progress/`; for (let i=0;i<localStorage.length;i++) { const key = localStorage.key(i); if(key?.startsWith(prefix)) { const id=key.slice(prefix.length),e=localEnvelope(uid,`progress/${id}`); all[id]=withDefaults({...all[id], ...(!all[id] ? e.data : {}), ...e.pending},EMPTY_PROGRESS); } } } catch {}
   if(cancelled)return; setSettings(s);setBrain(b);setProfile(p);setProgress(all);setReady(true);setSaveState(uid ? 'Your space is ready' : 'Guest · saved on this device');
   await Promise.all(['settings/main','brain_stats/main','profile/main'].map(async path => { if(uid) await initializeUserDoc(uid,path,path==='settings/main'?s:path==='brain_stats/main'?b:p); if(Object.keys(localEnvelope(uid,path).pending).length) paths.current.add(path); }));
   if(cancelled)return;
   for(const id of Object.keys(all)) if(Object.keys(localEnvelope(uid,`progress/${id}`).pending).length) paths.current.add(`progress/${id}`);
   if(uid) void flush();
  };
  async function flush() { if(!uid || cancelled)return; const current=[...paths.current]; const results=await Promise.all(current.map(path=>flushUserDoc(uid,path))); if(cancelled)return; results.forEach((ok,i)=>{if(ok)paths.current.delete(current[i]);});setSaveState(results.every(Boolean)?'Saved to your account':'Saved on device · cloud sync pending'); }
  void load(); const online=()=>{try {const prefix=`prepzen_v3_${uid}_`;for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(prefix)){const path=key.slice(prefix.length);if(Object.keys(localEnvelope(uid,path).pending).length)paths.current.add(path);}}}catch{}void flush();}; window.addEventListener('online',online);
  return()=>{cancelled=true;alive.current=false;clearTimeout(timer.current);window.removeEventListener('online',online);};
 },[uid]);
 const save = useCallback((path: string, patch: Record<string,any>)=>{
  const stored=cachePatch(uid,path,patch);paths.current.add(path);setSaveState(!stored?'Device storage unavailable · keep this page open':uid?'Saving…':'Guest · saved on this device');clearTimeout(timer.current);
  if(!stored)return;
  if(uid) timer.current=setTimeout(async()=>{const current=[...paths.current],results=await Promise.all(current.map(p=>flushUserDoc(uid,p)));if(!alive.current)return;results.forEach((ok,i)=>{if(ok)paths.current.delete(current[i]);});setSaveState(results.every(Boolean)?'Saved to your account':'Saved on device · cloud sync pending');},650);
 },[uid]);
 const patchSettings=(patch: Partial<Settings>)=>{setSettings(s=>({...s,...patch}));save('settings/main',patch);};
 const patchProfile=(patch: Partial<typeof profile>)=>{setProfile(s=>({...s,...patch}));save('profile/main',patch);};
 const patchBrain=(next: typeof brain)=>{setBrain(next);save('brain_stats/main',next);};
 const patchProgress=(id: string,patch:Partial<Progress>)=>{const next=updateProgress(progress[id]||EMPTY_PROGRESS,patch);setProgress(p=>({...p,[id]:next}));save(`progress/${id}`,next);if(patch.status==='done')patchSettings(streak(settings));};
 return {settings,brain,profile,progress,ready,saveState,patchSettings,patchBrain,patchProfile,patchProgress};
}
