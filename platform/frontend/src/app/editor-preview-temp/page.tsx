"use client";
import {useState} from "react";
import {ArticleEditor} from "@/presentation/components/portal/article-editor";
import {ArticleBody} from "@/presentation/components/article-body";
export default function Preview(){const [body,setBody]=useState("");return <main style={{padding:30,maxWidth:1100,margin:"auto"}}><h1>Editor test</h1><ArticleEditor value={body} onChange={setBody}/><h2>Article preview</h2><div data-testid="preview"><ArticleBody body={body}/></div><pre data-testid="value">{body}</pre></main>}
