import { isArticle } from './model.js';
const base=(import.meta.env.VITE_API_URL??'').trim().replace(/\/+$/,'');
export class ApiError extends Error {constructor(message,status=0){super(message);this.status=status;}}
export async function request(path,{method='GET',body}={}){
  if(!base)throw new ApiError('API接続先が未設定です。環境変数 VITE_API_URL を確認してください。');
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),65000);
  try{const r=await fetch(`${base}${path}`,{method,headers:body===undefined?undefined:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal});if(!r.ok)throw new ApiError(r.status===404?'記事が見つかりません。':`APIエラー（${r.status}）が発生しました。`,r.status);if(method==='DELETE')return null;return await r.json();}
  catch(e){if(e instanceof ApiError)throw e;throw new ApiError(e.name==='AbortError'?'通信がタイムアウトしました。反映済みの場合もあるため一覧を確認してください。':'通信に失敗しました。接続を確認してください。');}finally{clearTimeout(timeout);}
}
const path=id=>`/articles/${encodeURIComponent(id)}`;
const checked=a=>{if(!isArticle(a))throw new ApiError('記事データの形式が不正です。');return a;};
export const api={list:async()=>{const data=await request('/articles');if(!Array.isArray(data))throw new ApiError('記事一覧の形式が不正です。');return {articles:data.filter(isArticle),invalid:data.filter(a=>!isArticle(a)).length};},get:async id=>checked(await request(path(id))),create:async data=>checked(await request('/articles',{method:'POST',body:data})),update:async(id,data)=>checked(await request(path(id),{method:'PATCH',body:data})),remove:id=>request(path(id),{method:'DELETE'})};
