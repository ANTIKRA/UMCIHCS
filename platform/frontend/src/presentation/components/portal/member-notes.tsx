"use client";
import { useState } from "react";

type Note = { id:string; authorName:string; createdAt:string; body:string };
export function MemberNotes({notes}:{notes:Note[]}) {
 const [page,setPage]=useState(0);
 const perPage=3, last=Math.max(0,Math.ceil(notes.length/perPage)-1), current=Math.min(page,last);
 return <div className="portal-notes">{notes.slice(current*perPage,(current+1)*perPage).map(note=><article key={note.id}><strong>{note.authorName}</strong><span>{new Date(note.createdAt).toLocaleString('en-UG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Kampala'})}</span><p>{note.body}</p></article>)}{!notes.length&&<p>No member notes yet.</p>}{notes.length>perPage&&<nav aria-label="Notes pagination" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginTop:12}}><button type="button" disabled={current===0} onClick={()=>setPage(current-1)}>Previous</button><span>Page {current+1} of {last+1}</span><button type="button" disabled={current===last} onClick={()=>setPage(current+1)}>Next</button></nav>}</div>;
}
