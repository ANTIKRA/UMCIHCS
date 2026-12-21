export const documents = [
 ["signed_form","Completed and signed membership application form (PDF)","application/pdf",true,false],
 ["identity","National ID / Passport","application/pdf,image/jpeg,image/png",true,false],
 ["portrait","Recent passport photograph","image/jpeg,image/png",true,false],
 ["witness_1","Witness 1 — National ID / Passport","application/pdf,image/jpeg,image/png",false,false],
 ["witness_2","Witness 2 — National ID / Passport","application/pdf,image/jpeg,image/png",false,false],
 ["mission","Short mission alignment statement","application/pdf",false,false],
 ["licence","Valid regulatory licence / permit","application/pdf,image/jpeg,image/png",false,true],
 ["incorporation","Certificate of Incorporation","application/pdf",false,true],
 ["ursb","URSB Forms 18/20","application/pdf",false,true],
 ["ownership","Beneficial ownership return","application/pdf",false,true],
 ["tin","URA TIN documentation","application/pdf",false,true],
 ["resolution","Certified board resolution","application/pdf",false,true],
] as const;
export function validateBrief(data:Record<string,unknown>){
 const errors:Record<string,string>={};
 for(const key of ["full_name","district_city","phone_primary","email"])if(typeof data[key]!=="string"||!String(data[key]).trim()||String(data[key]).length>200)errors[key]="Please complete this field.";
 if(!["ordinary","business"].includes(String(data.membership_category)))errors.membership_category="Choose a membership category.";
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email)))errors.email="Enter a valid email address.";
 if(!/^\+[1-9]\d{7,14}$/.test(String(data.phone_primary)))errors.phone_primary="Enter a valid international phone number.";
 const n=Number(data.shares);if(!Number.isSafeInteger(n)||n<2||n>100000)errors.shares="Enter a whole number of shares (minimum two).";
 for(const k of ["declaration_accurate","declaration_review"])if(data[k]!==true)errors[k]="Please confirm this declaration.";
 return errors;
}
