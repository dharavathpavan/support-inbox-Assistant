'use strict';
const rows = document.querySelector('#rows');
const tabs = [...document.querySelectorAll('[data-kind]')];
const labels = tabs.map(tab => tab.textContent);
let decisions = [];
const select = kind => decisions.filter(row => kind === 'ALL' || row.decision === kind);
function element(tag, text, cls='') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
}
function render(kind) {
  const visible = select(kind);
  tabs.forEach((tab,i) => {
    tab.textContent = labels[i] + ' (' + select(tab.dataset.kind).length + ')';
    tab.setAttribute('aria-pressed', String(kind === tab.dataset.kind));
  });
  document.querySelector('#status').textContent = 'Showing ' + visible.length + ' of ' + decisions.length + ' messages';
  rows.replaceChildren(...visible.map(row => {
    const card = document.createElement('article');
    const draft = row.decision === 'DRAFT';
    const title = element('h2',row.intent.replaceAll('_',' '));
    const meta = element('div',row.email_id + (row.ticket_id ? ' / ' + row.ticket_id : ''),'meta');
    const badge = element('span',draft ? 'Draft' : 'Human review',draft ? 'draft' : 'review');
    card.append(meta,badge,title);
    if (row.priority !== 'normal') title.append(element('small',row.priority,'priority'));
    if (draft) card.append(element('p',row.draft_reply));
    card.append(element('p',row.reason,draft ? 'muted' : ''));
    return card;
  }));
}
tabs.forEach(tab => tab.onclick = () => render(tab.dataset.kind));
document.querySelector('#run').onclick = () => {
  decisions = runSample();
  document.querySelector('nav').hidden = false;
  render('ALL');
};
