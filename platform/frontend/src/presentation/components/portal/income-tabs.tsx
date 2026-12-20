"use client";
import {useRouter} from "next/navigation";
import {useState,type ReactNode} from "react";
import styles from "./income-tabs.module.css";
export function IncomeTabs({initialTab,pendingCount,register,bankVerification}:{initialTab:"register"|"bank-verification";pendingCount:number;register:ReactNode;bankVerification:ReactNode}){
 const [tab,setTab]=useState(initialTab),router=useRouter();
 function select(value:"register"|"bank-verification"){setTab(value);router.replace(value==="register"?"/portal/finance/income":"/portal/finance/income?tab=bank-verification",{scroll:false})}
 return <div><div className={styles.tabs} role="tablist" aria-label="Income sections"><button id="income-register-tab" type="button" role="tab" aria-selected={tab==="register"} aria-controls="income-register-panel" onClick={()=>select("register")}>Income register</button><button id="bank-verification-tab" type="button" role="tab" aria-selected={tab==="bank-verification"} aria-controls="bank-verification-panel" onClick={()=>select("bank-verification")}>Bank payment verification <span>{pendingCount}</span></button></div>{tab==="register"?<div id="income-register-panel" role="tabpanel" aria-labelledby="income-register-tab">{register}</div>:<div id="bank-verification-panel" role="tabpanel" aria-labelledby="bank-verification-tab">{bankVerification}</div>}</div>;
}
