/** Preserve the cooperative's existing UGX 20,000 share price and 3% surcharge. */
export const SHARE_PRICE=20000;
export const PROCESSING_RATE=0.03;
export function membershipQuote(baseAmount:number,shares:number,processingFee=Math.round(baseAmount*PROCESSING_RATE)){
 const shareAmount=shares*SHARE_PRICE,membershipFee=baseAmount-shareAmount;
 if(![baseAmount,shares,processingFee,membershipFee,shareAmount].every(Number.isSafeInteger)||shares<2||membershipFee<0||processingFee<0||baseAmount+processingFee>2147483647)throw new Error('Invalid membership fee allocation');
 return {amount:baseAmount+processingFee,breakdown:{membershipFee,shareAmount,processingFee}};
}
