"use client";
import {useState} from "react";
import { apiOrigin } from "@/config/backend";
import s from "../application.module.css";
export function PayButton({token}:{token:string}){const [busy,setBusy]=useState(false);const [error,setError]=useState("");async function pay(){setBusy(true);setError("");try{const response=await fetch(`${apiOrigin}/api/public/membership-payment/checkout`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token})});const data=await response.json();if(!response.ok)throw new Error(data.error);window.location.assign(data.link);}catch(e){setError(e instanceof Error?e.message:"Payment unavailable.");setBusy(false);}}return <><button className={s.button} onClick={pay} disabled={busy}>{busy?"Opening checkout…":"Pay Now →"}</button>{error&&<p role="alert" className={s.error}>{error}</p>}</>}
