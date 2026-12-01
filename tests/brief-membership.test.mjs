import test from 'node:test';
import assert from 'node:assert/strict';
import {validateBrief,documents} from '../src/domain/membership/brief.ts';
const valid={full_name:'Example Applicant',district_city:'Kampala',phone_primary:'+256700000000',email:'person@example.com',membership_category:'ordinary',shares:'2',declaration_accurate:true,declaration_review:true};
test('brief application accepts minimum share subscription',()=>assert.deepEqual(validateBrief(valid),{}));
test('brief application rejects invalid category, email, shares and declarations',()=>{const errors=validateBrief({...valid,membership_category:'unknown',email:'bad',shares:'1',declaration_review:false});for(const key of ['membership_category','email','shares','declaration_review'])assert.ok(errors[key]);});
test('business documents are separate and three general uploads mandatory',()=>{assert.equal(documents.filter(d=>d[3]).length,3);assert.equal(documents.filter(d=>d[4]).length,6);});
