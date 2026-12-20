function match(text, tickets) {
  const refs = [...text.matchAll(/\bsr[ \t-]*(\d+)\b/gi)];
  if (!refs.length) return {error:'No complete service ticket reference found.'};
  if (refs.some(r => r[1].length !== 5))
    return {error:'Incomplete or invalid ticket ID. Request the full five-digit service reference.'};
  const ids = new Set(refs.map(r => 'SR-' + r[1]));
  if (ids.size !== 1) return {error:'Multiple service references require clarification.'};
  const found = tickets.filter(t => ids.has(t.ticket));
  if (found.length !== 1) return {error:'No unique matching ticket in the export.'};
  return {ticket:found[0]};
}
module.exports = {match};
