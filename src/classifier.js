const rules = [
  [/burning|smoke|electric shock|sparks|fire hazard/i,'safety','Potential appliance hazard. Route to the safety team immediately.','urgent'],
  [/aadhaar|aadhar|passport|pan card|\b\d{4}[- ]?\d{4}[- ]?\d{4}\b/i,'sensitive_documents','Identity information requires secure manual handling.','high'],
  [/rude|behavio[u]?r|extra in cash|bribe/i,'misconduct','Investigate the technician complaint and payment allegation.','high'],
  [/consumer forum|leaking|legal action/i,'repair_complaint','Repeat repair or legal complaint requires escalation.','high'],
  [/refund|money back/i,'refund','The export contains no refund or payment history.'],
  [/cancel|reschedule/i,'booking_change','An authorized agent must handle booking changes.'],
  [/payment reminder|overdue/i,'supplier_invoice','Route supplier payment requests to accounts.'],
  [/partnership|sales demo/i,'sales','Commercial outreach is outside service support.'],
  [/book installation|new installation/i,'installation','No installation booking procedure is available.'],
  [/disappointed|third mail|angry|frustrated/i,'service_complaint','Customer dissatisfaction requires human follow-up.','high']
];

function classify(text) {
  const rule = rules.find(([pattern]) => pattern.test(text));
  if (rule) {
    const [,intent,reason,priority='normal'] = rule;
    return {intent,reason,priority};
  }
  if (/\b(status|scheduled|when|tomorrow|date|update|kab)\b|where is my technician/i.test(text))
    return {intent:'service_status',priority:'normal'};
  return {intent:'other',reason:'No supported service status request detected.',priority:'normal'};
}
module.exports = {classify};
