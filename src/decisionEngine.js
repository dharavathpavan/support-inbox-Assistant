const {match} = require('./ticketMatcher');
const {classify} = require('./classifier');
const {draft,evidence} = require('./draftGenerator');

function timestamp(s) {
  return typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+05:30$/.test(s) &&
    Number.isFinite(Date.parse(s));
}
function processInbox({inbox,open_tickets_export:{exported_at,tickets}}) {
  if (!Array.isArray(inbox) || !Array.isArray(tickets) || !timestamp(exported_at) ||
      new Set(inbox.map(m => m.id)).size !== inbox.length) throw Error();
  const history = new Map();
  const results = new Map();
  for (const m of [...inbox].sort((a,b) => Date.parse(a.received)-Date.parse(b.received))) {
    if (!/^m\d{1,6}$/.test(m.id) || !timestamp(m.received) ||
        typeof m.subject !== 'string' || typeof m.body !== 'string') throw Error();
    const text = m.subject + '\n' + m.body;
    const {ticket,error} = match(text,tickets);
    const data = evidence(ticket,exported_at);
    let {intent,reason,priority} = classify(text);
    let reply = null;
    if (ticket) {
      const count = (history.get(ticket.ticket) || 0) + 1;
      history.set(ticket.ticket,count);
      if (count >= 3 && ['service_status','service_complaint'].includes(intent)) {
        intent = 'repeated_follow_up';
        priority = 'high';
        reason = 'At least three messages reference this ticket. The export provides no live technician ETA. Ask dispatch to check.';
      }
    }
    if (!reason) {
      if (error) reason = error;
      else if (Date.parse(exported_at) > Date.parse(m.received))
        reason = 'The snapshot postdates the request.';
      else {
        reply = draft(data,text,m.received);
        reason = reply ? 'The export supports a dated status update only.'
          : 'No usable status or visit window remains in the snapshot.';
      }
    }
    results.set(m.id,{email_id:m.id,intent,ticket_id:ticket?.ticket ?? null,
      decision:reply ? 'DRAFT' : 'HUMAN_REVIEW',priority,reason,evidence:data,draft_reply:reply});
  }
  return inbox.map(m => results.get(m.id));
}
module.exports = {processInbox};
