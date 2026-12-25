/* Offline, no network, no browser navigation, no persistent storage. */
'use strict';
const fields=['role','company','reference','description','evidence','answers','questions'];
const constraints={role:180,company:180,reference:1200,description:24000,evidence:18000,answers:18000,questions:8000};
function buildPacket(input){
 const record={};
 for(const field of fields)record[field]=String(input[field]??'').slice(0,constraints[field]).trim();
 if(!record.role||!record.company||!record.description||!record.evidence)throw Error('Enter the role, employer, job description and your own evidence before preparing a packet.');
 return ['APPLICATION REVIEW PACKET — DRAFT FOR YOUR OWN REVIEW','Role: '+record.role,'Employer: '+record.company,'Job reference: '+(record.reference||'(not supplied)'),'', 'Job description / requirements', record.description,'','Your evidence',record.evidence,'','Draft answers / cover-letter notes',record.answers||'(not supplied; complete manually)','','Questions / unknowns',record.questions||'(review all applicable questions manually)','','Nothing has been verified or submitted by this tool. Review your answers and employer terms; make all application, consent and submission decisions yourself.'].join('\n');
}
function attach(doc, clipboard, downloader){
 const get=id=>doc.getElementById(id);
 const read=()=>Object.fromEntries(fields.map(field=>[field,get(field).value]));
 let draft='',confirmed=false;
 const buttons=()=>{get('copy').disabled=get('download').disabled=!(confirmed&&draft)};
 function reset(){
  draft='';confirmed=false;get('confirm').checked=false;get('review').hidden=true;
  get('packet').textContent='';buttons();
 }
 for(const field of fields)get(field).addEventListener('input',()=>{reset();get('status').textContent='Contents changed. Prepare a fresh review packet.'});
 get('prepare').addEventListener('click',()=>{
  reset();
  try{draft=buildPacket(read());get('packet').textContent=draft;get('review').hidden=false;get('status').textContent='Review your packet below; nothing has been sent.';}
  catch(e){get('status').textContent=e.message;}
 });
 get('confirm').addEventListener('change',()=>{confirmed=Boolean(draft&&get('confirm').checked);buttons();});
 function approvedPacket(){
  // Rebuild guards stale programmatic/autofill changes too.
  try{if(confirmed&&get('confirm').checked&&draft===buildPacket(read()))return draft;}catch{}
  reset();get('status').textContent='Prepare and confirm the current application packet first.';return '';
 }
 get('copy').addEventListener('click',async()=>{
  const value=approvedPacket();if(!value)return;
  try{if(!clipboard?.writeText)throw Error('Clipboard unavailable');await clipboard.writeText(value);get('status').textContent='Reviewed packet copied. Submit manually if you choose.';}
  catch{get('status').textContent='Clipboard unavailable. Select the packet manually or download it.';}
 });
 get('download').addEventListener('click',()=>{
  const value=approvedPacket();if(!value)return;
  downloader(value);get('status').textContent='Reviewed packet downloaded. No application was sent.';
 });
 reset();
}
if(typeof module==='object'&&module.exports)module.exports={buildPacket,attach};
if(typeof document==='object'){
 attach(document,globalThis.navigator?.clipboard,text=>{
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='application-review.txt';
  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),0);
 });
}
