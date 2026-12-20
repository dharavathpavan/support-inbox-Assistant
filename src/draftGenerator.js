function validDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0,10) === s;
}
function evidence(t, snapshot) {
  if (!t) return null;
  const data = {exported_at:snapshot};
  if (['scheduled','unassigned','awaiting_part','closed','awaiting_documents'].includes(t.status))
    data.status = t.status;
  if (validDate(t.visit_date)) data.visit_date = t.visit_date;
  if (/^(?:[01]\d|2[0-3]):[0-5]\d-(?:[01]\d|2[0-3]):[0-5]\d$/.test(t.slot) &&
      t.slot.slice(0,5) < t.slot.slice(6)) data.slot = t.slot;
  return data;
}
function draft(data, text, received) {
  const hi = /\bkab\b/i.test(text);
  const stamp = data.exported_at.slice(0,16).replace('T',' ') + ' IST';
  const {status,visit_date:date,slot} = data;
  if (status === 'scheduled' && date && slot) {
    if (Date.parse(date + 'T' + slot.slice(6) + ':00+05:30') <= Date.parse(received))
      return null;
    return hi
      ? stamp + ' ke record ke mutabik, visit ' + date + ' ko ' + slot + ' IST ke liye scheduled thi. Live arrival time available nahi hai.'
      : 'The service export from ' + stamp + ' shows a visit scheduled for ' + date + ', ' + slot + ' IST. It does not show live arrival information.';
  }
  if (date || slot) return null;
  if (status === 'unassigned') return hi
    ? stamp + ' ke record mein technician assign nahi hua tha. Visit ka samay available nahi hai.'
    : 'As of ' + stamp + ', no technician was assigned and no visit time was listed.';
  if (status === 'awaiting_part')
    return 'As of ' + stamp + ', your service request was awaiting a part. No visit date was listed.';
  return null;
}
module.exports = {draft,evidence};
