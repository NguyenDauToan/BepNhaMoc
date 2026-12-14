import type {Dish,StoreBranch,ActiveOrder,PastOrder,ChatMessage} from '../types';
import {DISHES,STORES} from '../data/bepNhaMocData';
const base=(import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/,'');
let token:string|null=null;
export const setToken=(v:string|null)=>{token=v;};
export type User={id:string;name:string;email:string;role:string};
type Order={_id:string;code:string;status:string;storeId:string;address:{fullAddress:string};items:{dishId:string;name:string;quantity:number}[];total:number;paymentMethod:'COD'|'BANK';createdAt:string};
type Message={_id:string;senderRole:string;text:string;createdAt:string};
async function request<T>(path:string,body?:unknown):Promise<T>{const r=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:`Bearer ${token}`}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000)});const data=await r.json();if(!r.ok)throw new Error(data.error||`HTTP ${r.status}`);return data;}
export const api={
 async products(){const all:Dish[]=[];for(let skip=0;skip<=1000;skip+=40){const r=await request<{items:(Partial<Dish>&{_id:string})[];hasMore:boolean}>(`/v1/products?limit=40&skip=${skip}`);for(const x of r.items){const old=DISHES.find(d=>d.id===x._id);all.push({...old,rating:0,prepMinutes:0,branchStatusNote:'',availableAt:STORES.map(s=>s.id),extras:[],...x,id:x._id} as Dish);}if(!r.hasMore)break;}return all;},
 async stores(){const r=await request<(Partial<StoreBranch>&{_id:StoreBranch['id']})[]>('/v1/stores');return r.map(x=>({...STORES.find(s=>s.id===x._id),...x,id:x._id} as StoreBranch));},
 login:(email:string,password:string)=>request<{user:User;accessToken:string}>('/v1/auth/login',{email,password}),
 register:(name:string,email:string,password:string)=>request<{user:User;accessToken:string}>('/v1/auth/register',{name,email,password}),
 checkout:(body:unknown)=>request<{order:Order;reused:boolean}>('/v1/orders',body),
 orders:async()=> (await request<{items:Order[]}>('/v1/orders/me')).items,
 messages:async()=> (await request<{items:Message[]}>('/v1/messages')).items,
 send:async(text:string)=>(await request<{message:Message}>('/v1/messages',{text})).message,
};
const summary=(o:Order)=>o.items.map(i=>`${i.quantity}x ${i.name}`).join(' • ');
export function toOrder(o:Order):ActiveOrder{return {id:o.code,stage:({placed:0,preparing:1,delivering:2,completed:3} as Record<string,0|1|2|3>)[o.status]??0,etaMinutes:0,distanceMeters:0,etaClock:'Chưa xác định',storeId:o.storeId as StoreBranch['id'],storeShortName:STORES.find(s=>s.id===o.storeId)?.shortName??o.storeId,deliveryShortAddress:o.address.fullAddress,itemsSummary:summary(o),total:o.total,paymentMethod:o.paymentMethod,driver:{name:'Chưa có thông tin',rating:0,plate:'—',phone:'',avatar:''}};}
export function toPast(o:Order):PastOrder{return {id:o.code,date:new Date(o.createdAt).toLocaleDateString('vi-VN'),storeShortName:o.storeId,itemsSummary:summary(o),total:o.total,dishIds:o.items.flatMap(i=>Array(i.quantity).fill(i.dishId))};}
export function toChat(m:Message):ChatMessage{return {id:m._id,sender:m.senderRole==='customer'?'user':'agent',text:m.text,time:new Date(m.createdAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})};}
