"use client";
import type { ReactNode } from 'react';
import {AddressInput} from './address-fields';
import styles from './category-fields.module.css';
export type ConfiguredField={key:string;label:string;type:'text'|'textarea'|'number'|'date'|'email'|'select'|'radio'|'checkbox'|'checkbox_group'|'signature'|'heading'|'paragraph';helpText?:string;required:boolean;options:string[]};
export type ConfiguredDocument={key:string;label:string;required:boolean;types:string[]};
export type FormCategory={key:string;name:string;description:string;audience:string[];applicantType:'individual'|'organization';entranceFee:number;customFields:ConfiguredField[];documents:ConfiguredDocument[]};

export function CategoryFields({category,part="all",savedDocuments=[]}:{category:FormCategory;part?:"all"|"fields"|"documents";savedDocuments?:{field:string;name:string}[]}) {
 return <div className={styles.sections}>
  {part!=="documents"&&<section className={styles.section} aria-label={`${category.name} application fields`}><div className={styles.sectionHeader}><h2>Additional information</h2><p>Complete the information required for {category.name}.</p></div><div className={styles.grid}>{category.customFields.map(field=><ConfiguredInput key={field.key} field={field}/>)}</div></section>}
  {part!=="fields"&&<section className={styles.section} aria-label="Supporting documents"><div className={styles.sectionHeader}><h2>Supporting documents</h2><p>Upload the documents requested for your category. The combined file size must not exceed 4 MB.</p></div><div className={styles.grid}>{category.documents.filter(doc=>doc.key!=="signed_form").length?category.documents.filter(doc=>doc.key!=="signed_form").map(doc=><label className={styles.upload} key={doc.key}><span className={styles.label}>{doc.label}{doc.required&&<span className={styles.required}> *</span>}</span><input type="file" name={doc.key} accept={doc.types.join(',')} required={doc.required&&!savedDocuments.some(saved=>saved.field===doc.key)}/>{savedDocuments.some(saved=>saved.field===doc.key)&&<small>Saved: {savedDocuments.find(saved=>saved.field===doc.key)?.name}. Choose a file only to replace it.</small>}<small>Accepted: {doc.types.map(type=>type==='application/pdf'?'PDF':type==='image/jpeg'?'JPG':'PNG').join(', ')} · Maximum 2 MB per file</small></label>):<p className={styles.wide}>No supporting documents are required for this category.</p>}</div></section>}
 </div>
}
function ConfiguredInput({field}:{field:ConfiguredField}) {
 if(field.type==='heading')return <div className={styles.groupHeading}><h3>{field.label}</h3>{field.helpText&&<p>{field.helpText}</p>}</div>;
 if(field.type==='paragraph')return <div className={styles.notice}><strong>{field.label}</strong>{field.helpText&&<p>{field.helpText}</p>}</div>;
 if(field.type==='signature')return null;
 const name=`custom_${field.key}`,label=<>{field.label}{field.required&&<span className={styles.required}> *</span>}</>;
 let control:ReactNode;
 if(field.type==='textarea')control=<textarea name={name} required={field.required} maxLength={2000} rows={4}/>;
 else if(field.type==='select')control=<select name={name} required={field.required} defaultValue=""><option value="">Select an option</option>{field.options.map(option=><option key={option}>{option}</option>)}</select>;
 else if(field.type==='radio'||field.type==='checkbox_group')return <fieldset className={styles.choices}><legend>{label}</legend>{field.helpText&&<p>{field.helpText}</p>}<div className={styles.choiceList}>{field.options.map(option=><label key={option}><input type={field.type==='radio'?'radio':'checkbox'} name={name} value={option} required={field.type==='radio'&&field.required}/> <span>{option}</span></label>)}</div>{field.type==='checkbox_group'&&field.required&&<small>Select at least one option.</small>}</fieldset>;
 else if(field.type==='checkbox')return <label className={styles.consent}><input type="checkbox" name={name} required={field.required}/><span><strong>{label}</strong>{field.helpText&&<small>{field.helpText}</small>}</span></label>;
 else if(field.type==='text'&&['county','subcounty','parish'].includes(field.key))control=<AddressInput level={field.key as 'county'|'subcounty'|'parish'} name={name} required={field.required}/>;
 else control=<input type={field.type} name={name} required={field.required} maxLength={field.type==='text'||field.type==='email'?2000:undefined}/>;
 return <label className={`${styles.field} ${field.type==='textarea'?styles.wide:''}`}><span className={styles.label}>{label}</span>{control}{field.helpText&&<small>{field.helpText}</small>}</label>;
}
