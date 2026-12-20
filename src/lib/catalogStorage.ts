import { collection, doc, getDocs, runTransaction } from 'firebase/firestore';
import { auth, db } from './firebase';
import { withDeadline } from './deadline';
import { CATALOG } from '../data/catalog';
import { normalizeQuestion } from './questions';
import { mergeQuestions } from './study';
import { safeLocalGet, safeLocalSet, scopeKey } from './safeStorage';
import type { PrepQuestion } from '../data/starterQuestions';
function stored(uid:string|null,path:string) { const v=safeLocalGet<unknown>(scopeKey(uid,path),[]); return Array.isArray(v) ? v.map(normalizeQuestion).filter(Boolean) as PrepQuestion[] : []; }
export function localCatalog(uid:string|null){return mergeQuestions(CATALOG,stored(uid,'catalog')).questions;}
export async function loadCatalog(uid:string|null){if(!uid)return localCatalog(uid);try{const remote=await withDeadline(getDocs(collection(db,'questions')));return mergeQuestions(localCatalog(uid),remote.docs.map(d=>normalizeQuestion({...d.data(),id:d.id})).filter(Boolean) as PrepQuestion[]).questions;}catch{return localCatalog(uid);}}
export async function persistCatalog(uid:string|null,questions:PrepQuestion[],added:PrepQuestion[]) {
 const localOK=safeLocalSet(scopeKey(uid,'catalog'),questions); if(!uid)return localOK?'Questions saved on this device':'Device storage unavailable; keep this page open';
 const queued=mergeQuestions(stored(uid,'catalog_pending'),added).questions;safeLocalSet(scopeKey(uid,'catalog_pending'),queued);
 const remaining:PrepQuestion[]=[];
 for(const q of queued){if(auth.currentUser?.uid!==uid){remaining.push(q);continue;}try{await withDeadline(runTransaction(db,async tx=>{const ref=doc(db,'questions',q.id),snap=await tx.get(ref);if(!snap.exists())tx.set(ref,q);}));}catch{remaining.push(q);}}
 safeLocalSet(scopeKey(uid,'catalog_pending'),remaining);return remaining.length?'Saved on device · catalog cloud sync pending':'Catalog saved';
}
