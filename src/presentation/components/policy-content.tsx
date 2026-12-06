import type { PolicyBlock } from "@/content/policies";
export function PolicyContent({ blocks, compact = false }: { blocks: PolicyBlock[]; compact?: boolean }) {
 const groups: { kind: PolicyBlock["kind"]; texts: string[] }[] = [];
 for (const block of blocks) {
  const last = groups.at(-1);
  if (block.kind === "bullet" && last?.kind === "bullet") last.texts.push(block.text);
  else groups.push({ kind: block.kind, texts: [block.text] });
 }
 return <>{groups.map((group, index) => group.kind === "bullet" ? <ul key={index}>{group.texts.map((text, i) => <li key={i}>{text}</li>)}</ul> : group.kind === "heading" ? compact ? <h3 key={index}>{group.texts[0]}</h3> : <h2 key={index}>{group.texts[0]}</h2> : group.kind === "subheading" ? compact ? <h4 key={index}>{group.texts[0]}</h4> : <h3 key={index}>{group.texts[0]}</h3> : <p key={index}>{group.texts[0]}</p>)}</>;
}
