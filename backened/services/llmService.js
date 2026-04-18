import axios from 'axios';

function getOllamaConfig() {
  const defaultTimeout = Number(process.env.REQUEST_TIMEOUT_MS || 12000);

  return {
    host: process.env.OLLAMA_HOST || 'http://127.0.0.1:11434',
    model: process.env.OLLAMA_MODEL || 'llama3',
    timeout: defaultTimeout,
    queryUnderstandingTimeout: Number(process.env.QUERY_UNDERSTANDING_TIMEOUT_MS || Math.max(defaultTimeout, 20000)),
    reasoningTimeout: Number(process.env.REASONING_TIMEOUT_MS || Math.max(defaultTimeout, 45000)),
    keepAlive: process.env.OLLAMA_KEEP_ALIVE || '30m',
    queryUnderstandingEnabled: String(process.env.ENABLE_QUERY_UNDERSTANDING_LLM || 'false').toLowerCase() === 'true',
    reasoningEnabled: String(process.env.ENABLE_LLM_REASONING || 'true').toLowerCase() === 'true',
    maxPromptResearchItems: Number(process.env.MAX_PROMPT_RESEARCH_ITEMS || 3),
    maxPromptTrialItems: Number(process.env.MAX_PROMPT_TRIAL_ITEMS || 3),
    maxPredictTokens: Number(process.env.LLM_MAX_PREDICT || 180)
  };
}

function extractJsonFromText(text = '') {
  const raw = String(text).trim();

  try {
    return JSON.parse(raw);
  } catch {
    const fencedMatch = raw.match(/```json\s*([\s\S]*?)\s*```/i) || raw.match(/```\s*([\s\S]*?)\s*```/i);
    if (fencedMatch) {
      return JSON.parse(fencedMatch[1]);
    }

    const objectMatch = raw.match(/\{[\s\S]*\}$/);
    if (objectMatch) {
      return JSON.parse(objectMatch[0]);
    }

    throw new Error('Unable to parse JSON from model output');
  }
}

function buildEvidencePayload(research = [], trials = []) {
  return {
    studies: research.length,
    trials: trials.length,
    research,
    trialsData: trials
  };
}

function createSystemPrompt() {
  return [
    'You are a medical research synthesis engine.',
    'Use only the provided evidence.',
    'Do not add unsupported claims.',
    'If evidence is insufficient, say so explicitly.',
    'Return strict JSON only with this shape:',
    '{"overview":"","keyFindings":[],"aiInsights":{"promisingTreatments":[],"risks":[],"trends":[]},"clinicalSummary":[],"confidenceScore":0,"evidence":{"studies":0,"trials":0},"sources":[]}'
  ].join(' ');
}

function compactText(value = '', maxLength = 600) {
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function compactResearchForPrompt(research = [], limit = 3) {
  return research.slice(0, limit).map((item) => ({
    title: compactText(item.title, 220),
    abstract: compactText(item.abstract, 280),
    year: item.year,
    source: compactText(item.source, 80),
    url: compactText(item.url, 220)
  }));
}

function compactTrialsForPrompt(trials = [], limit = 3) {
  return trials.slice(0, limit).map((item) => ({
    title: compactText(item.title, 220),
    status: compactText(item.status, 80),
    phase: compactText(item.phase, 80),
    source: compactText(item.source, 80),
    url: compactText(item.url, 220),
    eligibility: compactText(item.eligibility, 160)
  }));
}

export async function reasonWithEvidence({ query, disease, intent, research = [], trials = [] }) {
  const {
    host,
    model,
    reasoningTimeout,
    keepAlive,
    reasoningEnabled,
    maxPromptResearchItems,
    maxPromptTrialItems,
    maxPredictTokens
  } = getOllamaConfig();

  if (!reasoningEnabled) {
    return fallbackReasoning({ query, disease, intent, research, trials });
  }

  if (research.length === 0 && trials.length === 0) {
    return fallbackReasoning({ query, disease, intent, research, trials });
  }

  const payload = {
    model,
    prompt: JSON.stringify(
      {
        userQuery: compactText(query, 280),
        detectedDisease: compactText(disease, 120),
        intent: compactText(intent, 60),
        topResearchPapers: compactResearchForPrompt(research, Math.max(1, maxPromptResearchItems)),
        topClinicalTrials: compactTrialsForPrompt(trials, Math.max(1, maxPromptTrialItems))
      },
      null,
      2
    ),
    system: createSystemPrompt(),
    format: 'json',
    stream: false,
    options: {
      temperature: 0.2,
      top_p: 0.9,
      num_predict: Math.max(80, maxPredictTokens)
    },
    keep_alive: keepAlive
  };

  try {
    const response = await axios.post(`${host}/api/generate`, payload, {
      timeout: reasoningTimeout
    });

    const content = response.data?.response ?? response.data?.message ?? response.data?.text ?? response.data;
    const parsed = typeof content === 'string' ? extractJsonFromText(content) : content;
    return sanitizeModelOutput(parsed, { research, trials });
  } catch (error) {
    console.error('LLM reasoning failed:', error.message);
    return fallbackReasoning({ query, disease, intent, research, trials });
  }
}

function sanitizeList(values) {
  return Array.from(
    new Set(
      values
        .flat()
        .map((value) => String(value || '').trim())
        .filter(Boolean)
    )
  );
}

function sanitizeModelOutput(output, { research, trials }) {
  const result = output && typeof output === 'object' ? output : {};
  const aiInsights = result.aiInsights && typeof result.aiInsights === 'object' ? result.aiInsights : {};

  return {
    overview: String(result.overview || '').trim(),
    keyFindings: sanitizeList(result.keyFindings || []),
    aiInsights: {
      promisingTreatments: sanitizeList(aiInsights.promisingTreatments || result.promisingTreatments || []),
      risks: sanitizeList(aiInsights.risks || result.risks || []),
      trends: sanitizeList(aiInsights.trends || result.trends || [])
    },
    clinicalSummary: sanitizeList(result.clinicalSummary || []),
    confidenceScore: clampConfidence(result.confidenceScore),
    evidence: {
      studies: Number(result.evidence?.studies ?? research.length),
      trials: Number(result.evidence?.trials ?? trials.length)
    },
    sources: sanitizeList(result.sources || [])
  };
}

function clampConfidence(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(numeric)));
}

