import { ResourceBrowser } from "@/presentation/components/resource-browser";
import styles from "./resources.module.css";
export const metadata = { title: "Resources" };
export default function ResourcesPage() { return <section className={`container section ${styles.page}`}><div className={styles.heading}><p className="eyebrow">UMCIHCS</p><h1>Resources</h1><p>Browse and download documents from the cooperative.</p></div><ResourceBrowser/></section>; }
