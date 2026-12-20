import { PageHeading } from "@/presentation/components/ui/page-heading";
import { GalleryViewer } from "@/presentation/components/gallery-viewer";
import styles from "./gallery.module.css";
export const metadata = { title: "In pictures" };
export default function GalleryPage() { return <><PageHeading eyebrow="In pictures" title="A closer look at" accent="our community." description="Photographs from the cooperative’s gatherings, conversations and shared work." /><section className={`container section ${styles.gallery}`}><GalleryViewer/></section></>; }
