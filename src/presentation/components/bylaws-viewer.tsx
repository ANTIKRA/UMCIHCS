"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./bylaws-viewer.module.css";

export function BylawsViewer(){
 const dialog=useRef<HTMLDialogElement>(null);
 const [page,setPage]=useState(1),[zoom,setZoom]=useState(100),[mounted,setMounted]=useState(false);
 useEffect(()=>setMounted(true),[]);
 return <><button type="button" className={styles.link} onClick={()=>dialog.current?.showModal()}>Registered By-laws</button>{mounted&&createPortal(<dialog ref={dialog} className={styles.dialog} aria-labelledby="bylaws-title" onClick={event=>{if(event.target===dialog.current)dialog.current?.close()}}><div className={styles.shell}><header className={styles.header}><div><h2 id="bylaws-title">Registered By-laws</h2><p>Uganda Medical Cannabis and Industrial Hemp Co-operative Society</p></div><button type="button" aria-label="Close by-laws" className={styles.close} onClick={()=>dialog.current?.close()}>×</button></header><div className={styles.toolbar}><div className={styles.controls}><button type="button" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}>Previous</button><span aria-live="polite">Page {page} of 18</span><button type="button" onClick={()=>setPage(p=>Math.min(18,p+1))} disabled={page===18}>Next</button></div><div className={styles.controls}><button type="button" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(100,z-25))} disabled={zoom===100}>−</button><span>{zoom}%</span><button type="button" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(250,z+25))} disabled={zoom===250}>+</button><a href="/documents/registered-by-laws.pdf" download>Download PDF</a></div></div><div className={styles.canvas}><img src={`/documents/bylaws-pages/page-${String(page).padStart(2,"0")}.jpg`} alt={`Scanned by-laws, page ${page} of 18`} style={{width:`${zoom}%`}} /></div></div></dialog>,document.body)}</>;
}
