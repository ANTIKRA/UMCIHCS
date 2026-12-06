"use client";
import { useState } from "react";
import { resourceCategories, resources } from "@/content/resources";
import styles from "./resource-browser.module.css";

export function ResourceBrowser() {
  const [category, setCategory] = useState<string>("All");
  const filtered = resources.filter(resource => category === "All" || resource.category === category);
  return <div className={styles.repository}><div className={styles.filters} role="group" aria-label="Filter resources by category">{["All", ...resourceCategories].map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div><div className={styles.list} aria-live="polite">{filtered.length ? filtered.map(resource => <article className={styles.row} key={resource.id}><div className={styles.documentIcon} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg></div><div className={styles.info}><span>{resource.category}{resource.fileType ? ` · ${resource.fileType}` : ""}</span><h2>{resource.title}</h2>{resource.description && <p>{resource.description}</p>}</div><a href={resource.url} download aria-label={`Download ${resource.title}`}>Download <span aria-hidden="true">↓</span></a></article>) : <div className={styles.empty}><h2>No resources available yet</h2><p>{category === "All" ? "Documents will appear here when they are available." : "There are no documents in this category yet."}</p></div>}</div></div>;
}
