export const draftKey=(user,id)=>`nexus:v1:${user}:`+(id?`edit:${id}`:'create');
export function readDraft(key){try{const raw=localStorage.getItem(key);if(!raw)return {draft:null,error:''};const d=JSON.parse(raw);if(!d||typeof d.title!=='string'||typeof d.content!=='string'||typeof d.savedAt!=='string')return {draft:null,error:'下書きデータの形式が不正です。'};return {draft:d,error:''};}catch{return {draft:null,error:'下書きを読み込めません。ブラウザの保存設定を確認してください。'};}}
export function writeDraft(key,d){try{localStorage.setItem(key,JSON.stringify(d));return '';}catch{return '下書きを保存できません。保存領域やブラウザの設定を確認してください。';}}
export function clearDraft(key){try{localStorage.removeItem(key);return '';}catch{return '下書きを削除できません。ブラウザの保存設定を確認してください。';}}
