const { readFileSync, writeFileSync } = require('node:fs');
const { processInbox } = require('./src/decisionEngine');

try {
  const input = process.argv[2] || 'client-inbox.json';
  const results = processInbox(JSON.parse(readFileSync(input, 'utf8')));
  writeFileSync('results.json', JSON.stringify(results, null, 2) + '\n');
  const drafts = results.filter(r => r.decision === 'DRAFT').length;
  console.log('Total:', results.length, 'Drafts:', drafts, 'Human review:', results.length - drafts);
} catch {
  console.error('Processing failed. Check input structure, timestamps and file permissions.');
  process.exitCode = 1;
}
