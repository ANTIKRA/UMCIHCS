"use client";
import { useState, type ReactNode } from "react";
export function ApplicationTabs({overview,history,correspondence}:{overview:ReactNode;history:ReactNode;correspondence:ReactNode}){
 const [tab,setTab]=useState<"overview"|"history"|"correspondence">("overview");
 const options=[{id:"overview",label:"Overview"},{id:"history",label:"Review history"},{id:"correspondence",label:"Correspondence"}] as const;
 return <><div className="admin-detail-tabs" role="tablist" aria-label="Application sections">{options.map(option=><button key={option.id} role="tab" type="button" aria-selected={tab===option.id} onClick={()=>setTab(option.id)}>{option.label}</button>)}</div><section role="tabpanel">{tab==="overview"?overview:tab==="history"?history:correspondence}</section></>;
}
