import type { PoolClient } from 'pg';
import QRCode from 'qrcode';
import JSZip from 'jszip';

export async function makeMemberArchive(client:PoolClient,member:any,categoryName?:string){
 const origin=new URL(process.env.ADMIN_ORIGIN||process.env.API_PUBLIC_ORIGIN||process.env.FRONTEND_ORIGIN!).origin;
 const url=`${origin}/member-verification/${encodeURIComponent(member.id)}`;
 const qr=await QRCode.toBuffer(url,{width:800,margin:2,errorCorrectionLevel:'M'});
 const result=await client.query("SELECT content,content_type FROM application_documents WHERE application_id=$1 AND field_name='portrait' AND content_type IN ('image/jpeg','image/png') LIMIT 1",[member.application_id]);
 const zip=new JSZip();zip.file('verification-qr.png',qr);zip.file('member-details.txt',`Name: ${member.display_name}\nMembership ID: ${member.member_number}\nCategory: ${categoryName||(member.member_type==='individual'?'Ordinary':'Business')}\nMember since: ${new Date(member.admitted_at).toISOString()}\nVerification: ${url}\n`);
 if(result.rows[0])zip.file(result.rows[0].content_type==='image/png'?'passport-photo.png':'passport-photo.jpg',result.rows[0].content);
 const archive=await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'});
 await client.query('INSERT INTO member_archives(member_id,archive) VALUES($1,$2) ON CONFLICT(member_id) DO UPDATE SET archive=EXCLUDED.archive',[member.id,archive]);
}
