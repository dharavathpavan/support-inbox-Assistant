# Kelvin inbox triage

Use Node.js 22 or later. Tested with Node.js 24.20.0. No dependencies or credentials.

Run from the project directory with `node index.js client-inbox.json`. This replaces results.json in the working directory. Run tests with `node --test tests/inbox.test.js`.

Each result contains an email ID, intent, verified ticket ID if available, decision, priority, reason, snapshot evidence and an optional draft. Review records always have a null draft. Only the structured message and ticket identifiers are retained for tracing. No message bodies, names, identity numbers or contact details are copied. Logs contain totals or fixed errors.

This offline replay expects the supplied schema, numeric m-prefixed message IDs and IST timestamps. It evaluates appointment windows at receipt time. Replies use absolute dates from the snapshot. A booking is no guarantee of attendance. No live lookups, outbound messages or ticket changes occur.

Rules recognize a limited set of English and Hinglish requests. Risk rules precede routine status requests. Three messages on a ticket trigger escalation for status or complaint follow-ups. Ticket grouping cannot verify sender identity. Before any real use, have agents verify identity and current ticket details, review every draft and prioritize safety reports. Measure missed escalations on a larger sample before expanding coverage.

The fictional sample has phone and identity numbers removed. The privacy test injects synthetic values into a temporary fixture.
`results.json` contains all 24 sample decisions. Regenerate it with `node index.js client-inbox.json` from this directory.
