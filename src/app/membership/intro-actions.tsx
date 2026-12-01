"use client";
import { useState } from "react";
import Link from "next/link";
import { Arrow } from "@/presentation/components/ui/arrow";
import styles from "./membership.module.css";
export function IntroActions({hasForm}:{hasForm:boolean}) {
 const [introduced,setIntroduced]=useState(false);
 function guide(e:React.MouseEvent<HTMLAnchorElement>) {
  if(introduced || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
  e.preventDefault();
  setIntroduced(true);
  const heading=document.getElementById("benefits");
  if(heading){heading.setAttribute("tabindex","-1");heading.focus({preventScroll:true});heading.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});}
 }
 return <div className={styles.actions}>
  {introduced&&!hasForm?<span className={styles.download} aria-disabled="true">Download Application Form <small className={styles.unavailable}>Not yet available</small></span>:<a className={styles.download} href={introduced?"/documents/membership-application-form.pdf":"#benefits"} download={introduced&&hasForm?true:undefined} onClick={guide}>Download Application Form <span aria-hidden="true">↓</span></a>}
  <Link className={styles.primary} href={introduced?"/membership/apply":"#benefits"} onClick={guide}>Submit Application <Arrow diagonal/></Link>
  <Link href="/membership/track">Track Application</Link>
 </div>;
}
