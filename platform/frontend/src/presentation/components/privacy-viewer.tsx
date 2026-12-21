"use client";
import { useEffect,useRef,useState } from "react";
import { createPortal } from "react-dom";
import { privacyPolicy } from "@/content/policies";
import { PolicyContent } from "@/presentation/components/policy-content";
import styles from "./bylaws-viewer.module.css";
export function PrivacyViewer(){const dialog=useRef<HTMLDialogElement>(null),[mounted,setMounted]=useState(false);useEffect(()=>setMounted(true),[]);return <><button type="button" className={styles.link} onClick={()=>dialog.current?.showModal()}>Privacy Policy</button>{mounted&&createPortal(<dialog ref={dialog} className={styles.dialog} aria-labelledby="privacy-dialog-title" onClick={event=>{if(event.target===dialog.current)dialog.current?.close()}}><div className={styles.shell}><header className={styles.header}><h2 id="privacy-dialog-title">Privacy Policy</h2><button type="button" className={styles.close} aria-label="Close privacy policy" onClick={()=>dialog.current?.close()}>×</button></header><div className={styles.policy}><PolicyContent blocks={privacyPolicy}/></div></div></dialog>,document.body)}</>}
