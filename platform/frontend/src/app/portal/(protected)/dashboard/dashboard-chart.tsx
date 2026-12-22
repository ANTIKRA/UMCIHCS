"use client";
import { useId, useState } from "react";
import styles from "./dashboard.module.css";
type Month = {key:string;label:string;received:number;approved:number;income:number;expense:number};
const compact = (n:number) => new Intl.NumberFormat('en-UG',{notation:'compact',maximumFractionDigits:1}).format(n);
export function DashboardChart({mode,series,showApproved=true}:{mode:'applications'|'finance';series:Month[];showApproved?:boolean}) {
 const id=useId();
 const [active,setActive]=useState(series.length-1);
 const [view,setView]=useState<'all'|'first'|'second'>('all');
 const financial=mode==='finance';
 const lines=financial?[{key:'income' as const,label:'Income',color:'#2563eb'},{key:'expense' as const,label:'Expenditure',color:'#8495b5'}]:[{key:'received' as const,label:'Applications received',color:'#c82f62'},...(showApproved?[{key:'approved' as const,label:'Members admitted',color:'#3975d4'}]:[])];
 const visible=lines.filter((_,i)=>view==='all'||(view==='first'&&i===0)||(view==='second'&&i===1));
 const values=series.flatMap(m=>visible.map(l=>m[l.key]));
 const low=Math.min(0,...values),high=Math.max(0,...values),raw=(high-low)/4||1,power=10**Math.floor(Math.log10(raw)),step=Math.max(1,financial?([1,2,2.5,5,10].find(v=>v>=raw/power)??10)*power:Math.ceil(raw)),min=Math.floor(low/step)*step,max=Math.max(min+step,Math.ceil(high/step)*step);
 const left=58,right=620,top=12,bottom=142,slot=(right-left)/series.length,x=(i:number)=>left+slot*(i+.5),y=(v:number)=>bottom-(v-min)/(max-min)*(bottom-top);
 const ticks=Array.from({length:Math.round((max-min)/step)+1},(_,i)=>min+i*step);
 const selected=series[Math.min(active,series.length-1)];
 const format=(n:number)=>(financial?'UGX ':'')+Math.round(n).toLocaleString('en-UG');
 return <div className={styles.chart}>
 <div className={styles.chartToolbar}><div className={styles.legend}>{visible.map(l=><span key={l.key}><i style={{background:l.color}}/>{l.label}</span>)}</div>{lines.length>1&&<div className={styles.switcher} aria-label="Chart series">{([{value:'all',label:'Both'},{value:'first',label:financial?'Income':'Received'},{value:'second',label:financial?'Expenses':'Admitted'}] as const).map(v=><button key={v.value} type="button" aria-pressed={view===v.value} onClick={()=>setView(v.value)}>{v.label}</button>)}</div>}</div>
 <div className={styles.chartReadout} aria-live="polite"><b>{selected?.label}</b>{selected&&visible.map(l=><span key={l.key}>{l.label}: <strong>{format(selected[l.key])}</strong></span>)}</div>
 <svg viewBox="0 0 640 154" role="img" aria-label={`${financial?'Income and expenditure':'Applications and admissions'} by month. Exact values in the data table below.`} className={styles.plot}>
 <defs><linearGradient id={`${id}-area`} x1="0" y1="0" x2="0%" y2="100%"><stop offset="0%" stopColor="#2563eb" stopOpacity=".19"/><stop offset="100%" stopColor="#2563eb" stopOpacity=".015"/></linearGradient></defs>
 {ticks.map(v=><g key={v}><line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke="#dce5f1" strokeDasharray={v===0?'0':'3 5'}/><text x={left-9} y={y(v)+4} textAnchor="end">{compact(v)}</text></g>)}
 {series.map((m,i)=><g key={m.key}><rect x={x(i)-slot/2+3} y={top} width={slot-6} height={bottom-top} rx="7" fill={i===active?(financial?'#2563eb0c':'#c82f6209'):'transparent'}/></g>)}
 {financial?visible.map(l=>{const points=series.map((m,i)=>`${x(i)},${y(m[l.key])}`).join(' ');return <g key={l.key}>{l.key==='income'&&<polygon points={`${x(0)},${y(0)} ${points} ${x(series.length-1)},${y(0)}`} fill={`url(#${id}-area)`}/>}<polyline points={points} fill="none" stroke={l.color} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={l.key==='expense'?'5 4':undefined}/>{series.map((m,i)=><circle key={m.key} cx={x(i)} cy={y(m[l.key])} r={i===active?5:3} fill="#fafafa" stroke={l.color} strokeWidth="2"><title>{m.label}: {format(m[l.key])}</title></circle>)}</g>}):series.map((m,i)=>visible.map((l,j)=>{const w=Math.min(19,slot/(visible.length+2));const value=m[l.key];return <rect key={`${m.key}-${l.key}`} x={x(i)+(j-(visible.length-1)/2)*(w+5)-w/2} y={Math.min(y(value),y(0))} width={w} height={Math.abs(y(value)-y(0))} rx="4" fill={l.color} opacity={i===active?1:.8}><title>{m.label}: {format(value)} {l.label}</title></rect>}))}
 </svg><div className={styles.monthControls} aria-label="Inspect month">{series.map((m,i)=><button type="button" key={m.key} aria-pressed={active===i} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onClick={()=>setActive(i)}>{m.label}</button>)}</div>
 <details className={styles.chartData}><summary>View chart data</summary><div className={styles.tableWrap}><table><thead><tr><th>Month</th>{visible.map(l=><th key={l.key}>{l.label}</th>)}</tr></thead><tbody>{series.map(m=><tr key={m.key}><td>{m.key}</td>{visible.map(l=><td key={l.key}>{format(m[l.key])}</td>)}</tr>)}</tbody></table></div></details>
 </div>;
}
