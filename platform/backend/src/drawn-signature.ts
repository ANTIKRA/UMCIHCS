import { z } from 'zod';
const point=z.tuple([z.number().finite().min(0).max(1),z.number().finite().min(0).max(1)]);
const stroke=z.array(point).min(2).max(1000);
const signature=z.array(stroke).min(1).max(100).refine(strokes=>strokes.reduce((n,s)=>n+s.length,0)<=5000).refine(strokes=>strokes.some(s=>s.some((p,i)=>i>0&&Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1])>=0.002)));
export type DrawnSignature=z.infer<typeof signature>;
export function parseDrawnSignature(raw:unknown):DrawnSignature|null{if(typeof raw!=='string'||raw.length>200000)return null;try{const result=signature.safeParse(JSON.parse(raw));return result.success?result.data:null}catch{return null}}
