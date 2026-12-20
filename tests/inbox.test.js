const test = require('node:test');
const assert = require('node:assert/strict');
const input = require('../client-inbox.json');
const {processInbox} = require('../src/decisionEngine');
const original = structuredClone(input);
const rows = processInbox(input);
const get = id => rows.find(r => r.email_id === id);
function review(id) {
  assert.equal(get(id).decision,'HUMAN_REVIEW');
  assert.equal(get(id).draft_reply,null);
  assert.ok(get(id).reason);
}
test('one result per unique input in order',()=>{
  assert.equal(rows.length,24);
  assert.equal(new Set(rows.map(r=>r.email_id)).size,24);
  assert.deepEqual(rows.map(r=>r.email_id),input.inbox.map(m=>m.id));
});
test('m14 never matches a prefix even with one candidate',()=>{
  review('m14');
  assert.equal(get('m14').ticket_id,null);
  assert.equal(get('m14').evidence,null);
  const copy = structuredClone(input);
  copy.open_tickets_export.tickets = copy.open_tickets_export.tickets.filter(t=>t.ticket==='SR-40112');
  assert.equal(processInbox(copy).find(r=>r.email_id==='m14').ticket_id,null);
});
test('m15 escalates without an invented ETA',()=>{
  review('m15');
  assert.equal(get('m15').ticket_id,'SR-40112');
  assert.equal(get('m15').priority,'high');
  assert.match(get('m15').reason,/no live technician ETA/);
  assert.doesNotMatch(get('m15').reason,/\d:\d|on the way/i);
});
test('m17 and m22 report only the dated snapshot',()=>{
  for (const id of ['m17','m22']) {
    const reply = get(id).draft_reply;
    assert.match(reply,/export from 2026-12-11 07:00 IST shows a visit scheduled for 2026-12-12/);
    assert.doesNotMatch(reply,/confirm|will arrive|on the way|tomorrow/i);
    assert.ok(reply.includes(get(id).evidence.slot));
  }
});
test('m24 normalizes lowercase and spaces',()=>{
  assert.equal(get('m24').ticket_id,'SR-40133');
  assert.match(get('m24').draft_reply,/2026-12-14/);
});
test('missing ticket, cancellations, refunds and safety require review',()=>{
  ['m21','m13','m02','m18','m11'].forEach(review);
  assert.equal(get('m11').priority,'urgent');
});
test('identity and phone values excluded from output and CLI logs',()=>{
  review('m08');
  const {spawnSync} = require('node:child_process');
  const fs = require('node:fs'), path = require('node:path');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'triage-'));
  try {
    const sample = structuredClone(input);
    sample.inbox.find(m=>m.id==='m03').body += ' +91 ' + '0'.repeat(5) + ' ' + '0'.repeat(5);
    sample.inbox.find(m=>m.id==='m08').body += ' ' + Array(3).fill('0'.repeat(4)).join(' ');
    const fixture = path.join(dir,'fixture.json');
    fs.writeFileSync(fixture,JSON.stringify(sample));
    const run = spawnSync(process.execPath,[require.resolve('../index.js'),fixture],{cwd:dir,encoding:'utf8'});
    assert.equal(run.status,0);
    const output = fs.readFileSync(path.join(dir,'results.json'),'utf8');
    const combined = output + run.stdout + run.stderr;
    const values = JSON.stringify(sample.inbox).match(/\+91 \d{5} \d{5}|\d{4} \d{4} \d{4}/g);
    assert.ok(values.length >= 2);
    for (const v of values) assert.ok(!combined.includes(v) && !combined.includes(v.replace(/\D/g,'')));
    assert.deepEqual(JSON.parse(output),rows);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
test('renumbering messages does not change decisions',()=>{
  const copy = structuredClone(input);
  copy.inbox.forEach((m,i)=>m.id='m'+(100+i));
  const strip = ({email_id,...rest})=>rest;
  assert.deepEqual(processInbox(copy).map(strip),rows.map(strip));
});
test('changing the ticket changes the result',()=>{
  const copy = structuredClone(input);
  copy.open_tickets_export.tickets.find(t=>t.ticket==='SR-40144').slot = null;
  assert.equal(processInbox(copy).find(r=>r.email_id==='m17').decision,'HUMAN_REVIEW');
});
test('repeatable and leaves input untouched',()=>{
  assert.deepEqual(processInbox(input),rows);
  assert.deepEqual(input,original);
});
