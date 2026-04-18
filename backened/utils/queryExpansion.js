const DISEASE_PATTERNS = [
  'melanoma',
  'lung cancer',
  'breast cancer',
  'colon cancer',
  'prostate cancer',
  'leukemia',
  'lymphoma',
  'glioblastoma',
  'diabetes',
  'alzheimer',
  'parkinson',
  'asthma',
  'copd',
  'covid-19',
  'covid',
  'hiv',
  'arthritis',
  'autoimmune disease'
];

const INTENT_RULES = [
  { intent: 'treatment', patterns: ['treatment', 'therapy', 'therapies', 'manage', 'management', 'intervention', 'drug'] },
  { intent: 'clinical_trial', patterns: ['trial', 'clinical trial', 'study recruitment', 'enrollment', 'recruiting'] },
  { intent: 'symptoms', patterns: ['symptom', 'symptoms', 'presentation', 'signs'] },
  { intent: 'diagnosis', patterns: ['diagnosis', 'diagnostic', 'screening', 'biomarker'] },
  { intent: 'prognosis', patterns: ['survival', 'prognosis', 'outcome', 'mortality'] },
  { intent: 'prevention', patterns: ['prevention', 'prevent', 'risk reduction'] },
  { intent: 'mechanism', patterns: ['mechanism', 'pathway', 'pathogenesis'] }
];

const INTENT_EXPANSIONS = {
  treatment: ['immunotherapy', 'targeted therapy', 'standard of care', 'latest research'],
  clinical_trial: ['recruiting trials', 'interventional studies', 'phase 2', 'phase 3'],
  symptoms: ['clinical presentation', 'signs and symptoms', 'diagnostic features'],
  diagnosis: ['biomarkers', 'imaging', 'screening'],
  prognosis: ['survival', 'outcomes', 'recurrence'],
  prevention: ['risk factors', 'screening', 'prevention strategies'],
  mechanism: ['molecular pathway', 'pathophysiology', 'immune response']
};

function normalizeText(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function detectDisease(message = '', fallbackDisease = '') {
  const normalized = normalizeText(message);
  const exactMatch = DISEASE_PATTERNS.find((pattern) => normalized.includes(pattern));
  if (exactMatch) {
    return exactMatch;
  }

  return fallbackDisease || '';
}

export function detectIntent(message = '', fallbackIntent = '') {
  const normalized = normalizeText(message);
  for (const rule of INTENT_RULES) {
    if (rule.patterns.some((pattern) => normalized.includes(pattern))) {
      return rule.intent;
    }
  }

  return fallbackIntent || 'general_research';
}

export function expandQuery(message = '', disease = '', intent = 'general_research') {
  const normalizedDisease = normalizeText(disease || detectDisease(message));
  const normalizedMessage = normalizeText(message);
  const intentTerms = INTENT_EXPANSIONS[intent] || ['latest research', 'clinical evidence'];
  const diseaseTerms = normalizedDisease ? [normalizedDisease] : [];
  const messageTerms = normalizedMessage ? [normalizedMessage] : [];

  return Array.from(new Set([...diseaseTerms, ...messageTerms, ...intentTerms])).join(' ');
}

export function buildQueryContext(message = '', fallback = {}) {
  const detectedDisease = detectDisease(message, fallback.detectedDisease || '');
  const intent = detectIntent(message, fallback.intent || 'general_research');
  const expandedQuery = expandQuery(message, detectedDisease, intent);

  return {
    disease: detectedDisease,
    intent,
    expandedQuery
  };
}
