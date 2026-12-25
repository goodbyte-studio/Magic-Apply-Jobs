const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const {buildPacket,attach}=require('../manual/worksheet.js');
const fixture={role:'Engineer',company:'Example employer',description:'Explicit experience required',evidence:'A supplied factual example',reference:'https://example.org/job',answers:'Draft answer',questions:'Check eligibility'};
test('packet only contains user-supplied data and never invents an answer',()=>{
 assert.throws(()=>buildPacket({}),/Enter the role/);
 const text=buildPacket({...fixture,answers:''});
 assert.match(text,/Draft answers \/ cover-letter notes\n\(not supplied; complete manually\)/);
 assert.match(text,/Nothing has been verified or submitted/);
});
test('no copy/download before explicit current-packet review, edits invalidate approval',async()=>{
 const names=['role','company','reference','description','evidence','answers','questions','copy','download','confirm','review','packet','status','prepare'];
 const nodes=Object.fromEntries(names.map(id=>[id,{value:fixture[id]||'',hidden:false,disabled:false,checked:false,textContent:'',events:{},addEventListener(type,fn){this.events[type]=fn}}]));
 const copied=[],downloads=[];
 attach({getElementById:id=>nodes[id]},{writeText:async text=>copied.push(text)},text=>downloads.push(text));
 assert.equal(nodes.copy.disabled,true);
 await nodes.copy.events.click();nodes.download.events.click();assert.deepEqual(copied,[]);assert.deepEqual(downloads,[]);
 nodes.prepare.events.click();assert.equal(nodes.review.hidden,false);assert.equal(nodes.copy.disabled,true);
 nodes.confirm.checked=true;nodes.confirm.events.change();assert.equal(nodes.copy.disabled,false);
 await nodes.copy.events.click();nodes.download.events.click();assert.equal(copied.length,1);assert.equal(downloads.length,1);
 nodes.answers.value='Changed answer';nodes.answers.events.input();assert.equal(nodes.confirm.checked,false);
 await nodes.copy.events.click();nodes.download.events.click();assert.equal(copied.length,1);assert.equal(downloads.length,1);
 nodes.prepare.events.click();nodes.confirm.checked=true;nodes.confirm.events.change();
 // Programmatic/autofill change without an input event is also rejected.
 nodes.evidence.value='Changed evidence';await nodes.copy.events.click();assert.equal(copied.length,1);
});
test('static worksheet no network or external form action, no storage or unsafe rendering',()=>{
 const html=fs.readFileSync('manual/index.html','utf8'),script=fs.readFileSync('manual/worksheet.js','utf8');
 assert.match(html,/connect-src 'none'; form-action 'none'/);
 assert.doesNotMatch(html,/<form|<script[^>]+src=|<link[^>]+href=/i);
 assert.doesNotMatch(script,/\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|\.innerHTML|window\.open/);
 assert.match(script,/\.textContent=draft/);
 for(const tag of ['script','style']){const inline=html.match(new RegExp('<'+tag+'>([\\s\\S]*?)</'+tag+'>'))[1];const hash=crypto.createHash('sha256').update(inline).digest('base64');assert.ok(html.includes("'sha256-"+hash+"'"));}
});
