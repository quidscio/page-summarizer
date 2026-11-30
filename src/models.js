// Reasoning capabilities checked against OpenAI's model docs on 2026-11-30.
const fullReasoning = ['none', 'low', 'medium', 'high', 'xhigh', 'max'];
const requiredReasoning = ['low', 'medium', 'high', 'xhigh', 'max'];
const modelReasoning = {
  'gpt-5.2': ['none', 'low', 'medium', 'high', 'xhigh'],
  'gpt-6-luna': fullReasoning,
  'gpt-6-sol': fullReasoning,
  'gpt-6.1-terra': fullReasoning,
  'gpt-6.1-sol': requiredReasoning,
  'gpt-6.2-sol': requiredReasoning,
};

// Only API-returned IDs are discovered. Unreleased family members are not
// fabricated, and their reasoning parameters stay at the API default.
const requestedModel = /^gpt-6(?:\.[12])?-(luna|terra|sol)$/;

export function wantModel(model) {
  return requestedModel.test(model) ||
    [/^o\d-mini$/, /^gpt-\d(\.\d)?o(-mini)?$/, /^gpt-5(\.\d+)?$/, /^gpt-5\.2-\d{4}-\d{2}-\d{2}$/]
      .some((re) => re.test(model));
}

export function getReasoningEfforts(model) {
  const modelId = model.replace(/-\d{4}-\d{2}-\d{2}$/, '');
  if (/^o\d-mini$/.test(modelId)) {
    return ['low', 'medium', 'high'];
  }
  return [...(modelReasoning[modelId] || [])];
}

export function isReasoningModel(model) {
  return getReasoningEfforts(model).length > 0;
}

export function getReasoningEffort(model, preferred) {
  const efforts = getReasoningEfforts(model);
  if (efforts.includes(preferred)) {
    return preferred;
  }
  if (/^o\d-mini$/.test(model)) {
    return 'high';
  }
  return efforts[0] || null;
}

export function getModelLabel(model) {
  const match = model.match(/^gpt-6(?:\.([12]))?-(luna|terra|sol)$/);
  if (!match) {
    return model;
  }
  const family = match[2][0].toUpperCase() + match[2].slice(1);
  return `GPT-6.${match[1] || '0'} ${family} (${model})`;
}

export function configureReasoningSelect(select, model, preferred) {
  const labels = { none: 'None', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Maximum' };
  const efforts = getReasoningEfforts(model);
  select.replaceChildren();
  select.disabled = efforts.length === 0;
  select.title = '';

  if (efforts.length === 0) {
    const undocumented = requestedModel.test(model);
    select.add(new Option(undocumented ? 'API default' : 'N/A', ''));
    if (undocumented) {
      select.title = 'Reasoning options are not documented for this model. The API default will be used.';
    }
    return;
  }

  for (const effort of efforts) {
    select.add(new Option(labels[effort], effort));
  }
  select.value = getReasoningEffort(model, preferred);
}
