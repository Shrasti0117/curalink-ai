const SOURCE_CREDIBILITY = {
  pubmed: 1,
  openalex: 0.88,
  clinicaltrials: 0.92,
  clinical_trial: 0.92,
  research: 0.9
};

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function normalizeText(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenOverlapScore(query = '', title = '', abstract = '') {
  const queryTokens = new Set(normalizeText(query).split(' ').filter((token) => token.length > 2));
  const textTokens = new Set(
    normalizeText(`${title} ${abstract}`)
      .split(' ')
      .filter((token) => token.length > 2)
  );

  if (queryTokens.size === 0 || textTokens.size === 0) {
    return 0;
  }

  const shared = [...queryTokens].filter((token) => textTokens.has(token)).length;
  return clamp(shared / queryTokens.size);
}

function recencyScore(year) {
  const numericYear = Number(year);
  if (!Number.isFinite(numericYear) || numericYear < 1900) {
    return 0.4;
  }

  const currentYear = new Date().getFullYear();
  const age = Math.max(0, currentYear - numericYear);
  return clamp(1 - age / 10);
}

function sourceScore(source = '') {
  return SOURCE_CREDIBILITY[String(source).toLowerCase()] ?? 0.75;
}

function citationScore(item = {}) {
  const citedByCount = Number(item.citedByCount ?? item.citationCount ?? item.citations ?? 0);
  if (!Number.isFinite(citedByCount) || citedByCount <= 0) {
    return item.type === 'trial' ? 0.6 : 0.45;
  }

  return clamp(Math.log10(citedByCount + 1) / 3);
}

export function scoreResearchItem(item, query) {
  const keywordRelevance = tokenOverlapScore(query, item.title, item.abstract);
  const recency = recencyScore(item.year);
  const credibility = sourceScore(item.source);
  const importance = citationScore(item);

  const score = (keywordRelevance * 0.4) + (recency * 0.2) + (credibility * 0.2) + (importance * 0.2);

  return {
    ...item,
    score: Number(score.toFixed(4)),
    signals: {
      keywordRelevance: Number(keywordRelevance.toFixed(4)),
      recency: Number(recency.toFixed(4)),
      credibility: Number(credibility.toFixed(4)),
      importance: Number(importance.toFixed(4))
    }
  };
}

export function scoreTrialItem(item, query) {
  const keywordRelevance = tokenOverlapScore(query, item.title, `${item.abstract} ${item.eligibility}`);
  const recency = recencyScore(item.year);
  const credibility = sourceScore(item.source);
  const recruitingBoost = item.status && /recruiting/i.test(item.status) ? 1 : 0.72;
  const importance = item.type === 'trial' ? recruitingBoost : citationScore(item);
  const score = (keywordRelevance * 0.4) + (recency * 0.2) + (credibility * 0.2) + (importance * 0.2);

  return {
    ...item,
    score: Number(score.toFixed(4)),
    signals: {
      keywordRelevance: Number(keywordRelevance.toFixed(4)),
      recency: Number(recency.toFixed(4)),
      credibility: Number(credibility.toFixed(4)),
      importance: Number(importance.toFixed(4))
    }
  };
}
