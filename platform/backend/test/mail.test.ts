import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { sendEmail } from '../src/mail.js';
test('confirmation reports acceptance only after the email provider accepts it',async()=>{const original=globalThis.fetch;process.env.RESEND_API_KEY='test-key';process.env.MAIL_FROM='Test <test@example.com>';try{globalThis.fetch=async()=>new Response('Unavailable',{status:503});assert.equal(await sendEmail('person@example.com','Subject','Message'),null);globalThis.fetch=async()=>Response.json({id:'accepted-id'});assert.equal(await sendEmail('person@example.com','Subject','Message'),'accepted-id');}finally{globalThis.fetch=original;delete process.env.RESEND_API_KEY;delete process.env.MAIL_FROM;}});
