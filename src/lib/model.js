import { employeeFor } from '../data/employees.js';
export const normalize = s => String(s??'').normalize('NFKC').toLowerCase();
export const isArticle = a => !!a && typeof a.id==='string' && typeof a.title==='string' && typeof a.content==='string' && typeof a.author==='string';
export const likes = a => (Number.isSafeInteger(a.initialLikeCount)&&a.initialLikeCount>=0?a.initialLikeCount:0)+new Set(Array.isArray(a.likedBy)?a.likedBy.filter(x=>typeof x==='string'):[]).size;
export const hasLiked=(a,user)=>!!user&&Array.isArray(a.likedBy)&&a.likedBy.includes(user.name);
export const dateValue = d => {const n=Date.parse(d);return Number.isFinite(n)?n:-Infinity;};
export const displayDate = d => {const n=dateValue(d);return Number.isFinite(n)?new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(n):'不明';};
export const signature = a => JSON.stringify([a.title,a.content,a.category??null,a.createdAt,a.updatedAt??null,a.author]);
export function filterArticles(articles,query){const words=normalize(query).trim().split(/\s+/u).filter(Boolean);return articles.filter(a=>{const fields=[a.title,a.content,employeeFor(a.author).department].map(normalize);return words.every(w=>fields.some(f=>f.includes(w)));});}
export function sortArticles(articles,sort){const cmp=(a,b)=>a===b?0:a>b?1:-1;const newer=(a,b)=>cmp(dateValue(b.createdAt),dateValue(a.createdAt));return [...articles].sort((a,b)=>{let n=0;if(sort==='old')n=-newer(a,b);else if(sort==='updated')n=cmp(dateValue(b.updatedAt??b.createdAt),dateValue(a.updatedAt??a.createdAt));else if(sort==='likes')n=likes(b)-likes(a);else n=newer(a,b);return n||newer(a,b)||String(a.id).localeCompare(String(b.id));});}
export function validate(title,content){return {title:!title.trim()?'タイトルを入力してください。':title.length>100?'タイトルは100文字以内にしてください。':'',content:!content.trim()?'本文を入力してください。':content.length>20000?'本文は20,000文字以内にしてください。':''};}
export const excerpt=s=>s.replace(/```[\s\S]*?```/g,'［コード］').replace(/!\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/^[#>\-*]+\s*/gm,'').replace(/[*_`]/g,'').replace(/\s+/g,' ').trim();
