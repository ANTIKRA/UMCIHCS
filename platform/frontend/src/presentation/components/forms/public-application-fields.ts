import type { ConfiguredField } from "./category-fields";

const normalize = (value: string) => value.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const redundantSection = /\b(?:detailed declaration|data protection and privacy(?: notice)?|electronic application and payment terms)\b/;

/** Exclude redundant policy sections only from self-service applications. */
export function publicApplicationFields(fields: ConfiguredField[]): ConfiguredField[] {
  let skipSection = false;
  return fields.filter(field => {
    const heading = normalize(field.label);
    const key = normalize(field.key);
    const redundant = redundantSection.test(heading) || redundantSection.test(key);
    if (field.type === "heading") skipSection = redundant;
    return !skipSection && !redundant && field.type !== "signature";
  });
}
