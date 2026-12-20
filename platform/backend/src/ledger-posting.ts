import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';

const accounts={clearing:'11000000-0000-4000-8000-000000000001',payable:'21000000-0000-4000-8000-000000000001',shares:'31000000-0000-4000-8000-000000000001',fees:'41000000-0000-4000-8000-000000000001',other:'41000000-0000-4000-8000-000000000002',expense:'51000000-0000-4000-8000-000000000001'} as const;
type Line={accountId:string;debit:number;credit:number};
async function post(client:PoolClient,sourceType:string,sourceId:string,description:string,date:string|null,actorId:string|null,lines:Line[]){
 if(lines.some(line=>!Number.isSafeInteger(line.debit)||!Number.isSafeInteger(line.credit)||line.debit<0||line.credit<0)||lines.reduce((n,l)=>n+l.debit-l.credit,0)!==0)throw new Error('Invalid ledger posting');
 const journalId=randomUUID();const inserted=await client.query("INSERT INTO finance_journals(id,entry_date,description,created_by,source_type,source_id) VALUES($1,COALESCE($2::date,(now() AT TIME ZONE 'Africa/Kampala')::date),$3,$4,$5,$6) ON CONFLICT (source_type,source_id) WHERE source_type IS NOT NULL DO NOTHING RETURNING id",[journalId,date,description,actorId,sourceType,sourceId]);
 if(!inserted.rowCount)return;
 for(const line of lines.filter(l=>l.debit||l.credit))await client.query('INSERT INTO finance_journal_lines(id,journal_id,account_id,debit,credit) VALUES($1,$2,$3,$4,$5)',[randomUUID(),journalId,line.accountId,line.debit,line.credit]);
}
export async function postExpense(client:PoolClient,id:string,amount:number,date:string,actorId:string){await post(client,'expenditure',id,'Expense recorded',date,actorId,[{accountId:accounts.expense,debit:amount,credit:0},{accountId:accounts.payable,debit:0,credit:amount}]);}
export async function postMembershipPayment(client:PoolClient,id:string,amount:number,shares:number,processingFee=0){const capital=shares*20000,fees=amount-capital-processingFee;if(fees<0)throw new Error('Invalid membership payment allocation');await post(client,'membership_payment',id,'Verified membership payment',null,null,[{accountId:accounts.clearing,debit:amount,credit:0},{accountId:accounts.shares,debit:0,credit:capital},{accountId:accounts.fees,debit:0,credit:fees},{accountId:'21000000-0000-4000-8000-000000000002',debit:0,credit:processingFee}]);}
export async function postSharePayment(client:PoolClient,id:string,amount:number){await post(client,'share_payment',id,'Verified share payment',null,null,[{accountId:accounts.clearing,debit:amount,credit:0},{accountId:accounts.shares,debit:0,credit:amount}]);}
export async function postIncome(client:PoolClient,id:string,amount:number,date:string,actorId:string,assetId:string){await post(client,'income',id,'Income recorded as received',date,actorId,[{accountId:assetId,debit:amount,credit:0},{accountId:accounts.other,debit:0,credit:amount}]);}