function fallbackReasoning({ query, disease, intent, research, trials }) {
  const topResearch = research.slice(0, 5);
  const topTrials = trials.slice(0, 5);

  return {
    overview: disease
      ? `Evidence summary for ${disease} focused on ${intent.replace(/_/g, ' ')}.`
      : `Evidence summary for ${query}.`,
    keyFindings: topResearch.slice(0, 3).map((item) => item.title).filter(Boolean),
    aiInsights: {
      promisingTreatments: topResearch.slice(0, 3).map((item) => item.title).filter(Boolean),
      risks: topTrials.filter((trial) => trial.status && !/recruiting/i.test(trial.status)).slice(0, 3).map((trial) => trial.title).filter(Boolean),
      trends: topResearch.slice(0, 3).map((item) => item.source).filter(Boolean)
    },
    clinicalSummary: topTrials.slice(0, 5).map((trial) => `${trial.status || 'Unknown status'}: ${trial.title}`).filter(Boolean),
    confidenceScore: research.length + trials.length > 0 ? 72 : 35,
    evidence: {
      studies: research.length,
      trials: trials.length
    },
    sources: sanitizeList([...research.map((item) => item.source), ...trials.map((item) => item.source)])
  };
}

export async function parseQueryUnderstanding(message, context = {}) {
  const { host, model, queryUnderstandingTimeout, keepAlive, queryUnderstandingEnabled } = getOllamaConfig();

  if (!queryUnderstandingEnabled) {
    return {
      disease: String(context.detectedDisease || '').trim(),
      intent: String(context.intent || 'general_research').trim(),
      confidence: 0
    };
  }

  const payload = {
    model,
    prompt: JSON.stringify(
      {
        message: compactText(message, 280),
        context: {
          detectedDisease: compactText(context.detectedDisease || '', 120),
          intent: compactText(context.intent || '', 60)
        }
      },
      null,
      2
    ),
    system: 'Extract a medical disease and search intent from the user message. Return strict JSON only with keys disease, intent, and confidence.',
    format: 'json',
    stream: false,
    options: {
      temperature: 0.1,
      num_predict: 120
    },
    keep_alive: keepAlive
  };

  try {
    const response = await axios.post(`${host}/api/generate`, payload, { timeout: queryUnderstandingTimeout });
    const content = response.data?.response ?? response.data?.message ?? response.data?.text ?? response.data;
    const parsed = typeof content === 'string' ? extractJsonFromText(content) : content;
    return {
      disease: String(parsed?.disease || context.detectedDisease || '').trim(),
      intent: String(parsed?.intent || context.intent || 'general_research').trim(),
      confidence: Number(parsed?.confidence ?? 0)
    };
  } catch (error) {
    console.error('Query understanding LLM fallback failed:', error.message);
    return {
      disease: String(context.detectedDisease || '').trim(),
      intent: String(context.intent || 'general_research').trim(),
      confidence: 0
    };
  }
}
